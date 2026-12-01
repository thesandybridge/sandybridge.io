export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sandybridge.io").replace(/\/+$/, "");

export interface EcosystemProperty {
    name: string;
    role: string;
    summary: string;
    url: string;
    displayUrl: string;
    badge: string;
    accentVar: string;
}

export const SITE = {
    name: "sandybridge.io",
    handle: "thesandybridge",
    author: "Matt Miller",
    role: "Founder & Principal Software Engineer",
    location: "Lehigh Valley, Pennsylvania",
    tagline: "Personal alter-ego, engineering notebook, and project archive of Matt Miller.",
    description:
        "Personal site, essays, TIL logs, and systems archive of Matt Miller (@thesandybridge) — Founder of M.F. Miller Supply Co. in Pennsylvania's Lehigh Valley.",
    email: "matt@sandybridge.io",
    studio: {
        name: "M.F. Miller Supply Co.",
        url: "https://mfmillersupplyco.com",
        tagline: "Software for the things that matter.",
        description:
            "My independent, founder-operated software studio building practical, local-first tools for everyday life.",
    },
    socials: [
        { label: "GitHub", href: "https://github.com/thesandybridge", handle: "github.com/thesandybridge" },
        {
            label: "M.F. Miller Supply Co.",
            href: "https://mfmillersupplyco.com",
            handle: "mfmillersupplyco.com",
        },
        {
            label: "LinkedIn",
            href: "https://linkedin.com/in/mattmillerdev",
            handle: "linkedin.com/in/mattmillerdev",
        },
        { label: "X", href: "https://x.com/sandybridge__", handle: "@sandybridge__" },
    ],
    nav: [
        { href: "/blog", label: "Writing" },
        { href: "/portfolio", label: "Work" },
        { href: "/til", label: "TIL" },
        { href: "/now", label: "Now" },
        { href: "/uses", label: "Uses" },
    ],
    ecosystem: [
        {
            name: "M.F. Miller Supply Co.",
            role: "Independent Studio",
            summary:
                "The company behind my commercial and open-spec software — built with local-first architecture, Rust/WASM workbenches, and zero tracking.",
            url: "https://mfmillersupplyco.com",
            displayUrl: "mfmillersupplyco.com",
            badge: "Studio Hub",
            accentVar: "var(--pine)",
        },
        {
            name: "Homeberry",
            role: "Personal Knowledge & Home Life",
            summary:
                "Native Apple software and local-first household sync hub built for calm, durable family organization without mandatory vendor clouds.",
            url: "https://homeberry.app",
            displayUrl: "homeberry.app",
            badge: "Product",
            accentVar: "var(--product-homeberry)",
        },
        {
            name: "Dispersion",
            role: "Shot Pattern & Golf Analytics",
            summary:
                "Statistical golf course strategy and bivariate shot-dispersion modeling powered by Rust math crates and open course-atlas specs.",
            url: "https://dispersion.mfmillersupplyco.com",
            displayUrl: "dispersion.mfmillersupplyco.com",
            badge: "Product",
            accentVar: "var(--product-dispersion)",
        },
        {
            name: "Sentinel",
            role: "Self-Hosted Household Command",
            summary:
                "Single-binary Rust household infrastructure monitor, HomeKit bridge, and LAN dashboard — open source under Apache-2.0.",
            url: "https://github.com/thesandybridge/sentinel",
            displayUrl: "github.com/thesandybridge/sentinel",
            badge: "Apache-2.0 · v0.1.0",
            accentVar: "var(--product-sentinel)",
        },
    ] satisfies EcosystemProperty[],
} as const;
