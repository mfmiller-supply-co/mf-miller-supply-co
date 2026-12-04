"use client";

import type {
    ArticleFrontmatter,
    CompanyInfo,
    ExperimentFrontmatter,
    OpenWorkFrontmatter,
    ProductFrontmatter,
} from "@studio/contracts";
import type { ReactNode } from "react";
import { CatalogHomeSpread } from "@/components/studio/CatalogHomeSpread";
import { usePreferencesStore } from "@/stores/preferences-store";

interface HomePageViewSwitchProps {
    company: CompanyInfo;
    products: Array<{ frontmatter: ProductFrontmatter }>;
    openWorks: Array<{ frontmatter: OpenWorkFrontmatter }>;
    articles: Array<{ frontmatter: ArticleFrontmatter; readingTimeMinutes: number }>;
    experiments: Array<{ frontmatter: ExperimentFrontmatter }>;
    children: ReactNode;
}

/**
 * Renders the primary M.F. Miller Supply Co. architectural studio homepage by default
 * (including for all static HTML / SSR / SEO output), and swaps seamlessly into the
 * full 1897 Sears Mail-Order General Store Catalogue spread when toggled on.
 */
export function HomePageViewSwitch({
    company,
    products,
    openWorks,
    articles,
    experiments,
    children,
}: HomePageViewSwitchProps) {
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const hydrated = usePreferencesStore((s) => s.hasHydrated);

    if (hydrated && viewMode === "catalog") {
        return (
            <CatalogHomeSpread
                company={company}
                products={products}
                openWorks={openWorks}
                articles={articles}
                experiments={experiments}
            />
        );
    }

    return <>{children}</>;
}
