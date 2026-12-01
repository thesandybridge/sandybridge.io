interface D1PreparedStatement {
    bind: (...values: unknown[]) => D1PreparedStatement;
    first: <T = Record<string, unknown>>() => Promise<T | null>;
    run: () => Promise<{ success: boolean }>;
}

interface D1Database {
    prepare: (query: string) => D1PreparedStatement;
}

interface Fetcher {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

interface Env {
    CONTACT_DB?: D1Database;
    CONTACT_MAILER?: Fetcher;
    CONTACT_ALLOWED_ORIGINS?: string;
    CONTACT_HASH_SALT?: string;
    TURNSTILE_SECRET?: string;
    TURNSTILE_HOSTNAMES?: string;
    RESEND_API_KEY?: string;
    RESEND_FROM?: string;
    RESEND_TO?: string;
    CONTACT_WEBHOOK_URL?: string;
}

interface PagesContext {
    request: Request;
    env: Env;
    waitUntil?: (promise: Promise<unknown>) => void;
}

interface TurnstileVerifyResponse {
    success?: boolean;
    action?: string;
    hostname?: string;
}

const VALID_TOPICS = new Set(["general", "engineering", "studio", "open-source"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_PER_HOUR = 5;

function jsonResponse(
    body: Record<string, unknown>,
    status: number,
    extraHeaders?: Record<string, string>,
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            ...extraHeaders,
        },
    });
}

function isOriginAllowed(origin: string | null, env: Env): boolean {
    if (!origin) return true;
    if (origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://localhost:")) {
        return true;
    }
    if (/^https:\/\/[a-z0-9-]+\.sandybridge-io\.pages\.dev$/i.test(origin)) {
        return true;
    }
    const allowed = (
        env.CONTACT_ALLOWED_ORIGINS ||
        "https://sandybridge-io.pages.dev,https://sandybridge.io,https://www.sandybridge.io"
    )
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return allowed.includes(origin);
}

