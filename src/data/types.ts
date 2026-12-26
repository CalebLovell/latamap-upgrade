import { formatDateParam, toDateKey } from "~/utils/date";

export type LeaderReturn = {
	name: string;
	party: string;
	leaning: number;
	leaningSource: string;
	leaningSourceUrl: string | null;
	rulerType: string | null;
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
	rulerType?: RulerType;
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

/** Who coded a value. Every leaning and regime row names one of these. Herre, Brambor and DPI code economic policy; Huber & Stephens, Wiesehomeier and KAS code politics overall. */
export const sources = {
	herre: {
		name: `Herre (2023), Global Leader Ideology`,
		shortName: `Herre 2023`,
		url: `https://doi.org/10.1017/S0007123422000217`,
	},
	brambor: {
		name: `Brambor, Lindvall & Stjernquist (2017), Ideology of Heads of Government`,
		shortName: `Brambor et al. 2017`,
		url: `https://heads-of-government.github.io`,
	},
	huberStephens: {
		name: `Huber & Stephens (2012), Latin America and the Caribbean Political Dataset`,
		shortName: `Huber & Stephens 2012`,
		url: `https://huberandstephens.web.unc.edu/common-works/data/`,
	},
	wiesehomeier: {
		name: `Wiesehomeier, expert surveys of Latin American presidents and parties (2006, 2015)`,
		shortName: `Wiesehomeier expert survey`,
		url: `https://wiesehomeier.net/prepps/previous-rounds/`,
	},
	kas: {
		name: `Konrad Adenauer Foundation (2026), Latin America's Party Landscape Shifts to the Right`,
		shortName: `Konrad Adenauer Foundation 2026`,
		url: `https://www.kas.de/en/web/auslandsinformationen/artikel/detail/-/content/latin-america-s-party-landscape-shifts-to-the-right`,
	},
	dpi: {
		name: `Database of Political Institutions 2023`,
		shortName: `DPI 2023`,
		url: `https://data.iadb.org/dataset/the-database-of-political-institutions-dpi-2023`,
	},
	lied: {
		name: `Lexical Index of Electoral Democracy (LIED)`,
		shortName: `LIED`,
		url: `https://doi.org/10.1177/0010414015581050`,
	},
	vdem: {
		name: `Varieties of Democracy (V-Dem), version 16`,
		shortName: `V-Dem`,
		url: `https://www.v-dem.net/data/the-v-dem-dataset/`,
	},
	wikipedia: {
		name: `Wikipedia, political position on the page of the leader or their party`,
		shortName: `Wikipedia`,
		url: `https://en.wikipedia.org`,
	},
	latamap: {
		name: `Latamap`,
		shortName: `Wikipedia`,
		url: null,
	},
	none: {
		name: `No published rating`,
		shortName: `No published rating`,
		url: null,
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

/** Map overlay patterns (see RegimePatterns): cross-hatch where no opposition may compete, single hatch where it may but the regime is still an autocracy. Democracies, and places with no regime data, get no pattern. */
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

/** Who held power during a leader's term, coded from V-Dem by research/scripts/easy_gains.py. LIED only measures elections, so this is shown next to it. */
export const rulerTypes = {
	military: `Military-Backed`,
	monarchy: `Monarchy`,
	spanishColony: `Spanish Colony`,
	portugueseColony: `Portuguese Colony`,
	frenchColony: `French Colony`,
	haitianRule: `Haitian Rule`,
	usOccupation: `US Occupation`,
	foreignOccupation: `Foreign Occupation`,
} as const;

export type RulerType = keyof typeof rulerTypes;

/** The leader's ruler type, if any. Shown next to every LIED category, democracies included: LIED is coded per year, so both can apply in a military ruler's last year. */
export const getRulerLabel = (leader: LeaderReturn | undefined) =>
	leader?.rulerType && leader.rulerType in rulerTypes
		? rulerTypes[leader.rulerType as RulerType]
		: undefined;

const guatemalaColony = `https://en.wikipedia.org/wiki/Captaincy_General_of_Guatemala`;
const mexicanRule = `https://en.wikipedia.org/wiki/Central_America_under_Mexican_rule`;
const rioDeLaPlata = `https://en.wikipedia.org/wiki/Viceroyalty_of_the_R%C3%ADo_de_la_Plata`;

/** Wikipedia pages behind ruler types V-Dem does not back: it does not cover these countries at the time, only the larger territory they belonged to. */
export const rulerSourcePages: Record<
	string,
	Partial<Record<RulerType, string>>
> = {
	Bolivia: { spanishColony: rioDeLaPlata },
	"Costa Rica": { spanishColony: guatemalaColony, monarchy: mexicanRule },
	Ecuador: {
		spanishColony: `https://en.wikipedia.org/wiki/Viceroyalty_of_New_Granada`,
	},
	"El Salvador": { spanishColony: guatemalaColony, monarchy: mexicanRule },
	Guatemala: { monarchy: mexicanRule },
	Honduras: { spanishColony: guatemalaColony, monarchy: mexicanRule },
	Nicaragua: { spanishColony: guatemalaColony, monarchy: mexicanRule },
	Paraguay: { spanishColony: rioDeLaPlata },
	"Puerto Rico": {
		spanishColony: `https://en.wikipedia.org/wiki/Captaincy_General_of_Puerto_Rico`,
	},
	Uruguay: { spanishColony: rioDeLaPlata },
};

/** Where the leader's ruler type comes from: V-Dem, unless a page is listed above. */
export const getRulerSource = (leader: LeaderReturn | undefined) => {
	if (!leader || !getRulerLabel(leader)) return undefined;
	const url =
		rulerSourcePages[leader.Country.name]?.[leader.rulerType as RulerType];
	return url ? { source: `latamap`, url } : { source: `vdem`, url: null };
};

/** Government type to show: the ruler type and the LIED category, whichever exist. */
export const getGovernmentLabel = (
	regime: RegimePeriodReturn | undefined,
	leader: LeaderReturn | undefined,
) =>
	[
		getRulerLabel(leader),
		regime && regimeLabels[regime.regime as keyof typeof regimeLabels],
	]
		.filter(Boolean)
		.join(`, `) || `No Data`;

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

/** First year datasets rate leaders as left, center or right (Brambor et al.). Before it, only ratings from Wikipedia pages about parties of that era are shown. */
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

/** Leaders in office on a date. Before `leaningStartYear`, left-right ratings from datasets are hidden, even for leaders whose term runs past it. */
export const getLeadersByDate = (leaders: LeaderReturn[], date: Date) => {
	const day = formatDateParam(date);
	const current = leaders.filter((x) => {
		const tookOffice = toDateKey(x.tookOffice);
		const leftOffice = x.leftOffice ? toDateKey(x.leftOffice) : "9999-12-31";
		return tookOffice <= day && day <= leftOffice;
	});
	if (date.getFullYear() >= leaningStartYear) return current;
	return current.map((x) =>
		leftRightLeanings.has(x.leaning) && x.leaningSource !== `wikipedia`
			? {
					...x,
					leaning: leanings.UNRATED,
					leaningSource: `none`,
					leaningSourceUrl: null,
				}
			: x,
	);
};
