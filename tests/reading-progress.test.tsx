// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { PreferencesProvider } from "@/components/layout/PreferencesProvider";
import type { TocHeading } from "@/lib/markdown";

const HEADINGS: TocHeading[] = [
    { id: "intro", text: "Introduction", level: 2 },
    { id: "architecture", text: "Architecture", level: 2 },
    { id: "details", text: "Details", level: 3 },
];

function setViewportWidth(width: number) {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: width });
    Object.defineProperty(document.documentElement, "clientWidth", {
        writable: true,
        configurable: true,
        value: width,
    });
}

describe("ReadingProgress floating dock", () => {
    beforeEach(() => {
        window.localStorage.clear();
        Object.defineProperty(window, "matchMedia", {
            writable: true,
            configurable: true,
            value: vi.fn().mockImplementation((query: string) => ({
                matches: false,
                media: query,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        });
        Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 360 });
        Object.defineProperty(window, "innerHeight", { writable: true, configurable: true, value: 800 });
        Object.defineProperty(document.documentElement, "scrollHeight", {
            writable: true,
            configurable: true,
            value: 2400,
        });
        setViewportWidth(1280);
    });

    afterEach(() => {
        cleanup();
    });

    it("portals progress bar and desktop-centered floating dock to document.body", () => {
        const { container } = render(
            <PreferencesProvider>
                <ReadingProgress
                    slug="building_tileforge"
                    title="Building TileForge"
                    summary="A short summary"
                    readingTimeMinutes={8}
                    headings={HEADINGS}
                />
            </PreferencesProvider>,
        );

        const track = screen.getByTestId("article-scroll-track");
        const dock = screen.getByTestId("article-floating-dock");

        expect(container.contains(track)).toBe(false);
        expect(container.contains(dock)).toBe(false);
        expect(document.body.contains(track)).toBe(true);
        expect(document.body.contains(dock)).toBe(true);
        expect(dock.className).toContain("md:left-1/2");
        expect(dock.className).toContain("md:-translate-x-1/2");
    });

    it("opens Reader Comfort (Aa) popover on desktop and updates font scale, width, theme, and bookmark", () => {
        render(
            <PreferencesProvider>
                <ReadingProgress
                    slug="building_tileforge"
                    title="Building TileForge"
                    summary="A short summary"
                    readingTimeMinutes={8}
                    headings={HEADINGS}
                />
            </PreferencesProvider>,
        );

        const bookmarkBtn = screen.getByTestId("article-dock-bookmark-btn");
        expect(bookmarkBtn).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(bookmarkBtn);
        expect(bookmarkBtn).toHaveAttribute("aria-pressed", "true");

        fireEvent.click(screen.getByTestId("article-dock-display-trigger"));
        const panel = screen.getByTestId("article-dock-display-panel");
        expect(panel).toHaveAttribute("data-layout", "popover");

        fireEvent.click(screen.getByTestId("article-dock-font-large"));
        expect(document.documentElement.dataset.fontScale).toBe("large");

        fireEvent.click(screen.getByTestId("article-dock-width-wide"));
        expect(document.documentElement.dataset.readingWidth).toBe("wide");

        fireEvent.click(screen.getByTestId("article-dock-theme-light"));
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    it("renders Contents panel as a swipeable mobile bottom sheet below 768px", () => {
        setViewportWidth(390);

        render(
            <PreferencesProvider>
                <ReadingProgress
                    slug="building_tileforge"
                    title="Building TileForge"
                    summary="A short summary"
                    readingTimeMinutes={8}
                    headings={HEADINGS}
                />
            </PreferencesProvider>,
        );

        fireEvent.click(screen.getByTestId("article-dock-toc-trigger"));
        const sheet = screen.getByTestId("article-dock-toc-panel");
        expect(sheet).toHaveAttribute("data-layout", "sheet");
        expect(screen.getByTestId("article-dock-toc-item-architecture")).toBeInTheDocument();
    });
});
