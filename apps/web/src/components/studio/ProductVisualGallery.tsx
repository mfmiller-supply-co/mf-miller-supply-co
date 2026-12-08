"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import {
    type KeyboardEvent as ReactKeyboardEvent,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";
import { Kbd } from "@/components/ui/primitives";

type VerifiedSlot = ProductFrontmatter["assetSlots"][number] & {
    path: string;
};

export function ProductVisualGallery({
    slots,
    productName,
}: {
    slots: ProductFrontmatter["assetSlots"];
    productName: string;
}) {
    const verifiedSlots = useMemo<VerifiedSlot[]>(
        () =>
            slots.filter(
                (slot): slot is VerifiedSlot =>
                    slot.status === "implemented-diagram" &&
                    typeof slot.path === "string" &&
                    slot.path.length > 0,
            ),
        [slots],
    );

    const groups = useMemo(() => {
        const ordered: string[] = [];
        for (const slot of verifiedSlots) {
            const g = slot.group ?? "Captures";
            if (!ordered.includes(g)) {
                ordered.push(g);
            }
        }
        return ordered;
    }, [verifiedSlots]);

    const [activeGroup, setActiveGroup] = useState<string>(() => groups[0] ?? "All");
    const [lightboxId, setLightboxId] = useState<string | null>(null);
    const dialogRef = useRef<HTMLDivElement | null>(null);

    const visibleSlots = useMemo(() => {
        if (activeGroup === "All") {
            return verifiedSlots;
        }
        return verifiedSlots.filter((slot) => (slot.group ?? "Captures") === activeGroup);
    }, [verifiedSlots, activeGroup]);

    const landscapeSlots = useMemo(
        () => visibleSlots.filter((slot) => (slot.width ?? 1600) >= (slot.height ?? 1000)),
        [visibleSlots],
    );

    const portraitSlots = useMemo(
        () => visibleSlots.filter((slot) => (slot.height ?? 1000) > (slot.width ?? 1600)),
        [visibleSlots],
    );

    const lightboxIndex = useMemo(
        () => (lightboxId ? visibleSlots.findIndex((slot) => slot.id === lightboxId) : -1),
        [lightboxId, visibleSlots],
    );
    const activeLightbox = lightboxIndex >= 0 ? visibleSlots[lightboxIndex] : null;

    const closeLightbox = useCallback(() => setLightboxId(null), []);

    const stepLightbox = useCallback(
        (delta: number) => {
            if (visibleSlots.length === 0 || lightboxIndex < 0) {
                return;
            }
            const nextIdx = (lightboxIndex + delta + visibleSlots.length) % visibleSlots.length;
            const nextSlot = visibleSlots[nextIdx];
            if (nextSlot) {
                setLightboxId(nextSlot.id);
            }
        },
        [visibleSlots, lightboxIndex],
    );

    useEffect(() => {
        if (!activeLightbox) {
            return;
        }
        dialogRef.current?.focus();
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        return () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, [activeLightbox]);

    const handleDialogKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLDivElement>) => {
            if (event.key === "Escape") {
                event.preventDefault();
                closeLightbox();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                stepLightbox(-1);
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                stepLightbox(1);
            }
        },
        [closeLightbox, stepLightbox],
    );

    if (verifiedSlots.length < 2) {
        return null;
    }

    const filterTabs = [...groups, "All"];

    return (
        <section
            aria-labelledby="product-visual-gallery-heading"
            data-testid="product-visual-gallery"
            className="border-b border-border py-12"
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1.5">
                    <h2 id="product-visual-gallery-heading" className="section-kicker">
                        Verified Visual Archive · Alder Ridge House Demo
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                        Zero-PII captures from the reproducible Alder Ridge House sandbox across the{" "}
                        {productName} web control plane, mobile PWA, native macOS Metal PBR studio, Swift 6
                        iOS capture companion, and open-hardware PoE weather station.
                    </p>
                </div>

                {groups.length > 1 ? (
                    <div
                        role="tablist"
                        aria-label="Filter verified screenshots by surface"
                        className="flex flex-wrap gap-1.5"
                    >
                        {filterTabs.map((tab) => {
                            const count =
                                tab === "All"
                                    ? verifiedSlots.length
                                    : verifiedSlots.filter((s) => (s.group ?? "Captures") === tab).length;
                            const selected = activeGroup === tab;
                            return (
                                <button
                                    key={tab}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => {
                                        setActiveGroup(tab);
                                        setLightboxId(null);
                                    }}
                                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer sm:min-h-0 ${
                                        selected
                                            ? "border-accent-border bg-accent-soft text-accent"
                                            : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
                                    }`}
                                >
                                    <span>{tab}</span>
                                    <span className="opacity-70">{count}</span>
                                </button>
                            );
                        })}
                    </div>
                ) : null}
            </div>

            {landscapeSlots.length > 0 ? (
                <div className="mt-7 grid gap-6 md:grid-cols-2">
                    {landscapeSlots.map((slot, idx) => {
                        const isLeadSpan = landscapeSlots.length % 2 === 1 && idx === 0;
                        return (
                            <figure
                                key={slot.id}
                                className={`group flex flex-col overflow-hidden rounded-xl border border-border bg-surface ${
                                    isLeadSpan ? "md:col-span-2" : ""
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => setLightboxId(slot.id)}
                                    aria-label={`Inspect full-size screenshot: ${slot.caption}`}
                                    className="relative block w-full overflow-hidden bg-surface-subtle text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                                >
                                    <img
                                        src={slot.path}
                                        alt={slot.alt ?? slot.caption}
                                        width={slot.width ?? 1600}
                                        height={slot.height ?? 1000}
                                        loading={idx < 2 ? "eager" : "lazy"}
                                        decoding="async"
                                        className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface/90 text-ink opacity-0 transition-opacity group-hover:opacity-100"
                                    >
                                        <Maximize2 className="h-3.5 w-3.5" />
                                    </span>
                                </button>
                                <figcaption className="flex flex-1 flex-col justify-between gap-2 border-t border-border px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                                    <span>{slot.caption}</span>
                                    {slot.group ? (
                                        <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                                            {slot.group}
                                        </span>
                                    ) : null}
                                </figcaption>
                            </figure>
                        );
                    })}
                </div>
            ) : null}

            {portraitSlots.length > 0 ? (
                <div className="mt-8 border-t border-border pt-7">
                    <div className="mb-4 flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            Mobile Captures · iPhone &amp; Installable PWA
                        </span>
                        <span className="font-mono text-[0.68rem] text-ink-muted">
                            {portraitSlots.length} verified vertical screens
                        </span>
                    </div>
                    <div
                        className={`grid gap-6 ${
                            portraitSlots.length === 2
                                ? "sm:grid-cols-2 lg:mx-auto lg:max-w-3xl"
                                : "sm:grid-cols-2 lg:grid-cols-3"
                        }`}
                    >
                        {portraitSlots.map((slot) => (
                            <figure
                                key={slot.id}
                                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
                            >
                                <button
                                    type="button"
                                    onClick={() => setLightboxId(slot.id)}
                                    aria-label={`Inspect full-size mobile screenshot: ${slot.caption}`}
                                    className="relative flex w-full justify-center bg-surface-subtle p-4 pb-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                                >
                                    <span className="block w-full max-w-[240px] overflow-hidden rounded-[22px] border border-border-strong bg-bg shadow-[var(--shadow-device)]">
                                        <img
                                            src={slot.path}
                                            alt={slot.alt ?? slot.caption}
                                            width={slot.width ?? 540}
                                            height={slot.height ?? 1170}
                                            loading="lazy"
                                            decoding="async"
                                            className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
                                        />
                                    </span>
                                </button>
                                <figcaption className="flex flex-1 flex-col justify-between gap-2 border-t border-border px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                                    <span>{slot.caption}</span>
                                    {slot.group ? (
                                        <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                                            {slot.group}
                                        </span>
                                    ) : null}
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            ) : null}

            {activeLightbox && typeof document !== "undefined"
                ? createPortal(
                      <div
                          ref={dialogRef}
                          tabIndex={-1}
                          role="dialog"
                          aria-modal="true"
                          aria-label={activeLightbox.alt ?? activeLightbox.caption}
                          onClick={closeLightbox}
                          onKeyDown={handleDialogKeyDown}
                          className="fixed inset-0 z-[100] flex flex-col bg-black/95 outline-none"
                      >
                          <div
                              onClick={(event) => event.stopPropagation()}
                              className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-3 sm:px-6"
                          >
                              <span className="font-mono text-xs text-ink-muted">
                                  {activeLightbox.group ? `${activeLightbox.group} · ` : ""}
                                  {lightboxIndex + 1} / {visibleSlots.length}
                              </span>
                              <div className="flex items-center gap-1.5">
                                  {visibleSlots.length > 1 ? (
                                      <>
                                          <button
                                              type="button"
                                              onClick={() => stepLightbox(-1)}
                                              aria-label="Previous screenshot"
                                              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-ink hover:border-border-strong cursor-pointer sm:h-9 sm:w-9"
                                          >
                                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                                          </button>
                                          <button
                                              type="button"
                                              onClick={() => stepLightbox(1)}
                                              aria-label="Next screenshot"
                                              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-ink hover:border-border-strong cursor-pointer sm:h-9 sm:w-9"
                                          >
                                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                          </button>
                                      </>
                                  ) : null}
                                  <button
                                      type="button"
                                      onClick={closeLightbox}
                                      aria-label="Close screenshot viewer"
                                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-ink hover:border-border-strong cursor-pointer sm:h-9 sm:w-9"
                                  >
                                      <X className="h-4 w-4" aria-hidden="true" />
                                  </button>
                              </div>
                          </div>

                          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-6">
                              <img
                                  src={activeLightbox.path}
                                  alt={activeLightbox.alt ?? activeLightbox.caption}
                                  width={activeLightbox.width ?? 1600}
                                  height={activeLightbox.height ?? 1000}
                                  onClick={(event) => event.stopPropagation()}
                                  className="block h-auto max-h-full w-auto max-w-full rounded-lg border border-border object-contain shadow-2xl"
                              />
                          </div>

                          <div
                              onClick={(event) => event.stopPropagation()}
                              className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 text-xs leading-relaxed text-ink-secondary sm:px-6"
                          >
                              <span className="max-w-4xl">{activeLightbox.caption}</span>
                              <span className="hidden items-center gap-3 font-mono text-[0.68rem] text-ink-muted md:inline-flex">
                                  <span className="inline-flex items-center gap-1">
                                      <Kbd size="sm">←</Kbd>
                                      <Kbd size="sm">→</Kbd>
                                      <span>step</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                      <Kbd size="sm">Esc</Kbd>
                                      <span>close</span>
                                  </span>
                              </span>
                          </div>
                      </div>,
                      document.body,
                  )
                : null}
        </section>
    );
}
