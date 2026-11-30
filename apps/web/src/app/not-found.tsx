import Link from "next/link";
import { Button } from "@/components/ui/primitives";

export default function NotFound() {
    return (
        <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
            <p className="section-kicker">404 · Not Found</p>
            <h1 className="mt-2 font-editorial text-4xl font-medium text-ink">
                This record does not exist in the catalog.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                The page you requested may have moved, or the address may contain a typo. You can return to
                the studio homepage, browse products, or press <kbd className="font-mono">⌘K</kbd> to search
                published pages.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="primary">
                    <Link href="/">Return home</Link>
                </Button>
                <Button asChild variant="secondary">
                    <Link href="/products">Browse products</Link>
                </Button>
            </div>
        </div>
    );
}
