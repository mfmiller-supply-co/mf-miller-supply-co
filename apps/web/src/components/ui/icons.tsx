import type { SVGProps } from "react";

export type StudioIconProps = SVGProps<SVGSVGElement>;

const BASE = {
    viewBox: "0 0 20 20",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
};

/* ============================================================================
   OPTICAL KEYBOARD & KEYCAP GLYPHS (pixel-aligned 16x16 vector glyphs)
   Replaces inconsistent/tiny system fallback unicode glyphs (⌘ ⇧ ⌥ ⌃ ↵ ↑ ↓)
   ============================================================================ */

export function CmdGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.55}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M5.75 5.75V4.25a1.75 1.75 0 1 0-1.75 1.75h8a1.75 1.75 0 1 0-1.75-1.75v7.5a1.75 1.75 0 1 0 1.75-1.75H4a1.75 1.75 0 1 0 1.75 1.75v-6Z" />
        </svg>
    );
}

export function ShiftGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.55}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M8 2.5 2.75 8.5h3v4.75h4.5V8.5h3L8 2.5Z" />
        </svg>
    );
}

export function OptionGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.55}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M2.25 4.25h3.25l4.75 7.5h3.5" />
            <path d="M9.75 4.25h4" />
        </svg>
    );
}

export function CtrlGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M3.5 10.25 8 5.25l4.5 5" />
        </svg>
    );
}

export function ReturnGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.55}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M12.75 3.75v4.5a1.5 1.5 0 0 1-1.5 1.5H3.5" />
            <path d="M6.25 7 3.5 9.75 6.25 12.5" />
        </svg>
    );
}

export function ArrowUpGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M8 12.75V3.5" />
            <path d="M4.5 6.75 8 3.25l3.5 3.5" />
        </svg>
    );
}

export function ArrowDownGlyph({ className, ...props }: StudioIconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M8 3.25v9.25" />
            <path d="M4.5 9.25 8 12.75l3.5-3.5" />
        </svg>
    );
}

/* ============================================================================
   BESPOKE STUDIO ARCHITECTURAL ICONS (20x20 optical grid, crisp 1.5px strokes)
   ============================================================================ */

/** Clean tactile keyboard chassis — razor-sharp at 16px and 20px (zero muddy dot grid) */
export function KeyboardIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect x="2" y="4.5" width="16" height="11" rx="2.25" fill="currentColor" fillOpacity="0.08" />
            <path d="M5.25 8h1.5M9.25 8h1.5M13.25 8h1.5" />
            <path d="M5.25 11.75h9.5" />
        </svg>
    );
}

/** Refined celestial sun — wide core with crisp delicate rays */
export function SunIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <circle cx="10" cy="10" r="3.5" fill="currentColor" fillOpacity="0.12" />
            <path d="M10 2.75v1.5M10 15.75v1.5M2.75 10h1.5M15.75 10h1.5M4.87 4.87l1.06 1.06M14.07 14.07l1.06 1.06M15.13 4.87l-1.06 1.06M5.93 14.07l-1.06 1.06" />
        </svg>
    );
}

/** Balanced architectural crescent moon */
export function MoonIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path
                d="M15.75 11.85A6.25 6.25 0 0 1 8.15 4.25a6.25 6.25 0 1 0 7.6 7.6Z"
                fill="currentColor"
                fillOpacity="0.1"
            />
        </svg>
    );
}

/** Crisp optical search lens */
export function SearchIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <circle cx="8.75" cy="8.75" r="5.5" />
            <path d="m13 13 4 4" />
        </svg>
    );
}

/** Open specimen catalog / field notebook */
export function CatalogBookIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path
                d="M10 5.25C8.5 4.1 6.25 3.75 3 4v11.25c3.25-.25 5.5.1 7 1.25 1.5-1.15 3.75-1.5 7-1.25V4c-3.25-.25-5.5.1-7 1.25Z"
                fill="currentColor"
                fillOpacity="0.08"
            />
            <path d="M10 5.25v11.25" />
        </svg>
    );
}

/** Architectural home glyph */
export function HomeIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path
                d="M3.25 9.25 10 3.5l6.75 5.75v6.5a1.25 1.25 0 0 1-1.25 1.25h-11a1.25 1.25 0 0 1-1.25-1.25v-6.5Z"
                fill="currentColor"
                fillOpacity="0.08"
            />
            <path d="M8 17v-4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V17" />
        </svg>
    );
}

/** Geometric isometric supply cube / products mark */
export function ProductsStackIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path
                d="M10 2.75 16.5 6.5v7L10 17.25 3.5 13.5v-7L10 2.75Z"
                fill="currentColor"
                fillOpacity="0.08"
            />
            <path d="M3.5 6.5 10 10.25 16.5 6.5" />
            <path d="M10 10.25v7" />
        </svg>
    );
}

