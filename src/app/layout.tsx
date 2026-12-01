import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "../styles/globals.css";
import type { Metadata } from "next";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { KeyboardNavigation } from "@/components/layout/KeyboardNavigation";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { PreferencesProvider } from "@/components/layout/PreferencesProvider";
import { ShortcutsModal } from "@/components/layout/ShortcutsModal";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SITE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: `${SITE.name} — ${SITE.author}`,
        template: `%s | ${SITE.name}`,
    },
    description: SITE.description,
    authors: [{ name: SITE.author, url: SITE_URL }],
    creator: SITE.author,
    icons: {
        icon: [
            { url: "/favicon.svg", type: "image/svg+xml" },
            { url: "/assets/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
            { url: "/assets/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        ],
        apple: "/assets/favicon/apple-touch-icon.png",
    },
    alternates: {
        canonical: SITE_URL,
        types: {
            "application/rss+xml": `${SITE_URL}/feed.xml`,
            "application/atom+xml": `${SITE_URL}/atom.xml`,
        },
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: SITE_URL,
        siteName: SITE.name,
        title: `${SITE.name} — ${SITE.author}`,
        description: SITE.description,
        images: [
            {
                url: `${SITE_URL}/og/home.png`,
                width: 1200,
                height: 630,
                alt: `${SITE.name} — ${SITE.author}`,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        creator: "@sandybridge__",
        title: `${SITE.name} — ${SITE.author}`,
        description: SITE.description,
        images: [`${SITE_URL}/og/home.png`],
    },
};

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("sandybridge-prefs-v1");var t="dark";if(raw){var p=JSON.parse(raw);if(p.theme==="light"||p.theme==="dark"){t=p.theme;}else if(p.theme==="system"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}if(p.fontScale)document.documentElement.dataset.fontScale=p.fontScale;if(p.readingWidth)document.documentElement.dataset.readingWidth=p.readingWidth;}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-theme="dark" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
            </head>
            <body className="min-h-screen flex flex-col">
                <PreferencesProvider>
                    <a href="#main" className="skip-link">
                        Skip to content
                    </a>
                    <SiteHeader />
                    <main id="main" className="min-w-0 flex-1">
                        {children}
                    </main>
                    <SiteFooter />
                    <MobileBottomNav />
                    <CommandPalette />
                    <ShortcutsModal />
                    <KeyboardNavigation />
                </PreferencesProvider>
            </body>
        </html>
    );
}
