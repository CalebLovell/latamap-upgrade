import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const date = "2002-01-01";
let searchValue: {
	key: boolean;
	scheme: "default" | "inverted";
	date: string;
} = { key: true, scheme: "default", date };
let mockLeaders: LeaderReturn[] = [];

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({
		useSearch: () => searchValue,
		useLoaderData: () => ({ leaders: mockLeaders, regimePeriods: [] }),
	}),
}));

import { Key, keyLeanings } from "~/components/Key";
import { type LeaderReturn, leaningLabels, leanings } from "~/data/types";
import { createMockLeader } from "./factories";

afterEach(() => {
	cleanup();
	mockLeaders = [];
	searchValue = { key: true, scheme: "default", date };
});

describe("Key", () => {
	it("renders nothing when the key search param is false", () => {
		searchValue = { key: false, scheme: "default", date };
		const { container } = render(<Key />);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders left, center and right", () => {
		render(<Key />);
		const labels = keyLeanings.map((l) => screen.getByText(leaningLabels[l]));
		expect(labels).toHaveLength(3);
		expect(screen.queryByText(leaningLabels[leanings.FAR_LEFT])).toBeNull();
	});

	it("separates leaning colors from government patterns", () => {
		render(<Key />);
		expect(screen.getByText("Leaning")).toBeInTheDocument();
		expect(screen.getByText("Government")).toBeInTheDocument();
	});

	it("lists 'Foreign Rule' only when a country on the map is under it", () => {
		const { unmount } = render(<Key />);
		expect(screen.queryByText("Foreign Rule")).toBeNull();
		unmount();
		mockLeaders = [createMockLeader({ rulerType: "spanishColony" })];
		render(<Key />);
		expect(screen.getByText("Foreign Rule")).toBeInTheDocument();
	});

	it("lists 'Colonial' only when a colony is on the map", () => {
		const { unmount } = render(<Key />);
		expect(screen.queryByText("Colonial")).toBeNull();
		unmount();
		mockLeaders = [
			createMockLeader({
				rulerType: "spanishColony",
				leaning: leanings.COLONIAL,
			}),
		];
		render(<Key />);
		const colonial = screen.getByText("Colonial");
		const following = Node.DOCUMENT_POSITION_FOLLOWING;
		expect(
			screen.getByText("Leaning").compareDocumentPosition(colonial) & following,
		).toBeTruthy();
		expect(
			colonial.compareDocumentPosition(screen.getByText("Government")) &
				following,
		).toBeTruthy();
		expect(screen.getByText("Foreign Rule")).toBeInTheDocument();
	});

	it("lists 'None' only when a leader on the map has it", () => {
		const { unmount } = render(<Key />);
		expect(screen.queryByText("None")).toBeNull();
		unmount();
		mockLeaders = [createMockLeader({ leaning: leanings.NONE })];
		render(<Key />);
		expect(screen.getByText("None")).toBeInTheDocument();
	});

	it("renders every government type, with democracies unpatterned", () => {
		render(<Key />);
		for (const label of ["Democracy", "Autocracy", "Closed Autocracy"])
			expect(screen.getByText(label)).toBeInTheDocument();
		expect(screen.getByText("No Data")).toBeInTheDocument();
		const rects = (id: string) =>
			screen.getByTestId(`government-swatch-${id}`).querySelectorAll("rect");
		expect(rects("democracy")).toHaveLength(1);
		expect(rects("closedAutocracy")).toHaveLength(2);
	});

	it("uses the default color scheme's Left color when scheme is 'default'", () => {
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(215, 17, 27)");
	});

	it("uses the inverted color scheme's Left color when scheme is 'inverted'", () => {
		searchValue = { key: true, scheme: "inverted", date };
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(28, 133, 196)");
	});
});