/** Precision conical lab flask with liquid horizon */
export function LabBeakerIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M7.5 3.25h5" />
            <path
                d="M8.5 3.25v4.2l-4.2 6.85A1.5 1.5 0 0 0 5.58 16.75h8.84a1.5 1.5 0 0 0 1.28-2.45l-4.2-6.85v-4.2"
                fill="currentColor"
                fillOpacity="0.08"
            />
            <path d="M6.1 12.25h7.8" />
        </svg>
    );
}

/** Open works schematic code brackets */
export function OpenWorksCodeIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M6.75 6.25 3 10l3.75 3.75" />
            <path d="M13.25 6.25 17 10l-3.75 3.75" />
            <path d="m11.25 4.25-2.5 11.5" />
        </svg>
    );
}

/** Clean local disk vault (replaces cartoonish HardDrive) */
export function DiskVaultIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect x="3" y="3.5" width="14" height="13" rx="2.25" fill="currentColor" fillOpacity="0.08" />
            <path d="M3 12.25h14" />
            <circle cx="13.75" cy="14.4" r="0.7" fill="currentColor" stroke="none" />
            <path d="M6.25 14.4h3.25" />
        </svg>
    );
}

/** Clean minimal silicon die with 2 crisp leads per side (never blurry at 16px) */
export function ChipCoreIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect
                x="5.25"
                y="5.25"
                width="9.5"
                height="9.5"
                rx="1.75"
                fill="currentColor"
                fillOpacity="0.08"
            />
            <rect x="8.25" y="8.25" width="3.5" height="3.5" rx="0.5" />
            <path d="M8 2.75v2.5M12 2.75v2.5M8 14.75v2.5M12 14.75v2.5M2.75 8h2.5M2.75 12h2.5M14.75 8h2.5M14.75 12h2.5" />
        </svg>
    );
}

/** Crisp geometric open-source key */
export function OpenPartKeyIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <circle cx="7.25" cy="12.75" r="3.5" fill="currentColor" fillOpacity="0.08" />
            <path d="m9.85 10.15 6.4-6.4" />
            <path d="m13.75 6.25 2 2" />
            <path d="m11.75 8.25 1.5 1.5" />
        </svg>
    );
}

/** Sealed workshop crate with verification tick */
export function PackingSealIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect x="3" y="3.5" width="14" height="13" rx="2.25" fill="currentColor" fillOpacity="0.08" />
            <path d="m7 10.25 2.15 2.15L13.5 7.75" />
        </svg>
    );
}

/** Clean 2x2 grid menu icon for mobile More tab */
export function MenuGridIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect x="3.25" y="3.25" width="5.5" height="5.5" rx="1.25" />
            <rect x="11.25" y="3.25" width="5.5" height="5.5" rx="1.25" />
            <rect x="3.25" y="11.25" width="5.5" height="5.5" rx="1.25" />
            <rect x="11.25" y="11.25" width="5.5" height="5.5" rx="1.25" />
        </svg>
    );
}

/** Crisp precision compass */
export function CompassIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <circle cx="10" cy="10" r="7" fill="currentColor" fillOpacity="0.08" />
            <path d="m13 7-1.65 4.35L7 13l1.65-4.35L13 7Z" />
        </svg>
    );
}

/** Clean architectural studio hall */
export function LandmarkIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M3 16.75h14" />
            <path d="M3.5 7.5 10 3.5l6.5 4H3.5Z" fill="currentColor" fillOpacity="0.08" />
            <path d="M5.5 7.5v9.25M10 7.5v9.25M14.5 7.5v9.25" />
        </svg>
    );
}

/** Clean release ledger / clock history */
export function HistoryIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M3.75 10a6.25 6.25 0 1 0 1.85-4.45L3.25 7.5" />
            <path d="M3.25 4.25V7.5H6.5" />
            <path d="M10 6.75V10l2.25 1.5" />
        </svg>
    );
}

/** Crisp envelope mail icon */
export function MailIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <rect x="2.75" y="4.5" width="14.5" height="11" rx="2" fill="currentColor" fillOpacity="0.08" />
            <path d="m3.5 6 6.5 4.75L16.5 6" />
        </svg>
    );
}

/** Crisp directional arrows */
export function ArrowRightIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M4 10h12" />
            <path d="m11.5 5.5 4.5 4.5-4.5 4.5" />
        </svg>
    );
}

export function ArrowUpRightIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="M6 14 14 6" />
            <path d="M7.5 6H14v6.5" />
        </svg>
    );
}

export function CloseIcon({ className, ...props }: StudioIconProps) {
    return (
        <svg {...BASE} className={className} aria-hidden="true" {...props}>
            <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" />
        </svg>
    );
}
