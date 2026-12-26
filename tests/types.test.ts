import { describe, expect, it } from "vitest";
import { createMockLeader } from "./factories";
import {
	getLeadersByDate,
	getLeaningColors,
	getGovernmentLabel,
	getRegimeByDate,
	regimePatternIds,
	regimes,
	leaningLabels,
	leanings,
} from "~/data/types";

describe("getLeadersByDate", () => {
	it("returns leaders in office on the given date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2002, 5, 15));
		expect(result).toHaveLength(1);
		expect(result[0].name).toBe(leader.name);
	});

	it("excludes leaders who left office before the date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2005, 0, 1));
		expect(result).toHaveLength(0);
	});

	it("excludes leaders who took office after the date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2010, 0, 1),
			leftOffice: new Date(2014, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2005, 0, 1));
		expect(result).toHaveLength(0);
	});

	it("includes leaders with null leftOffice (still in office)", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2020, 0, 1),
			leftOffice: null,
		});
		const result = getLeadersByDate([leader], new Date());
		expect(result).toHaveLength(1);
	});

	it("includes leader on exact tookOffice date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2000, 0, 1));
		expect(result).toHaveLength(1);
	});

	it("includes leader on exact leftOffice date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2004, 0, 1));
		expect(result).toHaveLength(1);
	});

	it("reads leader dates by their UTC day, whatever the viewer's time zone", () => {
		const originalTz = process.env.TZ;
		process.env.TZ = "America/Los_Angeles";
		try {
			// Stored as a seed run in Chicago did: local midnight there, 06:00 UTC.
			const leader = createMockLeader({
				tookOffice: new Date("2000-01-20T06:00:00Z"),
				leftOffice: new Date("2004-01-20T06:00:00Z"),
			});
			expect(getLeadersByDate([leader], new Date(2000, 0, 19))).toHaveLength(0);
			expect(getLeadersByDate([leader], new Date(2000, 0, 20))).toHaveLength(1);
			expect(getLeadersByDate([leader], new Date(2004, 0, 20))).toHaveLength(1);
			expect(getLeadersByDate([leader], new Date(2004, 0, 21))).toHaveLength(0);
		} finally {
			if (originalTz === undefined) delete process.env.TZ;
			else process.env.TZ = originalTz;
		}
	});

	it("returns empty array when no leaders match", () => {
		const result = getLeadersByDate([], new Date(2000, 0, 1));
		expect(result).toEqual([]);
	});
});

describe("getLeadersByDate before left-right ratings start", () => {
	const term = {
		tookOffice: new Date("1868-01-01T00:00:00.000Z"),
		leftOffice: new Date("1872-01-01T00:00:00.000Z"),
	};
	const on = (leaning: number, date: Date) =>
		getLeadersByDate([createMockLeader({ ...term, leaning })], date)[0];

	it("hides a dataset's left-right rating until 1870, then shows it", () => {
		const before = on(leanings.RIGHT, new Date(1869, 11, 31));
		expect(before.leaning).toBe(leanings.UNRATED);
		expect(before.leaningSource).toBe("none");
		expect(on(leanings.RIGHT, new Date(1870, 0, 1)).leaning).toBe(
			leanings.RIGHT,
		);
	});

	it("shows a rating from a page about a party of that era", () => {
		const leader = createMockLeader({
			...term,
			leaning: leanings.LEFT,
			leaningSource: "wikipedia",
		});
		const [shown] = getLeadersByDate([leader], new Date(1869, 0, 1));
		expect(shown.leaning).toBe(leanings.LEFT);
	});

	it("keeps none", () => {
		expect(on(leanings.NONE, new Date(1869, 0, 1)).leaning).toBe(leanings.NONE);
	});
});

