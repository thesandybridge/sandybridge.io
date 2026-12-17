"use client";

import { useSwipeToDismiss } from "@mfmiller-supply-co/ui/hooks";
import { CloseIcon } from "@mfmiller-supply-co/ui/primitives";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUp, Bookmark, BookmarkCheck, List, Monitor, Moon, Printer, Sun, Type } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArticleShareMenu } from "@/components/blog/ArticleShareMenu";
import {
    type FontScalePreference,
    type ReadingWidthPreference,
    type ThemePreference,
    usePreferences,
} from "@/components/layout/PreferencesProvider";
import { measureArticleScrollProgress } from "@/lib/article-scroll-progress";
import type { TocHeading } from "@/lib/markdown";

export interface ReadingProgressProps {
    slug: string;
    title: string;
    summary: string;
    readingTimeMinutes: number;
    headings?: TocHeading[];
}

type DockPanel = "toc" | "display" | null;

const MOBILE_BREAKPOINT_PX = 768;
const DESKTOP_POPOVER_WIDTH_PX = 288;
const RING_RADIUS = 9;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const noopSubscribe = () => () => {};
const getIsClient = () => true;
const getServerIsClient = () => false;

const FONT_SCALES: ReadonlyArray<{ id: FontScalePreference; label: string }> = [
    { id: "default", label: "Default" },
    { id: "comfortable", label: "Medium" },
    { id: "large", label: "Large" },
];

const WIDTH_OPTIONS: ReadonlyArray<{ id: ReadingWidthPreference; label: string }> = [
    { id: "standard", label: "Standard" },
    { id: "wide", label: "Wide" },
];

const THEME_OPTIONS: ReadonlyArray<{ id: ThemePreference; label: string; icon: typeof Sun }> = [
    { id: "system", label: "System", icon: Monitor },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "light", label: "Light", icon: Sun },
];

function isMobileViewport(): boolean {
    if (typeof window === "undefined") {
        return false;
    }
    return (window.visualViewport?.width ?? window.innerWidth) < MOBILE_BREAKPOINT_PX;
}

function formatRemainingShort(readingTimeMinutes: number, percent: number): string {
    if (percent >= 98) {
        return "Done";
    }
    const remaining = Math.max(1, Math.ceil((readingTimeMinutes * (100 - percent)) / 100));
    return `${remaining}m left`;
}

/**
 * Full-width 3px top reading progress bar + portaled floating article controls dock:
 * - Centered on desktop bottom (`md:left-1/2 md:-translate-x-1/2`), thumb-anchored on mobile
 * - Progress ring & Jump-to-Top (`% · Xm left`)
 * - Contents jumper (swipeable sheet on mobile, centered popover on desktop)
 * - One-tap Save Locally bookmark toggle
 * - Reader Comfort (`Aa`: text size, reading width, appearance, print/PDF)
 * - Responsive Share menu
 */
