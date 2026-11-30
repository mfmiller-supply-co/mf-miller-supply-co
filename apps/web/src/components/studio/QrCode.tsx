import { ArrowUpRight } from "lucide-react";

interface QrSpec {
    viewBox: string;
    path: string;
}

/**
 * Verified ISO/IEC 18004 Error-Correction-M QR code vector paths generated from live product URLs.
 * Only products with live marketing websites are included; products without a marketing site omit QR codes.
 */
const VERIFIED_QR_CODES: Record<string, QrSpec> = {
    "https://homeberry.app": {
        viewBox: "0 0 29 29",
        path: "M2 2.5h7m2 0h2m3 0h1m1 0h1m1 0h7M2 3.5h1m5 0h1m1 0h1m1 0h1m2 0h2m1 0h1m1 0h1m5 0h1M2 4.5h1m1 0h3m1 0h1m1 0h3m4 0h1m2 0h1m1 0h3m1 0h1M2 5.5h1m1 0h3m1 0h1m1 0h1m1 0h4m1 0h1m2 0h1m1 0h3m1 0h1M2 6.5h1m1 0h3m1 0h1m2 0h4m3 0h1m1 0h1m1 0h3m1 0h1M2 7.5h1m5 0h1m2 0h3m6 0h1m5 0h1M2 8.5h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7M10 9.5h2m4 0h2M2 10.5h1m5 0h1m1 0h11m2 0h3M2 11.5h1m1 0h4m1 0h1m3 0h1m3 0h1m3 0h5M5 12.5h1m2 0h1m3 0h3m2 0h1m1 0h1m3 0h1m1 0h2M4 13.5h1m1 0h2m3 0h2m1 0h1m2 0h1m1 0h1m2 0h2m2 0h1M2 14.5h1m1 0h3m1 0h2m1 0h4m2 0h1m2 0h2m4 0h1M2 15.5h1m3 0h1m2 0h1m2 0h1m3 0h3m2 0h1m3 0h1M2 16.5h1m3 0h1m1 0h2m1 0h1m1 0h2m2 0h3m1 0h3m1 0h2M2 17.5h1m1 0h1m2 0h1m1 0h1m2 0h2m2 0h1m2 0h3m1 0h2m1 0h1M2 18.5h1m2 0h1m2 0h2m3 0h1m3 0h6m1 0h1M10 19.5h1m3 0h2m2 0h1m3 0h1M2 20.5h7m2 0h1m1 0h1m4 0h1m1 0h1m1 0h1m3 0h1M2 21.5h1m5 0h1m3 0h1m1 0h2m1 0h2m3 0h1m2 0h2M2 22.5h1m1 0h3m1 0h1m2 0h1m2 0h1m1 0h7m1 0h3M2 23.5h1m1 0h3m1 0h1m3 0h1m3 0h1m2 0h2m4 0h2M2 24.5h1m1 0h3m1 0h1m2 0h4m2 0h1m5 0h2m1 0h1M2 25.5h1m5 0h1m2 0h1m1 0h1m2 0h1m1 0h5m3 0h1M2 26.5h7m1 0h1m4 0h2m1 0h1m1 0h1m2 0h1m2 0h1",
    },
    "https://dispersion.mfmillersupplyco.com": {
        viewBox: "0 0 33 33",
        path: "M2 2.5h7m1 0h4m4 0h5m1 0h7M2 3.5h1m5 0h1m1 0h1m1 0h2m1 0h2m2 0h1m4 0h1m5 0h1M2 4.5h1m1 0h3m1 0h1m3 0h2m1 0h3m2 0h3m1 0h1m1 0h3m1 0h1M2 5.5h1m1 0h3m1 0h1m1 0h1m1 0h1m2 0h2m2 0h1m1 0h1m2 0h1m1 0h3m1 0h1M2 6.5h1m1 0h3m1 0h1m2 0h3m1 0h3m3 0h1m2 0h1m1 0h3m1 0h1M2 7.5h1m5 0h1m2 0h4m1 0h1m3 0h2m2 0h1m5 0h1M2 8.5h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7M10 9.5h1m2 0h2m2 0h3m1 0h1M2 10.5h1m1 0h2m1 0h3m6 0h6m2 0h1m2 0h1m1 0h2M5 11.5h2m5 0h1m2 0h1m2 0h9m3 0h1M4 12.5h2m1 0h3m1 0h1m1 0h2m3 0h3m2 0h1m1 0h1m2 0h2M3 13.5h1m1 0h1m1 0h1m7 0h4m2 0h4m5 0h1M5 14.5h5m3 0h2m2 0h1m1 0h1m1 0h1m3 0h1m1 0h2M2 15.5h4m1 0h1m3 0h1m2 0h6m1 0h1m1 0h2m3 0h3M2 16.5h1m1 0h1m1 0h1m1 0h1m4 0h1m2 0h1m3 0h2m2 0h3m1 0h3M2 17.5h2m2 0h2m2 0h6m1 0h1m3 0h4m1 0h1m2 0h1M2 18.5h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m4 0h2m1 0h4m2 0h2m1 0h1M3 19.5h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m2 0h1m2 0h1m1 0h1m1 0h3M2 20.5h1m2 0h2m1 0h1m2 0h2m4 0h1m1 0h2m2 0h1m1 0h2m1 0h1M4 21.5h1m7 0h1m5 0h2m1 0h1m1 0h4m1 0h1M3 22.5h1m3 0h2m2 0h5m1 0h4m1 0h7M10 23.5h1m2 0h1m1 0h2m1 0h1m3 0h1m3 0h5M2 24.5h7m1 0h3m2 0h1m5 0h2m1 0h1m1 0h2m1 0h1M2 25.5h1m5 0h1m1 0h1m7 0h1m1 0h1m1 0h1m3 0h2m1 0h1M2 26.5h1m1 0h3m1 0h1m3 0h1m3 0h4m2 0h5m1 0h1M2 27.5h1m1 0h3m1 0h1m1 0h2m3 0h7m1 0h1m1 0h3m2 0h1M2 28.5h1m1 0h3m1 0h1m1 0h2m1 0h1m2 0h1m1 0h1m1 0h1m1 0h1m2 0h1m2 0h1m1 0h1M2 29.5h1m5 0h1m2 0h2m2 0h3m4 0h3m1 0h2m1 0h1M2 30.5h7m1 0h2m1 0h4m1 0h1m1 0h4m5 0h1",
    },
};

