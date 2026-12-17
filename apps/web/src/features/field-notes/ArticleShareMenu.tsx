"use client";

import { Check, ExternalLink, FileText, Link2, Mail, Share2 } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

const noopSubscribe = () => () => {};
const getCanNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerCanNativeShare = () => false;

const MENU_WIDTH = 240;
const VIEWPORT_MARGIN = 12;
const MENU_OFFSET = 8;
const ESTIMATED_MENU_HEIGHT = 360;

interface MenuPosition {
    left: number;
    top?: number;
    bottom?: number;
    maxHeight: number;
}

export interface ArticleShareMenuProps {
    slug: string;
    title: string;
    summary: string;
    align?: "left" | "right";
    placement?: "bottom" | "top";
    variant?: "button" | "dock";
    testIdPrefix?: string;
}

const SITE_ORIGIN = "https://mfmillersupplyco.com";

function buildShareChannels(url: string, title: string, summary: string) {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const encodedEmailBody = encodeURIComponent(`${title}\n\n${summary}\n\n${url}`);

    return [
        {
            id: "x",
            label: "Share on X",
            href: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
            external: true,
        },
        {
            id: "hacker-news",
            label: "Submit to Hacker News",
            href: `https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`,
            external: true,
        },
        {
            id: "reddit",
            label: "Share on Reddit",
            href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
            external: true,
        },
        {
            id: "linkedin",
            label: "Share on LinkedIn",
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
            external: true,
        },
        {
            id: "email",
            label: "Send via Email",
            href: `mailto:?subject=${encodedTitle}&body=${encodedEmailBody}`,
            external: false,
        },
    ] as const;
}

function computeClampedMenuPosition(
    triggerRect: DOMRect,
    align: "left" | "right",
    placement: "bottom" | "top",
): MenuPosition {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(MENU_WIDTH, vw - VIEWPORT_MARGIN * 2);

    const preferredLeft = align === "right" ? triggerRect.right - width : triggerRect.left;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(preferredLeft, vw - width - VIEWPORT_MARGIN));

    const spaceBelow = vh - triggerRect.bottom - MENU_OFFSET - VIEWPORT_MARGIN;
    const spaceAbove = triggerRect.top - MENU_OFFSET - VIEWPORT_MARGIN;
    const openUpward =
        placement === "top"
            ? spaceAbove >= 180 || spaceAbove >= spaceBelow
            : spaceBelow < ESTIMATED_MENU_HEIGHT && spaceAbove > spaceBelow;

    if (openUpward) {
        return {
            left,
            bottom: Math.max(VIEWPORT_MARGIN, vh - triggerRect.top + MENU_OFFSET),
            maxHeight: Math.max(160, Math.min(spaceAbove, 440)),
        };
    }
    return {
        left,
        top: Math.max(VIEWPORT_MARGIN, triggerRect.bottom + MENU_OFFSET),
        maxHeight: Math.max(160, Math.min(spaceBelow, 440)),
    };
}

