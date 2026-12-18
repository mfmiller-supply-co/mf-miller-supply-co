import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/newsreader";
import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CatalogMasthead } from "@/components/layout/CatalogMasthead";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { RouteStage } from "@/components/layout/RouteStage";
import { RouteTransitionBar } from "@/components/layout/RouteTransitionBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StudioEasterEggs } from "@/components/layout/StudioEasterEggs";
import { StudioEntrance } from "@/components/layout/StudioEntrance";
import { CommandPalette } from "@/features/command-palette/CommandPalette";
import { ShortcutsDialog } from "@/features/shortcuts/ShortcutsDialog";
import { buildOrganizationJsonLd, getSiteUrl, getStudioContent } from "@/lib/studio-data";
import { AppProviders } from "@/providers/AppProviders";

export function generateMetadata(): Metadata {
    const { company } = getStudioContent();
    const siteUrl = getSiteUrl();
    return {
        metadataBase: new URL(siteUrl),
        title: {
            default: `${company.name} — ${company.tagline}`,
            template: `%s · ${company.name}`,
        },
        description: company.positioning,
        applicationName: company.name,
        authors: [{ name: company.founder.name, url: company.founder.personalSite }],
        icons: {
            icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
        },
        alternates: {
            canonical: siteUrl,
        },
        openGraph: {
            type: "website",
            siteName: company.name,
            title: `${company.name} — ${company.tagline}`,
            description: company.positioning,
            url: siteUrl,
            locale: "en_US",
            images: [
                {
                    url: "/og/home.png",
                    width: 1200,
                    height: 630,
                    alt: `${company.name} — ${company.tagline}`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: `${company.name} — ${company.tagline}`,
            description: company.positioning,
            images: ["/og/home.png"],
        },
    };
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: dark)", color: "#050706" },
        { media: "(prefers-color-scheme: light)", color: "#f5f7f6" },
    ],
};

// Synchronous pre-paint script prevents light/dark/catalog flash on hydration (defaults to dark studio).
const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("mf-miller-supply.preferences");var parsed=raw?JSON.parse(raw):null;var s=parsed&&parsed.state?parsed.state:{};var pref=s.theme||"dark";var dark=pref==="dark"||(pref==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=dark?"dark":"light";r.dataset.viewMode=s.viewMode==="catalog"?"catalog":"studio";if(s.readingWidth)r.dataset.readingWidth=s.readingWidth;if(s.fontScale)r.dataset.fontScale=s.fontScale;if(s.reducedMotion)r.dataset.reducedMotion=s.reducedMotion;}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.dataset.viewMode="studio";}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
    const { company } = getStudioContent();
    const siteUrl = getSiteUrl();
    const orgJsonLd = buildOrganizationJsonLd();

    return (
        <html lang="en" data-theme="dark" suppressHydrationWarning>
            <head>
                <link
                    rel="alternate"
                    type="application/rss+xml"
                    title={`${company.name} — Field Notes (RSS)`}
                    href={`${siteUrl}/rss.xml`}
                />
                <link
                    rel="alternate"
                    type="application/rss+xml"
                    title={`${company.name} — Changelog (RSS)`}
                    href={`${siteUrl}/changelog/rss.xml`}
                />
                <link
                    rel="alternate"
                    type="application/rss+xml"
                    title={`${company.name} — All Updates (RSS)`}
                    href={`${siteUrl}/feed.xml`}
                />
                <link
                    rel="alternate"
                    type="application/atom+xml"
                    title={`${company.name} — Atom Feed`}
                    href={`${siteUrl}/atom.xml`}
                />
                <link
                    rel="alternate"
                    type="application/feed+json"
                    title={`${company.name} — JSON Feed`}
                    href={`${siteUrl}/feed.json`}
                />
                <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
                />
            </head>
            <body className="min-h-[100dvh] flex flex-col bg-bg text-ink antialiased">
                <a href="#main-content" className="skip-link">
                    Skip to main content
                </a>
                <AppProviders>
                    <StudioEntrance />
                    <StudioEasterEggs />
                    <RouteTransitionBar />
                    <CatalogMasthead />
                    <SiteHeader />
                    <main id="main-content" className="relative z-10 flex-1">
                        <RouteStage>{children}</RouteStage>
                    </main>
                    <SiteFooter company={company} />
                    <MobileBottomNav />
                    <CommandPalette />
                    <ShortcutsDialog />
                </AppProviders>
            </body>
        </html>
    );
}
