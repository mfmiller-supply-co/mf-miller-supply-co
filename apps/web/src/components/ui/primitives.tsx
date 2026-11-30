import { Slot } from "@radix-ui/react-slot";
import { cn } from "@studio/ui";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
    {
        variants: {
            variant: {
                primary: "bg-accent text-accent-ink hover:opacity-92 border border-accent",
                secondary: "bg-surface text-ink border border-border-strong hover:bg-surface-subtle",
                ghost: "text-ink-secondary hover:text-ink hover:bg-surface-subtle",
                subtle: "bg-surface-subtle text-ink border border-border hover:border-border-strong",
            },
            size: {
                sm: "min-h-[44px] px-3.5 text-sm sm:min-h-0 sm:h-8 sm:px-2.5 sm:text-xs",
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
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

const badgeVariants = cva(
    "inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] border px-2.5 py-1 font-mono text-xs tracking-wide uppercase sm:px-2 sm:py-0.5 sm:text-[0.7rem]",
    {
        variants: {
            tone: {
                neutral: "border-border bg-surface-subtle text-ink-secondary",
                accent: "border-accent/35 bg-accent-soft text-accent",
                copper: "border-copper-border/45 bg-copper-soft text-copper",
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

export function Kbd({ className, children }: { className?: string; children: string }) {
    return (
        <kbd
            className={cn(
                "inline-flex items-center rounded-[var(--radius-xs)] border border-border-strong bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.68rem] font-medium text-ink-secondary",
                className,
            )}
        >
            {children}
        </kbd>
    );
}
