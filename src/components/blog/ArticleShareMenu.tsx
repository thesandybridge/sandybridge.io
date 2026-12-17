"use client";

import { useSwipeToDismiss } from "@mfmiller-supply-co/ui/hooks";
import { Button, CloseIcon } from "@mfmiller-supply-co/ui/primitives";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ExternalLink, FileText, Link2, Mail, Share2 } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SITE_URL } from "@/lib/site";

const noopSubscribe = () => () => {};
const getCanNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerCanNativeShare = () => false;

const MOBILE_BREAKPOINT_PX = 768;
const MENU_WIDTH = 256;
const VIEWPORT_MARGIN = 12;
const MENU_OFFSET = 8;
const ESTIMATED_MENU_HEIGHT = 380;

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

function isMobileViewport(): boolean {
    if (typeof window === "undefined") {
        return false;
    }
    const width = window.visualViewport?.width ?? window.innerWidth;
    return width < MOBILE_BREAKPOINT_PX;
}

function buildShareChannels(url: string, title: string, summary: string) {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const encodedEmailBody = encodeURIComponent(
        summary ? `${title}\n\n${summary}\n\n${url}` : `${title}\n\n${url}`,
    );

    return [
        {
            id: "x",
            label: "Share on X",
            shortLabel: "X",
            href: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
            external: true,
        },
        {
            id: "hacker-news",
            label: "Submit to Hacker News",
            shortLabel: "Hacker News",
            href: `https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`,
            external: true,
        },
        {
            id: "reddit",
            label: "Share on Reddit",
            shortLabel: "Reddit",
            href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
            external: true,
        },
        {
            id: "linkedin",
            label: "Share on LinkedIn",
            shortLabel: "LinkedIn",
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
            external: true,
        },
        {
            id: "email",
            label: "Send via Email",
            shortLabel: "Email",
            href: `mailto:?subject=${encodedTitle}&body=${encodedEmailBody}`,
            external: false,
        },
    ] as const;
}