export function ArticleShareMenu({
    slug,
    title,
    summary,
    align = "left",
    placement = "bottom",
    variant = "button",
    testIdPrefix = "article-share",
}: ArticleShareMenuProps) {
    const { executeCommand } = useStudioCommands();
    const [open, setOpen] = useState(false);
    const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
    const [copiedKind, setCopiedKind] = useState<"link" | "markdown" | null>(null);
    const [copyingMarkdown, setCopyingMarkdown] = useState(false);
    const canNativeShare = useSyncExternalStore(noopSubscribe, getCanNativeShare, getServerCanNativeShare);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    const syncPosition = useCallback(() => {
        if (!triggerRef.current || typeof window === "undefined") {
            return;
        }
        setMenuPos(computeClampedMenuPosition(triggerRef.current.getBoundingClientRect(), align, placement));
    }, [align, placement]);

    const toggleOpen = () => {
        if (open) {
            setOpen(false);
            return;
        }
        syncPosition();
        setOpen(true);
    };

    useEffect(() => {
        if (!open) {
            return;
        }
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            const inTrigger = containerRef.current?.contains(target) ?? false;
            const inMenu = menuRef.current?.contains(target) ?? false;
            if (!inTrigger && !inMenu) {
                setOpen(false);
            }
        };
        const handleViewportChange = () => {
            syncPosition();
        };
        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("resize", handleViewportChange, { passive: true });
        window.addEventListener("scroll", handleViewportChange, { passive: true });
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("resize", handleViewportChange);
            window.removeEventListener("scroll", handleViewportChange);
        };
    }, [open, syncPosition]);

    useEffect(() => {
        if (!copiedKind) {
            return;
        }
        const timer = window.setTimeout(() => setCopiedKind(null), 1800);
        return () => window.clearTimeout(timer);
    }, [copiedKind]);

    const origin = typeof window !== "undefined" ? window.location.origin : SITE_ORIGIN;
    const canonicalUrl = `${origin}/field-notes/${slug}`;
    const markdownHref = `/md/field-notes/${slug}.md`;
    const channels = buildShareChannels(canonicalUrl, title, summary);

    const handleCopyLink = async () => {
        const res = await executeCommand("article.copy-link");
        if (res.ok) {
            setCopiedKind("link");
            setOpen(false);
        }
    };

    const handleCopyMarkdown = async () => {
        if (copyingMarkdown) {
            return;
        }
        setCopyingMarkdown(true);
        try {
            const res = await executeCommand("article.copy-markdown");
            if (res.ok) {
                setCopiedKind("markdown");
                setOpen(false);
            }
        } finally {
            setCopyingMarkdown(false);
        }
    };

    const handleNativeShare = async () => {
        if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
            return;
        }
        try {
            await navigator.share({ title, text: summary, url: canonicalUrl });
            setOpen(false);
        } catch {
            // User cancelled native share sheet; keep menu state calm without error noise.
        }
    };

    const itemClass =
        "flex w-full min-h-[38px] items-center justify-between gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-2 text-left text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]";

    const menuNode =
        open && menuPos && typeof document !== "undefined"
            ? createPortal(
                  <div
                      ref={menuRef}
                      id={menuId}
                      role="menu"
                      aria-label="Share options"
                      data-testid={`${testIdPrefix}-menu`}
                      data-no-print="true"
                      style={{
                          left: `${menuPos.left}px`,
                          top: menuPos.top !== undefined ? `${menuPos.top}px` : undefined,
                          bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : undefined,
                          maxHeight: `${menuPos.maxHeight}px`,
                      }}
                      onKeyDown={(event) => {
                          if (event.key === "Escape") {
                              event.stopPropagation();
                              setOpen(false);
                              triggerRef.current?.focus();
                          }
                      }}
                      className="fixed z-[60] w-60 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-[var(--radius-md)] border border-border-strong bg-surface p-1.5 shadow-[var(--shadow-panel)]"
                  >
                      <div className="space-y-0.5">
                          <button
                              type="button"
                              role="menuitem"
                              className={itemClass}
                              data-testid={`${testIdPrefix}-copy-link`}
                              onClick={() => {
                                  void handleCopyLink();
                              }}
                          >
                              <span className="inline-flex items-center gap-2">
                                  <Link2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                  <span>Copy Link</span>
                              </span>
                              {copiedKind === "link" ? (
                                  <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                              ) : null}
                          </button>

                          <button
                              type="button"
                              role="menuitem"
                              className={itemClass}
                              disabled={copyingMarkdown}
                              data-testid={`${testIdPrefix}-copy-markdown`}
                              onClick={() => {
                                  void handleCopyMarkdown();
                              }}
                          >
                              <span className="inline-flex items-center gap-2">
                                  <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                  <span>{copyingMarkdown ? "Copying Markdown…" : "Copy as Markdown"}</span>
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                  .md
                              </span>
                          </button>

                          <a
                              role="menuitem"
                              href={markdownHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={itemClass}
                              data-testid={`${testIdPrefix}-view-markdown`}
                              onClick={() => setOpen(false)}
                          >
                              <span className="inline-flex items-center gap-2">
                                  <ExternalLink className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                  <span>View Raw Markdown</span>
                              </span>
                          </a>

                          {canNativeShare ? (
                              <button
                                  type="button"
                                  role="menuitem"
                                  className={itemClass}
                                  data-testid={`${testIdPrefix}-native`}
                                  onClick={() => {
                                      void handleNativeShare();
                                  }}
                              >
                                  <span className="inline-flex items-center gap-2">
                                      <Share2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                      <span>System Share…</span>
                                  </span>
                              </button>
                          ) : null}
                      </div>

                      <div className="my-1.5 border-t border-border" role="separator" />

                      <div className="px-2.5 pb-1 pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                          Share via
                      </div>

                      <div className="space-y-0.5">
                          {channels.map((channel) => (
                              <a
                                  key={channel.id}
                                  role="menuitem"
                                  href={channel.href}
                                  target={channel.external ? "_blank" : undefined}
                                  rel={channel.external ? "noopener noreferrer" : undefined}
                                  className={itemClass}
                                  data-testid={`${testIdPrefix}-channel-${channel.id}`}
                                  onClick={() => setOpen(false)}
                              >
                                  <span className="inline-flex items-center gap-2">
                                      {channel.id === "email" ? (
                                          <Mail className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                                      ) : (
                                          <ExternalLink
                                              className="h-3.5 w-3.5 text-ink-muted"
                                              aria-hidden="true"
                                          />
                                      )}
                                      <span>{channel.label}</span>
                                  </span>
                              </a>
                          ))}
                      </div>
                  </div>,
                  document.body,
              )
            : null;

    return (
        <div
            ref={containerRef}
            className="relative inline-flex"
            onKeyDown={(event) => {
                if (event.key === "Escape" && open) {
                    event.stopPropagation();
                    setOpen(false);
                    triggerRef.current?.focus();
                }
            }}
        >
            {variant === "dock" ? (
                <button
                    ref={triggerRef}
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="menu"
                    aria-controls={open ? menuId : undefined}
                    aria-label={`Share ${title}`}
                    data-testid={`${testIdPrefix}-trigger`}
                    onClick={toggleOpen}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-r-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:px-3.5"
                >
                    {copiedKind ? (
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    ) : (
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                        {copiedKind === "markdown" ? "Copied MD" : copiedKind === "link" ? "Copied" : "Share"}
                    </span>
                </button>
            ) : (
                <Button
                    ref={triggerRef}
                    type="button"
                    variant="secondary"
                    size="sm"
                    aria-expanded={open}
                    aria-haspopup="menu"
                    aria-controls={open ? menuId : undefined}
                    data-testid={`${testIdPrefix}-trigger`}
                    onClick={toggleOpen}
                >
                    {copiedKind ? (
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    ) : (
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedKind === "markdown"
                        ? "Copied Markdown"
                        : copiedKind === "link"
                          ? "Copied Link"
                          : "Share"}
                </Button>
            )}

            {menuNode}
        </div>
    );
}
