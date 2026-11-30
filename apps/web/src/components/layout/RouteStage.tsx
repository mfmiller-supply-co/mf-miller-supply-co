"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Applies a subtle upward fade transition on client-side route navigations while keeping
 * initial SSR first paint completely instantaneous (no opacity-0 delay on load).
 */
export function RouteStage({ children }: { children: ReactNode }) {
    const pathname = usePathname() || "/";
    const initialPathRef = useRef(pathname);
    const [hasNavigated, setHasNavigated] = useState(false);

    useEffect(() => {
        if (pathname !== initialPathRef.current) {
            setHasNavigated(true);
        }
    }, [pathname]);

    return (
        <div key={pathname} className={hasNavigated ? "studio-route-enter" : undefined}>
            {children}
        </div>
    );
}