function computeClampedMenuPosition(
    triggerRect: DOMRect,
    align: "left" | "right",
    placement: "bottom" | "top",
    measuredWidth = MENU_WIDTH,
    measuredHeight = ESTIMATED_MENU_HEIGHT,
): MenuPosition {
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const width = Math.min(Math.max(measuredWidth, MENU_WIDTH), vw - VIEWPORT_MARGIN * 2);

    const preferredLeft = align === "right" ? triggerRect.right - width : triggerRect.left;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(preferredLeft, vw - width - VIEWPORT_MARGIN));

    const spaceBelow = Math.max(0, vh - triggerRect.bottom - MENU_OFFSET - VIEWPORT_MARGIN);
    const spaceAbove = Math.max(0, triggerRect.top - MENU_OFFSET - VIEWPORT_MARGIN);
    const openUpward =
        placement === "top"
            ? spaceAbove >= Math.min(measuredHeight, 220) || spaceAbove >= spaceBelow
            : spaceBelow < measuredHeight && spaceAbove > spaceBelow;

    if (openUpward) {
        return {
            left,
            bottom: Math.max(VIEWPORT_MARGIN, vh - triggerRect.top + MENU_OFFSET),
            maxHeight: Math.max(160, Math.min(spaceAbove, 460)),
        };
    }
    return {
        left,
        top: Math.max(VIEWPORT_MARGIN, triggerRect.bottom + MENU_OFFSET),
        maxHeight: Math.max(160, Math.min(spaceBelow, 460)),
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
    const [open, setOpen] = useState(false);
    const [mobileSheet, setMobileSheet] = useState(false);
    const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
    const [copiedKind, setCopiedKind] = useState<"link" | "markdown" | null>(null);
    const [copyingMarkdown, setCopyingMarkdown] = useState(false);
    const canNativeShare = useSyncExternalStore(noopSubscribe, getCanNativeShare, getServerCanNativeShare);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    const closeMenu = useCallback(() => {
        setOpen(false);
    }, []);

    const swipe = useSwipeToDismiss({
        onDismiss: closeMenu,
        enabled: open && mobileSheet,
        enableDetents: false,
        mobileOnly: false,
    });

    const syncPosition = useCallback(() => {
        if (typeof window === "undefined") {
            return;
        }
        const mobile = isMobileViewport();
        setMobileSheet(mobile);
        if (mobile || !triggerRef.current) {
            return;
        }
        const menuRect = menuRef.current?.getBoundingClientRect();
        setMenuPos(
            computeClampedMenuPosition(
                triggerRef.current.getBoundingClientRect(),
                align,
                placement,
                menuRect?.width || MENU_WIDTH,
                menuRect?.height || ESTIMATED_MENU_HEIGHT,
            ),
        );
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
        if (!open || mobileSheet) {
            return;
        }
        const rafId = window.requestAnimationFrame(() => {
            syncPosition();
        });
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
            window.cancelAnimationFrame(rafId);
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("resize", handleViewportChange);
            window.removeEventListener("scroll", handleViewportChange);
        };
    }, [open, mobileSheet, syncPosition]);

    useEffect(() => {
        if (!open || !mobileSheet) {
            return;
        }
        const html = document.documentElement;
        const prevHtmlOverscroll = html.style.overscrollBehaviorY;
        const prevBodyOverscroll = document.body.style.overscrollBehaviorY;
        html.style.overscrollBehaviorY = "none";
        document.body.style.overscrollBehaviorY = "none";

        const handleResize = () => {
            if (!isMobileViewport()) {
                syncPosition();
            }
        };
        window.addEventListener("resize", handleResize, { passive: true });
        return () => {
            html.style.overscrollBehaviorY = prevHtmlOverscroll;
            document.body.style.overscrollBehaviorY = prevBodyOverscroll;
            window.removeEventListener("resize", handleResize);
        };
    }, [open, mobileSheet, syncPosition]);

    useEffect(() => {
        if (!copiedKind) {
            return;
        }
        const timer = window.setTimeout(() => setCopiedKind(null), 1800);
        return () => window.clearTimeout(timer);
    }, [copiedKind]);

    const origin = typeof window !== "undefined" ? window.location.origin : SITE_URL;
    const encodedSlug = encodeURIComponent(slug);
    const canonicalUrl = `${origin}/blog/${encodedSlug}`;
    const markdownHref = `/md/blog/${encodedSlug}.md`;
    const channels = buildShareChannels(canonicalUrl, title, summary);

    const handleCopyLink = async () => {
        if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
            return;
        }
        try {
            await navigator.clipboard.writeText(canonicalUrl);
            setCopiedKind("link");
            setOpen(false);
        } catch {
            // Clipboard permission denied; leave menu calmly.
        }
    };

    const handleCopyMarkdown = async () => {
        if (copyingMarkdown || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
            return;
        }
        setCopyingMarkdown(true);
        try {
            const res = await fetch(markdownHref, { headers: { Accept: "text/markdown, text/plain" } });
            if (!res.ok) {
                return;
            }
            const markdown = await res.text();
            await navigator.clipboard.writeText(markdown);
            setCopiedKind("markdown");
            setOpen(false);
        } catch {
            // Network or clipboard failure; keep calm without alert noise.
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

    const desktopItemClass =
        "flex w-full min-h-[38px] items-center justify-between gap-2.5 rounded-[var(--radius-xs)] px-2.5 py-2 text-left text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer";

    const sheetActionClass =
        "flex w-full min-h-[48px] items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/60 px-4 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer";

    const desktopMenuNode =
        open && !mobileSheet && menuPos && typeof document !== "undefined"
            ? createPortal(
                  <div
                      ref={menuRef}
                      id={menuId}
                      role="menu"
                      aria-label="Share options"
                      data-testid={`${testIdPrefix}-menu`}
                      data-layout="popover"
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
                      className="fixed z-[60] w-64 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-[var(--radius-md)] border border-border-strong bg-surface p-1.5 shadow-[var(--shadow-panel)]"
                  >
                      <div className="space-y-0.5">
                          <button
                              type="button"
                              role="menuitem"
                              className={desktopItemClass}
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
                              className={desktopItemClass}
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
                              className={desktopItemClass}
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
                                  className={desktopItemClass}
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
                                  className={desktopItemClass}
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

    const mobileSheetNode = mobileSheet ? (
        <Dialog.Root
            open={open}
            onOpenChange={(next) => {
                if (next) {
                    setOpen(true);
                } else {
                    swipe.dismissAnimated();
                }
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay
                    ref={swipe.overlayRef}
                    data-no-print="true"
                    className="fixed inset-0 z-[70] bg-black/60"
                />
                <Dialog.Content
                    ref={swipe.sheetRef}
                    id={menuId}
                    data-testid={`${testIdPrefix}-menu`}
                    data-layout="sheet"
                    data-no-print="true"
                    onOpenAutoFocus={(event) => {
                        if (
                            typeof window !== "undefined" &&
                            typeof window.matchMedia === "function" &&
                            window.matchMedia("(pointer: coarse)").matches
                        ) {
                            event.preventDefault();
                        }
                    }}
                    onEscapeKeyDown={(event) => {
                        event.preventDefault();
                        setOpen(false);
                        triggerRef.current?.focus();
                    }}
                    className="glass-sheet fixed inset-x-0 bottom-0 z-[70] flex max-h-[85dvh] w-full flex-col rounded-t-[24px] border-t border-[var(--glass-border)] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink"
                >
                    <div
                        ref={swipe.handleRef}
                        style={{ touchAction: "none" }}
                        className="shrink-0 cursor-grab select-none active:cursor-grabbing"
                    >
                        <div className="flex justify-center pt-3 pb-1.5" aria-hidden="true">
                            <span className="h-1.5 w-11 rounded-full bg-border-strong" />
                        </div>

                        <div className="flex items-center justify-between gap-3 border-b border-border px-5 pb-3 pt-1">
                            <div className="min-w-0">
                                <Dialog.Title className="font-editorial text-lg font-medium text-ink">
                                    Share Post
                                </Dialog.Title>
                                <Dialog.Description className="truncate text-xs text-ink-muted">
                                    {title}
                                </Dialog.Description>
                            </div>
                            <button
                                type="button"
                                onClick={swipe.dismissAnimated}
                                aria-label="Close share sheet"
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={swipe.bodyRef}
                        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pt-4 pb-2"
                    >
                        <div className="space-y-2">
                            {canNativeShare ? (
                                <button
                                    type="button"
                                    className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-accent-border bg-accent-soft px-4 py-2.5 text-left text-sm font-medium text-accent transition-colors active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer"
                                    data-testid={`${testIdPrefix}-native`}
                                    onClick={() => {
                                        void handleNativeShare();
                                    }}
                                >
                                    <span className="inline-flex items-center gap-3">
                                        <Share2 className="h-4 w-4" aria-hidden="true" />
                                        <span>System Share…</span>
                                    </span>
                                    <span className="font-mono text-[10px] uppercase tracking-wider">
                                        Native
                                    </span>
                                </button>
                            ) : null}

                            <button
                                type="button"
                                className={sheetActionClass}
                                data-testid={`${testIdPrefix}-copy-link`}
                                onClick={() => {
                                    void handleCopyLink();
                                }}
                            >
                                <span className="inline-flex items-center gap-3">
                                    <Link2 className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                                    <span>Copy Link</span>
                                </span>
                                {copiedKind === "link" ? (
                                    <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                                ) : null}
                            </button>

                            <button
                                type="button"
                                className={sheetActionClass}
                                disabled={copyingMarkdown}
                                data-testid={`${testIdPrefix}-copy-markdown`}
                                onClick={() => {
                                    void handleCopyMarkdown();
                                }}
                            >
                                <span className="inline-flex items-center gap-3">
                                    <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
                                    <span>{copyingMarkdown ? "Copying Markdown…" : "Copy as Markdown"}</span>
                                </span>
                                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                                    .md
                                </span>
                            </button>

                            <a
                                href={markdownHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={sheetActionClass}
                                data-testid={`${testIdPrefix}-view-markdown`}
                                onClick={() => setOpen(false)}
                            >
                                <span className="inline-flex items-center gap-3">
                                    <ExternalLink className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                                    <span>View Raw Markdown</span>
                                </span>
                            </a>
                        </div>

                        <div className="space-y-2 border-t border-border pt-3">
                            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                                Share via
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {channels.map((channel) => (
                                    <a
                                        key={channel.id}
                                        href={channel.href}
                                        target={channel.external ? "_blank" : undefined}
                                        rel={channel.external ? "noopener noreferrer" : undefined}
                                        aria-label={channel.label}
                                        className="flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                                        data-testid={`${testIdPrefix}-channel-${channel.id}`}
                                        onClick={() => setOpen(false)}
                                    >
                                        <span className="truncate">{channel.shortLabel}</span>
                                        {channel.id === "email" ? (
                                            <Mail
                                                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <ExternalLink
                                                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    ) : null;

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
                    aria-haspopup={mobileSheet ? "dialog" : "menu"}
                    aria-controls={open ? menuId : undefined}
                    aria-label={`Share ${title}`}
                    data-testid={`${testIdPrefix}-trigger`}
                    onClick={toggleOpen}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-r-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:px-3.5 cursor-pointer"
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
                    aria-haspopup={mobileSheet ? "dialog" : "menu"}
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

            {desktopMenuNode}
            {mobileSheetNode}
        </div>
    );
}
