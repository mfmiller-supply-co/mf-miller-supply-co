import { Slot } from "@radix-ui/react-slot";
import { cn } from "@studio/ui";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from "react";
import {
    ArrowDownGlyph,
    ArrowUpGlyph,
    CmdGlyph,
    CtrlGlyph,
    OptionGlyph,
    ReturnGlyph,
    ShiftGlyph,
} from "@/components/ui/icons";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] text-sm font-medium transition-all duration-200 ease-[var(--ease-standard)] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
    {
        variants: {
            variant: {
                primary:
                    "bg-accent-fill text-accent-ink border border-accent-border shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_3px_rgba(0,0,0,0.28)] hover:brightness-115 active:scale-[0.985]",
                secondary:
                    "glass-panel text-ink hover:border-border-strong hover:bg-surface-subtle/80 active:scale-[0.985]",
                ghost: "text-ink-secondary hover:text-ink hover:bg-surface-subtle active:scale-[0.985]",
                subtle: "bg-surface-subtle text-ink border border-border hover:border-border-strong active:scale-[0.985]",
            },
            size: {
                sm: "min-h-[44px] px-3.5 text-sm sm:min-h-0 sm:h-8 sm:px-3 sm:text-xs",
                md: "min-h-[48px] px-4 text-base sm:min-h-0 sm:h-9 sm:px-3.5 sm:text-sm",
                lg: "min-h-[52px] px-5 text-base sm:min-h-0 sm:h-10 sm:text-sm",
                icon: "h-11 w-11 sm:h-8 sm:w-8",
            },
        },
        defaultVariants: {
            variant: "secondary",
            size: "md",
        },
    },
);

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    ref?: Ref<HTMLButtonElement>;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

const badgeVariants = cva(
    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs tracking-wide uppercase sm:px-2.5 sm:py-0.5 sm:text-[0.68rem]",
    {
        variants: {
            tone: {
                neutral: "border-border bg-surface-subtle/90 text-ink-secondary",
                accent: "border-accent/30 bg-accent-soft text-accent",
                copper: "border-copper-border bg-copper-soft text-copper",
                outline: "border-border text-ink-muted bg-transparent",
            },
        },
        defaultVariants: {
            tone: "neutral",
        },
    },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

const GLYPH_TOKENS = new Set(["⌘", "⇧", "⌥", "⌃", "↵", "↑", "↓"]);

function tokenizeShortcut(raw: string): string[] {
    const trimmed = raw.trim();
    if (!trimmed) {
        return [];
    }

    const parts: string[] = [];
    for (const chunk of trimmed.split(/\s+/)) {
        if (!chunk) {
            continue;
        }
        const subChunks = chunk === "+" ? ["+"] : chunk.split("+").filter(Boolean);
        for (const sub of subChunks) {
            // Split chained symbols such as "⌘K", "↑↓", or "⇧⌘L" into discrete physical keys
            let buffer = "";
            for (const ch of Array.from(sub)) {
                if (GLYPH_TOKENS.has(ch)) {
                    if (buffer) {
                        parts.push(buffer);
                        buffer = "";
                    }
                    parts.push(ch);
                } else {
                    buffer += ch;
                }
            }
            if (buffer) {
                parts.push(buffer);
            }
        }
    }
    return parts;
}

function renderKeyToken(token: string, iconSizeClass: string): ReactNode {
    switch (token) {
        case "⌘":
            return <CmdGlyph className={iconSizeClass} />;
        case "⇧":
            return <ShiftGlyph className={iconSizeClass} />;
        case "⌥":
            return <OptionGlyph className={iconSizeClass} />;
        case "⌃":
            return <CtrlGlyph className={iconSizeClass} />;
        case "↵":
            return <ReturnGlyph className={iconSizeClass} />;
        case "↑":
            return <ArrowUpGlyph className={iconSizeClass} />;
        case "↓":
            return <ArrowDownGlyph className={iconSizeClass} />;
        default:
            return token;
    }
}

export function Kbd({
    className,
    size = "md",
    children,
}: {
    className?: string;
    size?: "sm" | "md";
    children: string;
}) {
    const tokens = tokenizeShortcut(children);
    if (tokens.length === 0) {
        return null;
    }

    const capSize =
        size === "sm"
            ? "h-[20px] min-w-[20px] px-1 text-[0.65rem]"
            : "h-[22px] min-w-[22px] px-1.5 text-[0.68rem]";
    const glyphSize = size === "sm" ? "h-[11px] w-[11px]" : "h-[12px] w-[12px]";

    return (
        <span className={cn("inline-flex items-center gap-1 align-middle", className)} aria-label={children}>
            <span className="sr-only">{children}</span>
            {tokens.map((token, idx) => (
                <kbd
                    key={`${token}-${idx}`}
                    aria-hidden="true"
                    className={cn(
                        "studio-keycap inline-flex select-none items-center justify-center rounded-[5px] border border-border-strong/90 bg-gradient-to-b from-surface-subtle to-surface font-mono font-medium leading-none text-ink-secondary shadow-[0_1.5px_0_var(--border-strong),inset_0_1px_0_var(--glass-highlight)]",
                        capSize,
                    )}
                >
                    {renderKeyToken(token, glyphSize)}
                </kbd>
            ))}
        </span>
    );
}
