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

describe("DataPanel leaning label", () => {
	it("marks Herre ratings as economic, since that is all the dataset measures", () => {
		mockLeaders = [createMockLeader({ leaningSource: "herre" })];
		render(<DataPanel />);
		expect(screen.getAllByText("Economic policy only").length).toBeGreaterThan(0);
		expect(screen.queryByText("Political Leaning")).not.toBeInTheDocument();
		expect(screen.getByText(/Herre 2023/)).toBeInTheDocument();
	});

	it("keeps the political label for Latamap's own ratings", () => {
		mockLeaders = [createMockLeader({ leaningSource: "latamap" })];
		render(<DataPanel />);
		expect(screen.getByText("Political Leaning")).toBeInTheDocument();
		expect(screen.queryByText("Economic policy only")).not.toBeInTheDocument();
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
		expect(screen.getByText("No published rating")).toBeInTheDocument();
	});
});
