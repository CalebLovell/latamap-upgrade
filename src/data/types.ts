import { formatDateParam, toDateKey } from "~/utils/date";

export type LeaderReturn = {
	name: string;
	party: string;
	leaning: number;
	leaningSource: string;
	leaningSourceUrl: string | null;
	tookOffice: Date;
	leftOffice: Date | null;
	Country: { name: string };
};

export type LeaderSeed = {
	id: number;
	countryId: number;
	name: string;
	party: string;
	leaning: number;
	leaningSource: SourceKey;
	leaningSourceUrl: string | null;
	tookOffice: string;
	leftOffice: string | null;
};

export type RegimePeriodReturn = {
	regime: number;
	startYear: number;
	endYear: number | null;
	source: string;
	sourceUrl: string | null;
	Country: { name: string };
};

export type RegimePeriodSeed = {
	countryId: number;
	regime: number;
	startYear: number;
	endYear: number | null;
	source: SourceKey;
	sourceUrl: string;
};

/** Label for ratings that cover economic policy but not social, cultural or foreign policy. */
export const economicOnly = `Economic policy only`;

/** Who coded a value. Every leaning and regime row names one of these. `leaningLabel` says what the source's leanings measure (null = it codes none). */
export const sources = {
	herre: {
		name: `Herre (2023), Global Leader Ideology`,
		shortName: `Herre 2023`,
		description: `Peer-reviewed dataset coding each leader's economic ideology, 1945–2020.`,
		url: `https://doi.org/10.1017/S0007123422000217`,
		leaningLabel: economicOnly,
	},
	brambor: {
		name: `Brambor, Lindvall & Stjernquist (2017), Ideology of Heads of Government`,
		shortName: `Brambor et al. 2017`,
		description: `Academic dataset coding heads of government as left, center or right on economic policy, 1870–2012.`,
		url: `https://heads-of-government.github.io`,
		leaningLabel: economicOnly,
	},
	huberStephens: {
		name: `Huber & Stephens (2012), Latin America and the Caribbean Political Dataset`,
		shortName: `Huber & Stephens 2012`,
		description: `Academic dataset placing the president's party from left to right by its ideology and goals, 1945–2012. It rates the party, not the person.`,
		url: `https://huberandstephens.web.unc.edu/common-works/data/`,
		leaningLabel: `Political Leaning`,
	},
	wiesehomeier: {
		name: `Wiesehomeier, expert surveys of Latin American presidents and parties (2006, 2015)`,
		shortName: `Wiesehomeier expert survey`,
		description: `Country experts placed presidents and parties from left (1) to right (20), taking all aspects of policy into account. Latamap splits the scale into equal thirds.`,
		url: `https://wiesehomeier.net/prepps/previous-rounds/`,
		leaningLabel: `Political Leaning`,
	},
	kas: {
		name: `Konrad Adenauer Foundation (2026), Latin America's Party Landscape Shifts to the Right`,
		shortName: `Konrad Adenauer Foundation 2026`,
		description: `Published report, not a dataset, by a German foundation tied to the center-right CDU. It does not explain how it chose its labels.`,
		url: `https://www.kas.de/en/web/auslandsinformationen/artikel/detail/-/content/latin-america-s-party-landscape-shifts-to-the-right`,
		leaningLabel: `Political Leaning`,
	},
	dpi: {
		name: `Database of Political Institutions 2023`,
		shortName: `DPI 2023`,
		description: `Inter-American Development Bank dataset coding the economic policy of the president's party, 1975–2023.`,
		url: `https://data.iadb.org/dataset/the-database-of-political-institutions-dpi-2023`,
		leaningLabel: economicOnly,
	},
	lied: {
		name: `Lexical Index of Electoral Democracy (LIED)`,
		shortName: `LIED`,
		description: `Rule-based regime classification by Skaaning, Gerring and Bartusevičius, built only from yes/no facts about elections, parties and suffrage. Published by Our World in Data.`,
		url: `https://doi.org/10.1177/0010414015581050`,
		leaningLabel: null,
	},
	latamap: {
		name: `Latamap`,
		shortName: `Latamap (Wikipedia)`,
		description: `Coded by Latamap from Wikipedia party descriptions. Not yet checked against an academic source.`,
		url: null,
		leaningLabel: `Political Leaning`,
	},
	none: {
		name: `No published rating`,
		shortName: `No published rating`,
		description: `No source we use rates this leader as left, center or right.`,
		url: null,
		leaningLabel: `Political Leaning`,
	},
} as const;

export type SourceKey = keyof typeof sources;

export const getSource = (key: string) =>
	key in sources ? sources[key as SourceKey] : sources.latamap;

