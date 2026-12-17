"use client";

import { StatusNotice } from "@mfmiller-supply-co/ui/primitives";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";

declare global {
    interface Window {
        turnstile?: {
            render: (
                el: HTMLElement,
                opts: {
                    sitekey: string;
                    action?: string;
                    theme?: "dark" | "light" | "auto";
                    callback: (token: string) => void;
                    "expired-callback"?: () => void;
                },
            ) => string;
            reset: (widgetId?: string) => void;
        };
    }
}

const TOPICS = [
    { value: "general", label: "General note" },
    { value: "engineering", label: "Engineering / systems" },
    { value: "studio", label: "M.F. Miller Supply Co." },
    { value: "open-source", label: "Open source / bug report" },
] as const;

const SITEKEY = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || "";

export function ContactForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [topic, setTopic] = useState<string>("general");
    const [message, setMessage] = useState("");
    const [website, setWebsite] = useState("");
    const [turnstileToken, setTurnstileToken] = useState("");
    const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [feedback, setFeedback] = useState("");
    const turnstileElRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!SITEKEY || !turnstileElRef.current) return;

        const renderWidget = () => {
            if (!window.turnstile || !turnstileElRef.current || widgetIdRef.current) return;
            widgetIdRef.current = window.turnstile.render(turnstileElRef.current, {
                sitekey: SITEKEY,
                action: "contact",
                theme: "auto",
                callback: (token) => setTurnstileToken(token),
                "expired-callback": () => setTurnstileToken(""),
            });
        };

        if (window.turnstile) {
            renderWidget();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = renderWidget;
        document.head.appendChild(script);
    }, []);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatus("submitting");
        setFeedback("");

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    topic,
                    message,
                    website,
                    turnstileToken,
                }),
            });

            const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
            if (!res.ok || !data.ok) {
                setStatus("error");
                setFeedback(
                    data.message || `Could not send right now. You can always email ${SITE.email} directly.`,
                );
                if (widgetIdRef.current && window.turnstile) {
                    window.turnstile.reset(widgetIdRef.current);
                    setTurnstileToken("");
                }
                return;
            }

            setStatus("success");
            setFeedback(data.message || "Message received. Matt will reply directly by email.");
            setName("");
            setEmail("");
            setMessage("");
        } catch {
            setStatus("error");
            setFeedback(`Network error. Please email ${SITE.email} directly.`);
        }
    };

    if (status === "success") {
        return (
            <div className="glass-panel rounded-[var(--radius-lg)] p-6 space-y-4">
                <StatusNotice
                    tone="accent"
                    title="Sent"
                    icon={<CheckCircle2 className="h-4 w-4 text-pine" aria-hidden="true" />}
                    action={
                        <button
                            type="button"
                            onClick={() => setStatus("idle")}
                            className="font-mono text-xs text-accent underline underline-offset-4 cursor-pointer"
                        >
                            Send another note
                        </button>
                    }
                >
                    {feedback}
                </StatusNotice>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="glass-panel rounded-[var(--radius-lg)] p-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                    <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
                        Name
                    </span>
                    <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
                    />
                </label>

                <label className="block space-y-1.5">
                    <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
                        Email
                    </span>
                    <input
                        type="email"
                        required
                        maxLength={200}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
                    />
                </label>
            </div>

            <label className="block space-y-1.5">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
                    Topic
                </span>
                <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent"
                >
                    {TOPICS.map((item) => (
                        <option key={item.value} value={item.value}>
                            {item.label}
                        </option>
                    ))}
                </select>
            </label>

            <label className="block space-y-1.5">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
                    Message
                </span>
                <textarea
                    required
                    minLength={10}
                    maxLength={4000}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="What are you working on?"
                    className="w-full rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
                />
            </label>

            {/* Honeypot field hidden from human visitors */}
            <div className="hidden" aria-hidden="true">
                <label>
                    Website
                    <input
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                    />
                </label>
            </div>

            {SITEKEY && <div ref={turnstileElRef} />}

            {status === "error" && (
                <StatusNotice tone="danger" role="alert" aria-live="assertive">
                    {feedback}
                </StatusNotice>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-accent-border bg-accent-fill px-5 text-sm font-medium text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.22)] transition-all duration-200 hover:brightness-110 active:scale-[0.985] disabled:opacity-50 cursor-pointer sm:min-h-0 sm:h-10"
                >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{status === "submitting" ? "Sending..." : "Send message"}</span>
                </button>

                <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-accent"
                >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Or email {SITE.email}</span>
                </a>
            </div>
        </form>
    );
}
