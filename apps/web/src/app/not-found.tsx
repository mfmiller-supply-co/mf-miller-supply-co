import Link from "next/link";
import { Kbd } from "@/components/ui/primitives";

export default function NotFound() {
    return (
        <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
            <p className="section-kicker">404</p>
            <h1 className="mt-3 font-editorial text-4xl font-normal text-ink">Page not found.</h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                Nothing is published at this address. Return home
                <span className="hidden md:inline">
                    {" "}
                    or press{" "}
                    <Kbd size="sm" className="mx-0.5 align-middle">
                        ⌘K
                    </Kbd>{" "}
                    to search the site
                </span>
                .
            </p>
            <div className="mt-6 flex gap-6 text-sm">
                <Link href="/" className="text-ink underline underline-offset-4 hover:text-accent">
                    Home
                </Link>
                <Link href="/products" className="text-ink-muted underline underline-offset-4 hover:text-ink">
                    Products
                </Link>
            </div>
        </div>
    );
}
