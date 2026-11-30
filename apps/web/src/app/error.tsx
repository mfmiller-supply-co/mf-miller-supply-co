"use client";

import Link from "next/link";
import { Button } from "@/components/ui/primitives";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
            <p className="section-kicker">Application Error</p>
            <h1 className="mt-2 font-editorial text-3xl font-medium text-ink">
                Something interrupted this view.
            </h1>
            <p className="mt-3 text-sm text-ink-secondary">
                {error.message || "An unexpected client error occurred."}
            </p>
            <div className="mt-6 flex gap-3">
                <Button type="button" variant="primary" onClick={() => reset()}>
                    Try again
                </Button>
                <Button asChild variant="secondary">
                    <Link href="/">Return home</Link>
                </Button>
            </div>
        </div>
    );
}