export function getVerifiedQrSpec(url?: string): QrSpec | null {
    if (!url) {
        return null;
    }
    return VERIFIED_QR_CODES[url] ?? null;
}

export function hasProductQr(url?: string): boolean {
    return Boolean(getVerifiedQrSpec(url));
}

export function QrMatrixSvg({
    url,
    size = 56,
    bg = "#f2eee5",
    fg = "#121512",
    className,
}: {
    url: string;
    size?: number;
    bg?: string;
    fg?: string;
    className?: string;
}) {
    const spec = VERIFIED_QR_CODES[url];
    if (!spec) {
        return null;
    }

    return (
        <svg
            width={size}
            height={size}
            viewBox={spec.viewBox}
            shapeRendering="crispEdges"
            aria-hidden="true"
            className={className}
        >
            <rect width="100%" height="100%" fill={bg} />
            <path d={spec.path} stroke={fg} strokeWidth="1" />
        </svg>
    );
}

/**
 * Clickable and phone-scannable QR plate linking directly to a product's live marketing website.
 * Renders nothing if the product does not have a live external website.
 */
export function ProductQrPlate({
    url,
    productName,
    sku,
}: {
    url?: string;
    productName: string;
    sku: string;
}) {
    if (!url || !VERIFIED_QR_CODES[url]) {
        return null;
    }

    const host = url.replace(/^https?:\/\//, "");

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Scan or open ${productName} at ${host}`}
            data-testid={`product-qr-link-${sku.toLowerCase()}`}
            className="group/qr flex w-full max-w-full items-center gap-3 overflow-hidden rounded-xl border border-border bg-bg/85 p-2.5 pr-3.5 transition-all duration-200 hover:border-accent-border hover:bg-surface-subtle/70 sm:inline-flex sm:w-auto sm:gap-3.5 sm:pr-4"
        >
            <span className="shrink-0 overflow-hidden rounded-[5px] border border-black/15 bg-[#f2eee5] p-0.5 shadow-sm transition-transform duration-200 group-hover/qr:scale-[1.03]">
                <QrMatrixSvg url={url} size={50} />
            </span>
            <span className="min-w-0 flex-1 space-y-0.5">
                <span className="block font-mono text-[0.64rem] uppercase tracking-[0.14em] text-copper">
                    Scan or Open · {sku}
                </span>
                <span className="flex min-w-0 items-center gap-1 font-mono text-xs font-medium text-ink transition-colors group-hover/qr:text-accent">
                    <span className="truncate">{host}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </span>
                <span className="block font-mono text-[0.64rem] text-ink-muted">Direct marketing site</span>
            </span>
        </a>
    );
}
