import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LeaderReturn } from "~/data/types";
import { createMockLeader } from "./factories";

let mockLeaders: LeaderReturn[] = [];
const search = { panel: true, date: "2002-01-01", country: "Test Country" };

vi.mock("@tanstack/react-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-router")>()),
	getRouteApi: () => ({
		useSearch: () => search,
		useLoaderData: () => ({ leaders: mockLeaders, regimePeriods: [] }),
	}),
	useNavigate: () => vi.fn(),
}));

import { DataPanel } from "~/components/DataPanel";

afterEach(() => {
	cleanup();
	search.country = "Test Country";
});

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

	it("names only the source on the link, with no explanation", () => {
		mockLeaders = [createMockLeader({ leaningSource: "herre" })];
		render(<DataPanel />);
		expect(sourceLink()).toHaveAccessibleName(
			"Source: Herre 2023, opens in a new tab",
		);
		expect(sourceLink()).toHaveAttribute("title", "Source: Herre 2023");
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

	it("leaves out the leaning of a colony", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 8,
				leaningSource: "none",
				rulerType: "spanishColony",
			}),
		];
		render(<DataPanel />);
		expect(screen.queryByText("Political Leaning")).toBeNull();
		expect(screen.getByText("Spanish Colony")).toBeInTheDocument();
	});

	it("links V-Dem for a military ruler", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				rulerType: "military",
			}),
		];
		render(<DataPanel />);
		expect(screen.getByText("Military-Backed")).toBeInTheDocument();
		expect(sourceLink()).toHaveAccessibleName(
			"Source: V-Dem, opens in a new tab",
		);
	});

	it("links Wikipedia for a colony V-Dem does not cover", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				rulerType: "spanishColony",
				Country: { name: "Puerto Rico" },
			}),
		];
		search.country = "Puerto Rico";
		render(<DataPanel />);
		expect(sourceLink()).toHaveAttribute(
			"href",
			"https://en.wikipedia.org/wiki/Captaincy_General_of_Puerto_Rico",
		);
	});
});
