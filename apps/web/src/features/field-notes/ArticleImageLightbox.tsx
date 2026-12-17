"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, ExternalLink, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/primitives";
import { useSwipeToDismiss } from "@mfmiller-supply-co/ui/hooks";

interface LightboxImageItem {
    src: string;
    alt: string;
    caption: string;
}

function isImageVisible(img: HTMLImageElement): boolean {
    if (typeof window === "undefined") {
        return true;
    }
    const style = window.getComputedStyle(img);
    return style.display !== "none" && style.visibility !== "hidden";
}

function extractImageCaption(img: HTMLImageElement): string {
    const figure = img.closest("figure");
    const figcaption = figure?.querySelector("figcaption");
    if (figcaption) {
        const text = (figcaption.textContent ?? "").replace(/\s+/g, " ").trim();
        if (text) {
            return text;
        }
    }
    return img.alt.trim();
}

function collectVisibleArticleImages(root: Element): {
    elements: HTMLImageElement[];
    items: LightboxImageItem[];
} {
    const allImgs = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
    const elements = allImgs.filter((img) => Boolean(img.getAttribute("src")) && isImageVisible(img));
    const items: LightboxImageItem[] = elements.map((img) => ({
        src: img.currentSrc || img.getAttribute("src") || "",
        alt: img.alt || "Article figure",
        caption: extractImageCaption(img),
    }));
    return { elements, items };
}

/**
 * Enhances `[data-article-body="true"]` prose with:
 * 1. Click/tap/keyboard Lightbox inspection on every visible article image (with 1x/2x zoom,
 *    caption bar, gallery navigation, and swipe-down dismissal on mobile).
 * 2. Subtle one-tap Copy buttons on code blocks (`<pre>`).
 */
