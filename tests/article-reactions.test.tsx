// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleReactions } from "@/components/blog/ArticleReactions";

describe("ArticleReactions", () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("loads counts, applies optimistic toggle, and reconciles with server response", async () => {
        const fetchMock = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "building_tileforge",
                        counts: { helpful: 3, insightful: 1, craft: 0, fire: 2 },
                        viewerReactions: ["insightful"],
                        storageConfigured: true,
                    }),
                    { status: 200 },
                ),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "building_tileforge",
                        counts: { helpful: 4, insightful: 1, craft: 0, fire: 2 },
                        viewerReactions: ["insightful", "helpful"],
                        storageConfigured: true,
                    }),
                    { status: 200 },
                ),
            );

        render(<ArticleReactions slug="building_tileforge" />);

        await waitFor(() => {
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("3");
            expect(screen.getByTestId("reaction-btn-insightful")).toHaveAttribute("aria-pressed", "true");
        });

        const helpfulBtn = screen.getByTestId("reaction-btn-helpful");
        fireEvent.click(helpfulBtn);

        expect(helpfulBtn).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("4");

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/api/reactions",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({
                        slug: "building_tileforge",
                        reaction: "helpful",
                        action: "add",
                    }),
                }),
            );
        });
    });

    it("rolls back optimistic update and shows a status note when POST fails", async () => {
        vi.spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "building_tileforge",
                        counts: { helpful: 2, insightful: 0, craft: 0, fire: 0 },
                        viewerReactions: [],
                        storageConfigured: true,
                    }),
                    { status: 200 },
                ),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: false,
                        message: "Reactions storage is not configured in this environment.",
                    }),
                    { status: 503 },
                ),
            );

        render(<ArticleReactions slug="building_tileforge" />);

        await waitFor(() => {
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("2");
        });

        fireEvent.click(screen.getByTestId("reaction-btn-helpful"));

        await waitFor(() => {
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("2");
            expect(screen.getByTestId("reaction-btn-helpful")).toHaveAttribute("aria-pressed", "false");
            expect(screen.getByTestId("reaction-status-note")).toHaveTextContent(
                "Reactions storage is not configured in this environment.",
            );
        });
    });
});