describe("getLeaningColors", () => {
	it("returns global colors for default scheme", () => {
		const colors = getLeaningColors("default");
		expect(colors[1]).toBe("rgb(157,0,0)"); // FAR_LEFT
		expect(colors[6]).toBe("rgb(28,133,196)"); // RIGHT
	});

	it("returns inverted colors for inverted scheme", () => {
		const colors = getLeaningColors("inverted");
		expect(colors[7]).toBe("rgb(157,0,0)"); // FAR_RIGHT gets far-left color
		expect(colors[1]).toBe("rgb(0,96,147)"); // FAR_LEFT gets far-right color
	});

	it("both schemes have entries for every leaning", () => {
		const defaultColors = getLeaningColors("default");
		const invertedColors = getLeaningColors("inverted");
		for (const i of Object.values(leanings)) {
			expect(defaultColors[i as keyof typeof defaultColors]).toBeDefined();
			expect(invertedColors[i as keyof typeof invertedColors]).toBeDefined();
		}
	});
});

describe("constants", () => {
	it("leanings has expected keys", () => {
		expect(leanings.NONE).toBe(0);
		expect(leanings.FAR_LEFT).toBe(1);
		expect(leanings.FAR_RIGHT).toBe(7);
		expect(leanings.UNRATED).toBe(10);
	});

	it("leaningLabels has a label for every leaning value", () => {
		for (const value of Object.values(leanings)) {
			expect(
				leaningLabels[value as keyof typeof leaningLabels],
			).toBeDefined();
		}
	});
});

describe("getGovernmentLabel", () => {
	const period = (regime: number) => ({
		regime,
		startYear: 1789,
		endYear: 1898,
		source: "lied",
		sourceUrl: null,
		Country: { name: "Cuba" },
	});
	const autocracy = period(regimes.NON_ELECTORAL_AUTOCRACY);
	const spain = createMockLeader({ rulerType: "spanishColony" });

	it("shows the ruler type alone where LIED has no rating", () => {
		expect(getGovernmentLabel(undefined, spain)).toBe("Spanish Colony");
	});

	it("shows the ruler type next to the LIED rating", () => {
		expect(getGovernmentLabel(autocracy, spain)).toBe(
			"Spanish Colony, Non-Electoral Autocracy",
		);
	});

	it("shows the LIED rating alone for other leaders", () => {
		expect(getGovernmentLabel(autocracy, createMockLeader())).toBe(
			"Non-Electoral Autocracy",
		);
	});

	it("keeps the ruler type in years LIED rates as a democracy", () => {
		const general = createMockLeader({ rulerType: "military" });
		expect(getGovernmentLabel(period(regimes.FULL_DEMOCRACY), general)).toBe(
			"Military-Backed, Full Democracy",
		);
	});

	it("shows No Data with neither", () => {
		expect(getGovernmentLabel(undefined, createMockLeader())).toBe("No Data");
	});
});

describe("getRegimeByDate", () => {
	const period = (regime: number, startYear: number, endYear: number | null) => ({
		regime,
		startYear,
		endYear,
		source: "lied",
		sourceUrl: null,
		Country: { name: "Venezuela" },
	});
	const periods = [period(2, 1959, 2001), period(1, 2002, null)];

	it("finds the period containing the date's year", () => {
		expect(getRegimeByDate(periods, "Venezuela", new Date(2001, 11, 31))?.regime).toBe(2);
		expect(getRegimeByDate(periods, "Venezuela", new Date(2002, 0, 1))?.regime).toBe(1);
	});

	it("treats a null end year as still current", () => {
		expect(getRegimeByDate(periods, "Venezuela", new Date(2026, 5, 1))?.regime).toBe(1);
	});

	it("hatches only the autocracy categories", () => {
		const hatched = Object.values(regimes).filter((r) => regimePatternIds[r]);
		expect(hatched).toEqual([
			regimes.NON_ELECTORAL_AUTOCRACY,
			regimes.ONE_PARTY_AUTOCRACY,
			regimes.MULTI_PARTY_AUTOCRACY_UNELECTED_EXECUTIVE,
			regimes.MULTI_PARTY_AUTOCRACY,
		]);
	});

	it("returns undefined outside coverage or for other countries", () => {
		expect(getRegimeByDate(periods, "Venezuela", new Date(1900, 0, 1))).toBeUndefined();
		expect(getRegimeByDate(periods, "Chile", new Date(2010, 0, 1))).toBeUndefined();
	});
});
