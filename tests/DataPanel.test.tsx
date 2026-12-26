import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LeaderReturn } from "~/data/types";
import { createMockLeader } from "./factories";

let mockLeaders: LeaderReturn[] = [];

vi.mock("@tanstack/react-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-router")>()),
	getRouteApi: () => ({
		useSearch: () => ({
			panel: true,
			date: "2002-01-01",
			country: "Test Country",
		}),
		useLoaderData: () => ({ leaders: mockLeaders, regimePeriods: [] }),
	}),
	useNavigate: () => vi.fn(),
}));

import { DataPanel } from "~/components/DataPanel";

afterEach(cleanup);

const sourceLink = () => screen.queryByRole("link", { name: /^Source:/ });

describe("DataPanel", () => {
	it("shows the source as an icon link that opens in a new tab", () => {
		mockLeaders = [
			createMockLeader({ leaningSourceUrl: "https://example.com/source" }),
		];
		render(<DataPanel />);
		expect(sourceLink()).toHaveAttribute("href", "https://example.com/source");
		expect(sourceLink()).toHaveAttribute("target", "_blank");
		expect(sourceLink()).toHaveTextContent("");
		expect(screen.queryByText(/Source/)).not.toBeInTheDocument();
	});

	it("marks economic-only ratings on the source link, not in the panel", () => {
		mockLeaders = [createMockLeader({ leaningSource: "herre" })];
		render(<DataPanel />);
		expect(screen.queryByText(/Economic policy only/)).not.toBeInTheDocument();
		expect(sourceLink()).toHaveAccessibleName(
			"Source: Herre 2023 (Economic policy only), opens in a new tab",
		);
		expect(sourceLink()?.title).toContain("Economic policy only");
	});

	it("does not mark broad ratings as economic", () => {
		mockLeaders = [createMockLeader({ leaningSource: "huberStephens" })];
		render(<DataPanel />);
		expect(sourceLink()).toHaveAccessibleName(
			"Source: Huber & Stephens 2012, opens in a new tab",
		);
	});

	it("shows an unrated leader without a source link", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				leaningSourceUrl: null,
			}),
		];
		render(<DataPanel />);
		expect(screen.getByText("Not Rated")).toBeInTheDocument();
		expect(screen.queryByText("No published rating")).not.toBeInTheDocument();
		expect(sourceLink()).toBeNull();
	});
});