/** LIED regime categories, ordered from least to most democratic (as published by Our World in Data). */
export const regimes = {
	NON_ELECTORAL_AUTOCRACY: 0,
	ONE_PARTY_AUTOCRACY: 1,
	MULTI_PARTY_AUTOCRACY_UNELECTED_EXECUTIVE: 2,
	MULTI_PARTY_AUTOCRACY: 3,
	EXCLUSIVE_DEMOCRACY: 4,
	MALE_DEMOCRACY: 5,
	ELECTORAL_DEMOCRACY: 6,
	FULL_DEMOCRACY: 7,
} as const;

export const regimeLabels = {
	0: `Non-Electoral Autocracy`,
	1: `One-Party Autocracy`,
	2: `Multi-Party Autocracy (Unelected Executive)`,
	3: `Multi-Party Autocracy`,
	4: `Exclusive Democracy`,
	5: `Male-Only Democracy`,
	6: `Electoral Democracy`,
	7: `Full Democracy`,
};

/** Map overlay patterns (see RegimePatterns): cross-hatch where no opposition may compete, single hatch where it may but the regime is still an autocracy. */
export const regimePatterns = {
	closed: `regime-closed-autocracy`,
	multiParty: `regime-multi-party-autocracy`,
} as const;

export const regimePatternIds: Record<number, string | undefined> = {
	0: regimePatterns.closed,
	1: regimePatterns.closed,
	2: regimePatterns.multiParty,
	3: regimePatterns.multiParty,
};

/** Fill for countries with no leader data at the selected date, and for unrated leaders. */
export const noDataColor = `rgb(229,231,235)`;

export const getRegimeByDate = (
	periods: RegimePeriodReturn[],
	country: string,
	date: Date,
) => {
	const year = date.getFullYear();
	return periods.find(
		(p) =>
			p.Country.name === country &&
			p.startYear <= year &&
			(p.endYear === null || year <= p.endYear),
	);
};

export const leanings = {
	NONE: 0,
	FAR_LEFT: 1,
	LEFT: 2,
	CENTER_LEFT: 3,
	CENTRIST: 4,
	CENTER_RIGHT: 5,
	RIGHT: 6,
	FAR_RIGHT: 7,
	/** No dataset rates this leader as left, center or right. */
	UNRATED: 10,
} as const;

export const leaningLabels = {
	0: `None`,
	1: `Far Left`,
	2: `Left`,
	3: `Center Left`,
	4: `Center`,
	5: `Center Right`,
	6: `Right`,
	7: `Far Right`,
	10: `Not Rated`,
};

export type MapKeyColorScheme = `default` | `inverted`;

export const getLeaningColors = (mapColorType: MapKeyColorScheme) => {
	const globalColors = {
		0: `rgb(100,100,100)`,
		1: `rgb(157,0,0)`,
		2: `rgb(215,17,27)`,
		3: `rgb(223,139,139)`,
		4: `rgb(203,200,146)`,
		5: `rgb(147,184,200)`,
		6: `rgb(28,133,196)`,
		7: `rgb(0,96,147)`,
		10: noDataColor,
	};
	const usaColors = {
		0: `rgb(100,100,100)`,
		7: `rgb(157,0,0)`,
		6: `rgb(215,17,27)`,
		5: `rgb(223,139,139)`,
		4: `rgb(203,200,146)`,
		3: `rgb(147,184,200)`,
		2: `rgb(28,133,196)`,
		1: `rgb(0,96,147)`,
		10: noDataColor,
	};
	return mapColorType === `default` ? globalColors : usaColors;
};

/** First year shown as left, center or right: the first year Brambor et al. rate. */
export const leaningStartYear = 1870;

const leftRightLeanings = new Set<number>([
	leanings.FAR_LEFT,
	leanings.LEFT,
	leanings.CENTER_LEFT,
	leanings.CENTRIST,
	leanings.CENTER_RIGHT,
	leanings.RIGHT,
	leanings.FAR_RIGHT,
]);

/** Leaders in office on a date. Left-right ratings are hidden before `leaningStartYear`, even for leaders whose term runs past it. */
export const getLeadersByDate = (leaders: LeaderReturn[], date: Date) => {
	const day = formatDateParam(date);
	const current = leaders.filter((x) => {
		const tookOffice = toDateKey(x.tookOffice);
		const leftOffice = x.leftOffice ? toDateKey(x.leftOffice) : "9999-12-31";
		return tookOffice <= day && day <= leftOffice;
	});
	if (date.getFullYear() >= leaningStartYear) return current;
	return current.map((x) =>
		leftRightLeanings.has(x.leaning)
			? {
					...x,
					leaning: leanings.UNRATED,
					leaningSource: `none`,
					leaningSourceUrl: null,
				}
			: x,
	);
};
