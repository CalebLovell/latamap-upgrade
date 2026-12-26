import { getRouteApi } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import Draggable from "react-draggable";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	getLeadersByDate,
	getLeaningColors,
	leaningLabels,
	leanings,
	noDataColor,
	regimePatterns,
} from "~/data/types";
import { parseDateParam } from "~/utils/date";

const route = getRouteApi("/");

/** Legend rows for government types; see regimePatternIds for which LIED categories get which pattern. */
export const keyRegimes = [
	{ pattern: null, label: `Democracy` },
	{ pattern: regimePatterns.multiParty, label: `Autocracy` },
	{ pattern: regimePatterns.closed, label: `Closed Autocracy` },
	{ pattern: regimePatterns.noData, label: `No Data` },
] as const;

/** Leanings always in the legend. "None" covers a handful of leaders, so it is listed only on dates when the map shows it. */
export const keyLeanings = [
	leanings.LEFT,
	leanings.CENTRIST,
	leanings.RIGHT,
] as const;

const swatchClass = `mr-2 h-5 w-3 flex-none transition duration-500 ease-in-out sm:h-8`;

const KeyHeading = ({ children }: { children: ReactNode }) => (
	<p className="mt-3 text-[10px] font-semibold tracking-wide text-gray-600 uppercase sm:text-xs">
		{children}
	</p>
);

const KeyRow = ({ swatch, label }: { swatch: ReactNode; label: string }) => (
	<div className="mt-1 flex items-center">
		{swatch}
		<p className="text-xs font-semibold text-black sm:text-sm">{label}</p>
	</div>
);

const ColorRow = ({ color, label }: { color: string; label: string }) => (
	<KeyRow
		label={label}
		swatch={<div className={swatchClass} style={{ backgroundColor: color }} />}
	/>
);

export const Key = () => {
	const nodeRef = useRef<HTMLDivElement>(null);
	const { key, scheme, date } = route.useSearch();
	const { leaders } = route.useLoaderData();

	if (!key) return null;

	const colors = getLeaningColors(scheme);
	const showNone = getLeadersByDate(leaders, parseDateParam(date)).some(
		(x) => x.leaning === leanings.NONE,
	);

	return (
		<Draggable
			nodeRef={nodeRef}
			bounds="parent"
			defaultClassNameDragged="cursor-grab"
			defaultClassNameDragging="cursor-grabbing"
		>
			<div
				ref={nodeRef}
				className="absolute bottom-4 left-0.5 rounded-lg p-2 md:bottom-16"
			>
				<KeyHeading>Leaning</KeyHeading>
				{keyLeanings.map((leaning) => (
					<ColorRow
						key={leaning}
						color={colors[leaning]}
						label={leaningLabels[leaning]}
					/>
				))}
				{showNone ? (
					<ColorRow
						color={colors[leanings.NONE]}
						label={leaningLabels[leanings.NONE]}
					/>
				) : null}
				<ColorRow color={noDataColor} label="No Data" />
				<KeyHeading>Government</KeyHeading>
				<svg className="absolute h-0 w-0" aria-hidden="true">
					<RegimePatterns idSuffix="-key" />
				</svg>
				{keyRegimes.map(({ pattern, label }) => (
					<KeyRow
						key={label}
						label={label}
						swatch={
							<svg
								className={swatchClass}
								aria-hidden="true"
								data-testid={`regime-swatch-${pattern ?? "none"}`}
							>
								<rect width="100%" height="100%" fill="rgb(160,160,160)" />
								{pattern ? (
									<rect
										width="100%"
										height="100%"
										fill={`url(#${pattern}-key)`}
									/>
								) : null}
							</svg>
						}
					/>
				))}
			</div>
		</Draggable>
	);
};