export function ReadingProgress({
    slug,
    title,
    summary,
    readingTimeMinutes,
    headings = [],
}: ReadingProgressProps) {
    const {
        bookmarkedSlugs,
        toggleBookmark,
        theme,
        setTheme,
        fontScale,
        setFontScale,
        readingWidth,
        setReadingWidth,
    } = usePreferences();
    const isBookmarked = bookmarkedSlugs.includes(slug);

    const [percent, setPercent] = useState(0);
    const [visible, setVisible] = useState(false);
    const [activeHeadingId, setActiveHeadingId] = useState<string | null>(headings[0]?.id ?? null);
    const [openPanel, setOpenPanel] = useState<DockPanel>(null);
    const [mobileSheet, setMobileSheet] = useState(false);
    const [desktopPopoverLeft, setDesktopPopoverLeft] = useState(12);
    const [desktopPopoverBottom, setDesktopPopoverBottom] = useState(72);
    const isClient = useSyncExternalStore(noopSubscribe, getIsClient, getServerIsClient);

    const dockRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const closePanel = useCallback(() => {
        setOpenPanel(null);
    }, []);

    const swipe = useSwipeToDismiss({
        onDismiss: closePanel,
        enabled: openPanel !== null && mobileSheet,
        enableDetents: false,
        mobileOnly: false,
    });

    const syncPanelLayout = useCallback(() => {
        if (typeof window === "undefined") {
            return;
        }
        const mobile = isMobileViewport();
        setMobileSheet(mobile);
        if (mobile || !dockRef.current) {
            return;
        }
        const rect = dockRef.current.getBoundingClientRect();
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const vh = window.visualViewport?.height ?? window.innerHeight;
        const popoverWidth = Math.min(DESKTOP_POPOVER_WIDTH_PX, Math.max(200, vw - 24));
        const centeredLeft = rect.left + rect.width / 2 - popoverWidth / 2;
        setDesktopPopoverLeft(Math.max(12, Math.min(vw - popoverWidth - 12, Math.round(centeredLeft))));
        setDesktopPopoverBottom(Math.max(12, Math.round(vh - rect.top + 8)));
    }, []);

    const togglePanel = (panel: Exclude<DockPanel, null>) => {
        if (openPanel === panel) {
            setOpenPanel(null);
            return;
        }
        syncPanelLayout();
        setOpenPanel(panel);
    };

    useEffect(() => {
        let rafId: number | null = null;

        const update = () => {
            rafId = null;
            const { percent: next, scrollY } = measureArticleScrollProgress();
            setPercent(next);
            setVisible(scrollY > 180 || next > 4);

            if (headings.length > 0) {
                let currentId: string | null = headings[0]?.id ?? null;
                for (const heading of headings) {
                    const el = document.getElementById(heading.id);
                    if (!el) {
                        continue;
                    }
                    if (el.getBoundingClientRect().top <= 140) {
                        currentId = heading.id;
                    } else {
                        break;
                    }
                }
                setActiveHeadingId(currentId);
            }
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [headings]);

    useEffect(() => {
        if (!openPanel || mobileSheet) {
            return;
        }
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            const inDock = dockRef.current?.contains(target) ?? false;
            const inPopover = popoverRef.current?.contains(target) ?? false;
            if (!inDock && !inPopover) {
                setOpenPanel(null);
            }
        };
        const handleResize = () => {
            syncPanelLayout();
        };
        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("resize", handleResize, { passive: true });
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("resize", handleResize);
        };
    }, [openPanel, mobileSheet, syncPanelLayout]);

    useEffect(() => {
        if (!openPanel || !mobileSheet) {
            return;
        }
        const html = document.documentElement;
        const prevHtmlOverscroll = html.style.overscrollBehaviorY;
        const prevBodyOverscroll = document.body.style.overscrollBehaviorY;
        html.style.overscrollBehaviorY = "none";
        document.body.style.overscrollBehaviorY = "none";
        return () => {
            html.style.overscrollBehaviorY = prevHtmlOverscroll;
            document.body.style.overscrollBehaviorY = prevBodyOverscroll;
        };
    }, [openPanel, mobileSheet]);

    const scrollToTop = () => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    };

    const jumpToHeading = (headingId: string) => {
        setOpenPanel(null);
        const target = document.getElementById(headingId);
        if (!target) {
            return;
        }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        if (typeof window !== "undefined" && window.history?.replaceState) {
            window.history.replaceState(null, "", `#${headingId}`);
        }
    };

    const ringOffset = RING_CIRCUMFERENCE * (1 - percent / 100);
    const remainingLabel = formatRemainingShort(readingTimeMinutes, percent);

    const tocBody = (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.09em] text-ink-muted">
                <span>{headings.length} sections</span>
                <span className="tabular-nums text-ink-secondary">
                    {String(percent).padStart(2, "0")}% · {remainingLabel}
                </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                    style={{ transform: `scaleX(${percent / 100})` }}
                    className="h-full w-full origin-left bg-gradient-to-r from-accent-fill via-accent to-copper"
                />
            </div>
            <ol className="space-y-1 pt-1">
                {headings.map((h) => {
                    const active = activeHeadingId === h.id;
                    return (
                        <li key={h.id}>
                            <button
                                type="button"
                                data-testid={`article-dock-toc-item-${h.id}`}
                                onClick={() => jumpToHeading(h.id)}
                                className={`flex min-h-[42px] w-full items-center rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer sm:min-h-[36px] ${
                                    h.level === 3 ? "pl-6" : ""
                                } ${
                                    active
                                        ? "border-accent-border bg-accent-soft font-medium text-accent"
                                        : "border-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                                }`}
                            >
                                <span className="truncate">{h.text}</span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </div>
    );

    const displayBody = (
        <div className="space-y-4">
            <div className="space-y-1.5">
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.11em] text-ink-muted">
                    Text Size
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                    {FONT_SCALES.map((opt) => {
                        const active = fontScale === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                data-testid={`article-dock-font-${opt.id}`}
                                onClick={() => setFontScale(opt.id)}
                                className={`min-h-[42px] rounded-xl border font-mono text-xs transition-colors cursor-pointer sm:min-h-[36px] ${
                                    active
                                        ? "border-accent-border bg-accent-soft font-medium text-accent"
                                        : "border-border bg-surface-subtle/60 text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="hidden space-y-1.5 md:block">
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.11em] text-ink-muted">
                    Reading Width
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                    {WIDTH_OPTIONS.map((opt) => {
                        const active = readingWidth === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                data-testid={`article-dock-width-${opt.id}`}
                                onClick={() => setReadingWidth(opt.id)}
                                className={`min-h-[36px] rounded-xl border font-mono text-xs transition-colors cursor-pointer ${
                                    active
                                        ? "border-accent-border bg-accent-soft font-medium text-accent"
                                        : "border-border bg-surface-subtle/60 text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-1.5">
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.11em] text-ink-muted">
                    Appearance
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                    {THEME_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = theme === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                data-testid={`article-dock-theme-${opt.id}`}
                                onClick={() => setTheme(opt.id)}
                                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border font-mono text-xs transition-colors cursor-pointer sm:min-h-[36px] ${
                                    active
                                        ? "border-accent-border bg-accent-soft font-medium text-accent"
                                        : "border-border bg-surface-subtle/60 text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{opt.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="border-t border-border pt-3">
                <button
                    type="button"
                    data-testid="article-dock-print-btn"
                    onClick={() => {
                        setOpenPanel(null);
                        window.print();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-subtle/60 px-3 font-mono text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink cursor-pointer sm:min-h-[38px]"
                >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print / Save PDF</span>
                </button>
            </div>
        </div>
    );

    const desktopPopoverNode =
        openPanel !== null && !mobileSheet && typeof document !== "undefined"
            ? createPortal(
                  <div
                      ref={popoverRef}
                      role="dialog"
                      aria-label={
                          openPanel === "toc" ? "Article table of contents" : "Reader display controls"
                      }
                      data-testid={`article-dock-${openPanel}-panel`}
                      data-layout="popover"
                      data-no-print="true"
                      style={{
                          left: `${desktopPopoverLeft}px`,
                          bottom: `${desktopPopoverBottom}px`,
                      }}
                      onKeyDown={(event) => {
                          if (event.key === "Escape") {
                              event.stopPropagation();
                              setOpenPanel(null);
                          }
                      }}
                      className="fixed z-[60] max-h-[65dvh] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-[var(--radius-md)] border border-border-strong bg-surface p-4 shadow-[var(--shadow-panel)]"
                  >
                      <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                          <span className="section-kicker text-ink">
                              {openPanel === "toc" ? "Jump to Section" : "Reader Comfort"}
                          </span>
                          <button
                              type="button"
                              onClick={() => setOpenPanel(null)}
                              aria-label="Close panel"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
                          >
                              <CloseIcon className="h-4 w-4" />
                          </button>
                      </div>
                      {openPanel === "toc" ? tocBody : displayBody}
                  </div>,
                  document.body,
              )
            : null;

    const mobileSheetNode =
        mobileSheet && openPanel !== null ? (
            <Dialog.Root
                open={openPanel !== null}
                onOpenChange={(next) => {
                    if (!next) {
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
                        data-testid={`article-dock-${openPanel}-panel`}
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
                            setOpenPanel(null);
                        }}
                        className="glass-sheet fixed inset-x-0 bottom-0 z-[70] flex max-h-[82dvh] w-full flex-col rounded-t-[24px] border-t border-[var(--glass-border)] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink"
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
                                        {openPanel === "toc" ? "Contents" : "Reader Comfort"}
                                    </Dialog.Title>
                                    <Dialog.Description className="truncate text-xs text-ink-muted">
                                        {title}
                                    </Dialog.Description>
                                </div>
                                <button
                                    type="button"
                                    onClick={swipe.dismissAnimated}
                                    aria-label="Close reader sheet"
                                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
                                >
                                    <CloseIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={swipe.bodyRef}
                            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-2"
                        >
                            {openPanel === "toc" ? tocBody : displayBody}
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        ) : null;

    const fixedChromeNode =
        isClient && typeof document !== "undefined"
            ? createPortal(
                  <>
                      <div
                          role="progressbar"
                          aria-label={`Page length reading progress for ${title}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={percent}
                          data-no-print="true"
                          data-testid="article-scroll-track"
                          className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[3px] bg-border/50"
                      >
                          <div
                              style={{ transform: `scaleX(${percent / 100})` }}
                              className="h-full w-full origin-left bg-gradient-to-r from-accent-fill via-accent to-copper transition-transform duration-100 ease-out"
                          />
                      </div>

                      {visible ? (
                          <div
                              ref={dockRef}
                              role="region"
                              aria-label={`Article controls for ${title}`}
                              data-no-print="true"
                              data-testid="article-floating-dock"
                              className="fixed right-3 bottom-24 z-40 inline-flex items-center rounded-full border border-border-strong bg-surface shadow-[var(--shadow-panel)] transition-[bottom] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [[data-mobile-nav-hidden='true']_&]:bottom-[max(1rem,env(safe-area-inset-bottom))] md:right-auto md:left-1/2 md:-translate-x-1/2 md:bottom-5 md:[[data-mobile-nav-hidden='true']_&]:bottom-5"
                          >
                              <button
                                  type="button"
                                  onClick={scrollToTop}
                                  aria-label={`Jump to top (${percent}% read, ${remainingLabel})`}
                                  data-testid="article-jump-top-btn"
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-l-full px-3 py-1.5 font-mono text-[0.72rem] tracking-[0.04em] text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:gap-2 sm:px-3.5 cursor-pointer"
                              >
                                  <span className="relative inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center">
                                      <svg
                                          viewBox="0 0 22 22"
                                          className="h-[22px] w-[22px] -rotate-90"
                                          aria-hidden="true"
                                      >
                                          <circle
                                              cx="11"
                                              cy="11"
                                              r={RING_RADIUS}
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="1.75"
                                              className="text-border-strong"
                                          />
                                          <circle
                                              cx="11"
                                              cy="11"
                                              r={RING_RADIUS}
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="1.75"
                                              strokeLinecap="round"
                                              strokeDasharray={RING_CIRCUMFERENCE}
                                              strokeDashoffset={ringOffset}
                                              className="text-accent transition-[stroke-dashoffset] duration-100 ease-out"
                                          />
                                      </svg>
                                      <ArrowUp
                                          className="absolute h-3 w-3 text-ink"
                                          strokeWidth={1.8}
                                          aria-hidden="true"
                                      />
                                  </span>
                                  <span className="tabular-nums font-medium text-ink">
                                      {String(percent).padStart(2, "0")}%
                                  </span>
                                  <span className="hidden text-ink-muted sm:inline" aria-hidden="true">
                                      ·
                                  </span>
                                  <span className="hidden tabular-nums text-ink-muted sm:inline">
                                      {remainingLabel}
                                  </span>
                              </button>

                              {headings.length > 0 ? (
                                  <>
                                      <span className="h-4 w-px bg-border" aria-hidden="true" />
                                      <button
                                          type="button"
                                          onClick={() => togglePanel("toc")}
                                          aria-expanded={openPanel === "toc"}
                                          aria-haspopup="dialog"
                                          aria-label={`Article contents (${headings.length} sections)`}
                                          data-testid="article-dock-toc-trigger"
                                          className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer ${
                                              openPanel === "toc" ? "text-accent" : "text-ink-secondary"
                                          }`}
                                      >
                                          <List className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span className="hidden md:inline">Contents</span>
                                      </button>
                                  </>
                              ) : null}

                              <span className="h-4 w-px bg-border" aria-hidden="true" />

                              <button
                                  type="button"
                                  onClick={() => toggleBookmark(slug)}
                                  aria-pressed={isBookmarked}
                                  aria-label={isBookmarked ? "Remove saved bookmark" : "Save article locally"}
                                  data-testid="article-dock-bookmark-btn"
                                  className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-2.5 py-1.5 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer ${
                                      isBookmarked ? "text-accent" : "text-ink-secondary hover:text-ink"
                                  }`}
                              >
                                  {isBookmarked ? (
                                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                              </button>

                              <span className="h-4 w-px bg-border" aria-hidden="true" />

                              <button
                                  type="button"
                                  onClick={() => togglePanel("display")}
                                  aria-expanded={openPanel === "display"}
                                  aria-haspopup="dialog"
                                  aria-label="Reader display settings"
                                  data-testid="article-dock-display-trigger"
                                  className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-2.5 py-1.5 transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] cursor-pointer ${
                                      openPanel === "display" ? "text-accent" : "text-ink-secondary"
                                  }`}
                              >
                                  <Type className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              <span className="h-4 w-px bg-border" aria-hidden="true" />

                              <ArticleShareMenu
                                  slug={slug}
                                  title={title}
                                  summary={summary}
                                  align="right"
                                  placement="top"
                                  variant="dock"
                                  testIdPrefix="article-dock-share"
                              />
                          </div>
                      ) : null}
                  </>,
                  document.body,
              )
            : null;

    return (
        <>
            {fixedChromeNode}
            {desktopPopoverNode}
            {mobileSheetNode}
        </>
    );
}