export function ArticleImageLightbox() {
    const [images, setImages] = useState<LightboxImageItem[]>([]);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [zoomed, setZoomed] = useState(false);

    const open = activeIndex !== null && images[activeIndex] !== undefined;
    const current = activeIndex !== null ? images[activeIndex] : undefined;

    const closeLightbox = useCallback(() => {
        setActiveIndex(null);
        setZoomed(false);
    }, []);

    const swipe = useSwipeToDismiss({
        onDismiss: closeLightbox,
        enabled: open && !zoomed,
        enableDetents: false,
        mobileOnly: false,
    });

    const stepImage = useCallback(
        (delta: number) => {
            setZoomed(false);
            setActiveIndex((prev) => {
                if (prev === null || images.length <= 1) {
                    return prev;
                }
                return (prev + delta + images.length) % images.length;
            });
        },
        [images.length],
    );

    useEffect(() => {
        const root = document.querySelector<HTMLElement>('[data-article-body="true"]');
        if (!root) {
            return;
        }

        // 1. Mark all article images as interactive lightbox targets
        const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
        for (const img of imgs) {
            img.dataset.lightboxImage = "true";
            if (!img.hasAttribute("tabindex")) {
                img.tabIndex = 0;
            }
            img.setAttribute("role", "button");
            const label = img.alt?.trim() ? `Inspect image: ${img.alt.trim()}` : "Inspect article image";
            img.setAttribute("aria-label", label);
        }

        const openForImg = (targetImg: HTMLImageElement) => {
            const { elements, items } = collectVisibleArticleImages(root);
            const idx = elements.indexOf(targetImg);
            if (idx === -1 || items.length === 0) {
                return;
            }
            setImages(items);
            setActiveIndex(idx);
            setZoomed(false);
        };

        const handleClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            const img = target?.closest<HTMLImageElement>('img[data-lightbox-image="true"]');
            if (!img || !root.contains(img)) {
                return;
            }
            event.preventDefault();
            openForImg(img);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }
            const target = event.target as HTMLElement | null;
            if (!target || target.tagName !== "IMG" || target.dataset.lightboxImage !== "true") {
                return;
            }
            event.preventDefault();
            openForImg(target as HTMLImageElement);
        };

        root.addEventListener("click", handleClick);
        root.addEventListener("keydown", handleKeyDown);

        // 2. Attach unobtrusive Copy buttons to every <pre> code block
        const createdButtons: Array<{ btn: HTMLButtonElement; timer: number | null }> = [];
        const preBlocks = Array.from(root.querySelectorAll<HTMLPreElement>("pre"));

        for (const pre of preBlocks) {
            if (pre.parentElement?.classList.contains("studio-code-wrap")) {
                continue;
            }
            const wrapper = document.createElement("div");
            wrapper.className = "studio-code-wrap";
            pre.parentNode?.insertBefore(wrapper, pre);
            wrapper.appendChild(pre);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "studio-code-copy-btn";
            btn.dataset.codeCopyBtn = "true";
            btn.dataset.noPrint = "true";
            btn.setAttribute("aria-label", "Copy code block");
            btn.textContent = "Copy";

            const entry: { btn: HTMLButtonElement; timer: number | null } = { btn, timer: null };
            createdButtons.push(entry);

            btn.addEventListener("click", () => {
                const codeText = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
                if (!codeText || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
                    return;
                }
                void navigator.clipboard.writeText(codeText).then(() => {
                    btn.textContent = "Copied";
                    btn.dataset.copied = "true";
                    if (entry.timer !== null) {
                        window.clearTimeout(entry.timer);
                    }
                    entry.timer = window.setTimeout(() => {
                        btn.textContent = "Copy";
                        delete btn.dataset.copied;
                        entry.timer = null;
                    }, 1800);
                });
            });

            wrapper.appendChild(btn);
        }

        return () => {
            root.removeEventListener("click", handleClick);
            root.removeEventListener("keydown", handleKeyDown);
            for (const item of createdButtons) {
                if (item.timer !== null) {
                    window.clearTimeout(item.timer);
                }
            }
        };
    }, []);

    if (!open || !current) {
        return null;
    }

    const hasMultiple = images.length > 1;

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    closeLightbox();
                }
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay
                    ref={swipe.overlayRef}
                    data-no-print="true"
                    className="fixed inset-0 z-[80] bg-black/85"
                />
                <Dialog.Content
                    ref={swipe.sheetRef}
                    data-testid="article-image-lightbox"
                    data-no-print="true"
                    aria-describedby="article-lightbox-caption"
                    onEscapeKeyDown={(event) => {
                        event.preventDefault();
                        closeLightbox();
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "ArrowLeft" && hasMultiple) {
                            event.preventDefault();
                            stepImage(-1);
                        } else if (event.key === "ArrowRight" && hasMultiple) {
                            event.preventDefault();
                            stepImage(1);
                        } else if (event.key.toLowerCase() === "z") {
                            event.preventDefault();
                            setZoomed((prev) => !prev);
                        }
                    }}
                    className="fixed inset-0 z-[80] flex flex-col justify-between text-ink outline-none"
                >
                    {/* Top Chrome */}
                    <div
                        ref={swipe.handleRef}
                        style={{ touchAction: zoomed ? "auto" : "none" }}
                        className="flex shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-surface/95 px-4 py-3 sm:px-6"
                    >
                        <div className="min-w-0 flex items-center gap-3">
                            <Dialog.Title className="font-mono text-xs uppercase tracking-[0.12em] text-ink">
                                Figure {activeIndex + 1} / {images.length}
                            </Dialog.Title>
                            <span className="hidden font-mono text-[0.68rem] text-ink-muted sm:inline">
                                {zoomed ? "200% zoom · Scroll to pan" : "Click image to zoom"}
                            </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                            <button
                                type="button"
                                data-testid="article-lightbox-zoom-btn"
                                onClick={() => setZoomed((prev) => !prev)}
                                aria-pressed={zoomed}
                                aria-label={zoomed ? "Reset zoom to 100%" : "Zoom image to 200%"}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-3 font-mono text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink cursor-pointer"
                            >
                                {zoomed ? (
                                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span className="tabular-nums">{zoomed ? "200%" : "100%"}</span>
                            </button>

                            <a
                                href={current.src}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Open original image in new tab"
                                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                            >
                                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>

                            <button
                                type="button"
                                data-testid="article-lightbox-close-btn"
                                onClick={closeLightbox}
                                aria-label="Close image lightbox"
                                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-ink-secondary transition-colors hover:border-border-strong hover:text-ink cursor-pointer"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Center Stage */}
                    <div
                        ref={swipe.bodyRef}
                        onClick={(event) => {
                            if (event.target === event.currentTarget) {
                                closeLightbox();
                            }
                        }}
                        className={`relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8 ${
                            zoomed ? "overflow-auto" : "overflow-hidden"
                        }`}
                    >
                        {hasMultiple ? (
                            <button
                                type="button"
                                data-testid="article-lightbox-prev-btn"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    stepImage(-1);
                                }}
                                aria-label="Previous image"
                                className="fixed left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-surface/95 text-ink shadow-[var(--shadow-panel)] transition-colors hover:bg-surface-subtle cursor-pointer sm:left-5"
                            >
                                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                            </button>
                        ) : null}

                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={current.src}
                            alt={current.alt}
                            data-testid="article-lightbox-img"
                            data-zoomed={zoomed ? "true" : "false"}
                            onClick={(event) => {
                                event.stopPropagation();
                                setZoomed((prev) => !prev);
                            }}
                            className={
                                zoomed
                                    ? "m-auto w-[180%] max-w-none cursor-zoom-out rounded-[var(--radius-sm)] border border-border bg-surface shadow-[var(--shadow-panel)]"
                                    : "max-h-[72dvh] max-w-[92vw] cursor-zoom-in rounded-[var(--radius-sm)] border border-border bg-surface object-contain shadow-[var(--shadow-panel)]"
                            }
                        />

                        {hasMultiple ? (
                            <button
                                type="button"
                                data-testid="article-lightbox-next-btn"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    stepImage(1);
                                }}
                                aria-label="Next image"
                                className="fixed right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-surface/95 text-ink shadow-[var(--shadow-panel)] transition-colors hover:bg-surface-subtle cursor-pointer sm:right-5"
                            >
                                <ChevronRight className="h-5 w-5" aria-hidden="true" />
                            </button>
                        ) : null}
                    </div>

                    {/* Caption Footer */}
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-surface/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
                        <p
                            id="article-lightbox-caption"
                            className="max-w-4xl text-xs leading-relaxed text-ink-secondary sm:text-sm"
                        >
                            {current.caption || current.alt}
                        </p>
                        <div className="hidden shrink-0 items-center gap-3 font-mono text-[11px] text-ink-muted md:flex">
                            {hasMultiple ? (
                                <span className="inline-flex items-center gap-1">
                                    <Kbd>←</Kbd>
                                    <Kbd>→</Kbd>
                                    <span>Navigate</span>
                                </span>
                            ) : null}
                            <span className="inline-flex items-center gap-1">
                                <Kbd>Z</Kbd>
                                <span>Zoom</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Kbd>Esc</Kbd>
                                <span>Close</span>
                            </span>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