async function sha256Hex(input: string): Promise<string> {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

function generateMessageId(): string {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return `msg_${Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")}`;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
    const { request, env } = context;
    const origin = request.headers.get("Origin");

    if (!isOriginAllowed(origin, env)) {
        return jsonResponse({ ok: false, message: "Origin not permitted." }, 403);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
        return jsonResponse({ ok: false, message: "Expected application/json payload." }, 415);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ ok: false, message: "Submission exceeds maximum size." }, 413);
    }

    let parsed: Record<string, unknown>;
    try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
        return jsonResponse({ ok: false, message: "Malformed JSON request." }, 400);
    }

    const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const topic = typeof parsed.topic === "string" ? parsed.topic.trim() : "general";
    const message = typeof parsed.message === "string" ? parsed.message.trim() : "";
    const website = typeof parsed.website === "string" ? parsed.website.trim() : "";
    const turnstileToken = typeof parsed.turnstileToken === "string" ? parsed.turnstileToken.trim() : "";

    // Silently accept honeypot traps
    if (website.length > 0) {
        return jsonResponse(
            { ok: true, id: generateMessageId(), message: "Message received. Thank you for writing." },
            201,
        );
    }

    if (name.length < 2 || name.length > 120) {
        return jsonResponse({ ok: false, message: "Please enter your name (2–120 characters)." }, 400);
    }
    if (!EMAIL_REGEX.test(email) || email.length > 200) {
        return jsonResponse({ ok: false, message: "Please enter a valid email address." }, 400);
    }
    if (!VALID_TOPICS.has(topic)) {
        return jsonResponse({ ok: false, message: "Please choose a valid topic." }, 400);
    }
    if (message.length < 10 || message.length > 4000) {
        return jsonResponse({ ok: false, message: "Message must be between 10 and 4,000 characters." }, 400);
    }

    // Fail-closed Cloudflare Turnstile verification when configured
    if (env.TURNSTILE_SECRET) {
        const expectedHostnames = new Set(
            (env.TURNSTILE_HOSTNAMES ?? "sandybridge.io,www.sandybridge.io,sandybridge-io.pages.dev")
                .split(",")
                .map((h) => h.trim().toLowerCase())
                .filter(Boolean),
        );

        if (turnstileToken.length === 0 || turnstileToken.length > 2048) {
            return jsonResponse({ ok: false, message: "Human verification required. Please retry." }, 403);
        }

        const verifyForm = new URLSearchParams();
        verifyForm.set("secret", env.TURNSTILE_SECRET);
        verifyForm.set("response", turnstileToken);
        const cfIp = request.headers.get("CF-Connecting-IP");
        if (cfIp) verifyForm.set("remoteip", cfIp);

        let verifyData: TurnstileVerifyResponse;
        try {
            const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                signal: AbortSignal.timeout(10_000),
                body: verifyForm,
            });
            if (!verifyRes.ok) {
                return jsonResponse({ ok: false, message: "Verification service unavailable." }, 403);
            }
            verifyData = (await verifyRes.json()) as TurnstileVerifyResponse;
        } catch {
            return jsonResponse({ ok: false, message: "Verification check timed out." }, 403);
        }

        const returnedHost = (verifyData.hostname ?? "").toLowerCase();
        const isPreview = /^[a-z0-9-]+\.sandybridge-io\.pages\.dev$/.test(returnedHost);
        if (
            verifyData.success !== true ||
            verifyData.action !== "contact" ||
            (!expectedHostnames.has(returnedHost) && !isPreview)
        ) {
            return jsonResponse({ ok: false, message: "Verification failed. Please reload and retry." }, 403);
        }
    }

    const id = generateMessageId();
    const receivedAt = new Date().toISOString();
    let delivered = false;

    // Optional D1 persistence & rate limiting (shared or dedicated D1 binding)
    if (env.CONTACT_DB) {
        const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
        const salt = env.CONTACT_HASH_SALT || "sandybridge-io-v3";
        const ipHash = await sha256Hex(`${salt}:${clientIp}`);
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

        const rateRow = await env.CONTACT_DB.prepare(
            "SELECT COUNT(*) AS count FROM contact_messages WHERE ip_hash = ?1 AND created_at >= ?2",
        )
            .bind(ipHash, oneHourAgo)
            .first<{ count: number }>();

        if ((rateRow?.count ?? 0) >= RATE_LIMIT_PER_HOUR) {
            return jsonResponse(
                {
                    ok: false,
                    message:
                        "Too many recent messages. Please wait a bit or email matt@sandybridge.io directly.",
                },
                429,
                { "Retry-After": "3600" },
            );
        }

        await env.CONTACT_DB.prepare(
            `INSERT INTO contact_messages (id, created_at, name, email, topic, message, source_origin, ip_hash, status)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'received')`,
        )
            .bind(id, receivedAt, name, email, `sandybridge:${topic}`, message, origin || null, ipHash)
            .run();
        delivered = true;
    }

    // Native Cloudflare Email Sending via existing mf-miller-contact-mailer Service Binding
    if (env.CONTACT_MAILER) {
        const sendTask = env.CONTACT_MAILER.fetch("https://contact-mailer.internal/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id,
                receivedAt,
                topic: `sandybridge:${topic}`,
                name,
                email,
                message,
                origin: origin || "https://sandybridge.io",
            }),
        }).catch(() => undefined);
        context.waitUntil?.(sendTask);
        delivered = true;
    } else if (env.RESEND_API_KEY) {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: env.RESEND_FROM || "sandybridge.io <noreply@updates.sandybridge.io>",
                to: [env.RESEND_TO || "matt@sandybridge.io"],
                reply_to: email,
                subject: `[sandybridge.io · ${topic}] Note from ${name}`,
                text: `From: ${name} <${email}>\nTopic: ${topic}\nID: ${id}\n\n${message}`,
            }),
        });
        if (res.ok) {
            delivered = true;
        }
    }

    if (env.CONTACT_WEBHOOK_URL) {
        const hook = fetch(env.CONTACT_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, receivedAt, topic, name, email, preview: message.slice(0, 280) }),
        }).catch(() => undefined);
        context.waitUntil?.(hook);
        delivered = true;
    }

    if (!delivered) {
        return jsonResponse(
            {
                ok: false,
                message:
                    "Contact delivery is not configured in this environment. Please email matt@sandybridge.io directly.",
            },
            503,
        );
    }

    return jsonResponse(
        {
            ok: true,
            id,
            receivedAt,
            message: "Message received. Matt will reply directly by email.",
        },
        201,
    );
}

export function onRequest(): Response {
    return jsonResponse({ ok: false, message: "Method not allowed." }, 405, { Allow: "POST" });
}
