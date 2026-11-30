import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

export interface StudioMarkProps {
    className?: string;
    size?: number;
    title?: string;
}

/**
 * Restrained industrial maker's mark for M.F. Miller Supply Co.
 * Engineered on a 32x32 geometric stamp grid to hold clarity from 16px favicons
 * to printed stationery and hardware plates in monochrome.
 */
export function StudioMark({ className, size = 28, title = "M.F. Miller Supply Co." }: StudioMarkProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            role="img"
            aria-label={title}
        >
            <rect x="1.5" y="1.5" width="29" height="29" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <rect
                x="4.5"
                y="4.5"
                width="23"
                height="23"
                rx="1"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeOpacity="0.45"
            />
            {/* Geometric M monogram with central workshop plumb line */}
            <path
                d="M8.5 23V9.5L16 17.25L23.5 9.5V23"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="square"
                strokeLinejoin="miter"
            />
            <line
                x1="16"
                y1="17.25"
                x2="16"
                y2="23.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="square"
            />
            <circle cx="16" cy="8.5" r="1.15" fill="currentColor" />
        </svg>
    );
}
