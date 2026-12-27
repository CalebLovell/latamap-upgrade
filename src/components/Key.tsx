import { getRouteApi } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import Draggable from "react-draggable";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	colonialColor,
	type GovernmentType,
	getGovernment,
	getLeadersByDate,
	getLeaningColors,
	governmentTypes,
	leaningLabels,
	leanings,
	noDataColor,
} from "~/data/types";
import { parseDateParam } from "~/utils/date";

const route = getRouteApi("/");

/** Government types always in the legend. The rest are listed only on dates when the map shows them. */
export const keyGovernments: GovernmentType[] = [
	`democracy`,
	`autocracy`,
	`closedAutocracy`,
];

const occasionalGovernments: GovernmentType[] = [`colonial`, `foreignRule`];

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
	const { leaders, regimePeriods } = route.useLoaderData();

	if (!key) return null;

	const colors = getLeaningColors(scheme);
	const day = parseDateParam(date);
	const inOffice = getLeadersByDate(leaders, day);
	const showNone = inOffice.some((x) => x.leaning === leanings.NONE);
	const onMap = new Set(
		inOffice.map(
			(x) => getGovernment(regimePeriods, x.Country.name, day, x).type,
		),
	);
	const governments = [
		...keyGovernments,
		...occasionalGovernments.filter((type) => onMap.has(type)),
	];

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
				{governments.map((type) => {
					const { label, pattern } = governmentTypes[type];
					return (
						<KeyRow
							key={label}
							label={label}
							swatch={
								<svg
									className={swatchClass}
									aria-hidden="true"
									data-testid={`government-swatch-${type}`}
								>
									<rect
										width="100%"
										height="100%"
										fill={
											type === `colonial` ? colonialColor : `rgb(160,160,160)`
										}
									/>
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
					);
				})}
			</div>
		</Draggable>
	);
};
