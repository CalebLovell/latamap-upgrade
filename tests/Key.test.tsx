import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

let searchValue: { key: boolean; scheme: "default" | "inverted" } = {
	key: true,
	scheme: "default",
};

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({
		useSearch: () => searchValue,
	}),
}));

import { Key, keyLeanings, keyRegimes } from "~/components/Key";
import { leaningLabels, leanings } from "~/data/types";

afterEach(() => {
	cleanup();
	searchValue = { key: true, scheme: "default" };
});

describe("Key", () => {
	it("renders nothing when the key search param is false", () => {
		searchValue = { key: false, scheme: "default" };
		const { container } = render(<Key />);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders the three-category leanings, with 'None' last", () => {
		render(<Key />);
		const labels = keyLeanings.map((l) => screen.getByText(leaningLabels[l]));
		expect(labels).toHaveLength(4);
		expect(keyLeanings[keyLeanings.length - 1]).toBe(leanings.NONE);
		expect(screen.queryByText(leaningLabels[leanings.FAR_LEFT])).toBeNull();
	});

	it("renders the autocracy patterns and a no-data entry", () => {
		render(<Key />);
		for (const { label } of keyRegimes)
			expect(screen.getByText(label)).toBeInTheDocument();
		expect(screen.getByText("Not Rated / No Data")).toBeInTheDocument();
	});

	it("uses the default color scheme's Left color when scheme is 'default'", () => {
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(215, 17, 27)");
	});

	it("uses the inverted color scheme's Left color when scheme is 'inverted'", () => {
		searchValue = { key: true, scheme: "inverted" };
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(28, 133, 196)");
	});
});
