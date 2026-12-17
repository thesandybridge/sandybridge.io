// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ArticleShareMenu } from "@/components/blog/ArticleShareMenu";

function setViewportWidth(width: number) {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: width });
    Object.defineProperty(document.documentElement, "clientWidth", {
        writable: true,
        configurable: true,
        value: width,
    });
}

describe("ArticleShareMenu", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    beforeEach(() => {
        writeText.mockClear();
        Object.defineProperty(navigator, "clipboard", {
            writable: true,
            configurable: true,
            value: { writeText },
        });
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
        setViewportWidth(1280);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("opens a viewport-clamped portaled popover on desktop and copies link & markdown", async () => {
        const fetchMock = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValue(new Response("# Hello Markdown", { status: 200 }));

        const { container } = render(
            <ArticleShareMenu
                slug="building_tileforge"
                title="Building TileForge"
                summary="Architecture notes"
                testIdPrefix="share-desktop"
            />,
        );

        fireEvent.click(screen.getByTestId("share-desktop-trigger"));
        const menu = screen.getByTestId("share-desktop-menu");
        expect(menu).toHaveAttribute("data-layout", "popover");
        expect(container.contains(menu)).toBe(false);
        expect(document.body.contains(menu)).toBe(true);

        const viewMd = screen.getByTestId("share-desktop-view-markdown");
        expect(viewMd).toHaveAttribute("href", "/md/blog/building_tileforge.md");

        fireEvent.click(screen.getByTestId("share-desktop-copy-markdown"));
        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/md/blog/building_tileforge.md",
                expect.objectContaining({ headers: expect.any(Object) }),
            );
            expect(writeText).toHaveBeenCalledWith("# Hello Markdown");
        });
    });

    it("opens a full-width swipeable bottom sheet on mobile viewports (< 768px)", () => {
        setViewportWidth(390);

        render(
            <ArticleShareMenu
                slug="building_tileforge"
                title="Building TileForge"
                summary="Architecture notes"
                testIdPrefix="share-mobile"
            />,
        );

        fireEvent.click(screen.getByTestId("share-mobile-trigger"));
        const sheet = screen.getByTestId("share-mobile-menu");
        expect(sheet).toHaveAttribute("data-layout", "sheet");
        expect(screen.getByTestId("share-mobile-channel-x")).toBeInTheDocument();
        expect(screen.getByTestId("share-mobile-channel-hacker-news")).toBeInTheDocument();
        expect(screen.getByTestId("share-mobile-channel-reddit")).toBeInTheDocument();
        expect(screen.getByTestId("share-mobile-channel-linkedin")).toBeInTheDocument();
        expect(screen.getByTestId("share-mobile-channel-email")).toBeInTheDocument();
    });
});
