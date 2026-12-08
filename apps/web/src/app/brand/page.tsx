import type { Metadata } from "next";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { BrandKitchenSink } from "@/components/studio/BrandKitchenSink";

export const metadata: Metadata = {
    title: "Brand & Visual Guide",
    description:
        "Unlisted M.F. Miller Supply Co. visual system, design tokens, component kitchen sink, optical icon kit, and downloadable vector logos for builders and authorized agents.",
    robots: {
        index: false,
        follow: false,
        nocache: true,
        googleBot: {
            index: false,
            follow: false,
            noarchive: true,
        },
    },
};

export default function BrandGuidePage() {
    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="00 / Brand & Visual Guide"
                title="Tokens, marks, and live primitives."
                description="Single source of truth for M.F. Miller Supply Co. colors, typography, machined geometry, optical icons, sculpted keycaps, and downloadable SVG/PNG marks. Unlisted and noindex for direct builder and agent reference."
                metaLabel="Design System"
                metaValue="v1.0.0 · Unlisted Kit"
            />

            <BrandKitchenSink />
        </div>
    );
}
