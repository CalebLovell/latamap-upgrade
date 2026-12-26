import { getRouteApi } from "@tanstack/react-router";
import { useRef } from "react";
import Draggable from "react-draggable";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	getLeaningColors,
	leaningLabels,
	leanings,
	noDataColor,
	regimePatterns,
} from "~/data/types";

const route = getRouteApi("/");

/** Legend rows for the autocracy hatching; see regimePatternIds for which LIED categories get which. */
export const keyRegimes = [
	{ pattern: regimePatterns.multiParty, label: `Multi-Party Autocracy` },
	{
		pattern: regimePatterns.closed,
		label: `One-Party / No-Election Autocracy`,
	},
] as const;

/** Leanings the data uses, in legend order ("None" last). */
export const keyLeanings = [
	leanings.LEFT,
	leanings.CENTRIST,
	leanings.RIGHT,
	leanings.MILITARY,
	leanings.MONARCHY,
	leanings.NONE,
] as const;

const swatchClass = `mr-2 h-6 w-1.5 flex-none transition duration-500 ease-in-out sm:h-10`;
const labelClass = `font-semibold text-black text-xs sm:text-sm`;

export const Key = () => {
	const nodeRef = useRef<HTMLDivElement>(null);
	const { key, scheme } = route.useSearch();

	const colors = getLeaningColors(scheme);

	if (!key) return null;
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
				{keyLeanings.map((leaning) => (
					<div key={leaning} className="mt-1 flex items-center">
						<div
							className={swatchClass}
							style={{ backgroundColor: colors[leaning] }}
						/>
						<p className={labelClass}>{leaningLabels[leaning]}</p>
					</div>
				))}
				<div className="mt-2 border-t border-gray-300 pt-1">
					<svg className="absolute h-0 w-0" aria-hidden="true">
						<RegimePatterns idSuffix="-key" />
					</svg>
					{keyRegimes.map(({ pattern, label }) => (
						<div key={pattern} className="mt-1 flex items-center">
							<svg
								className="mr-2 h-6 w-3 flex-none sm:h-10"
								aria-hidden="true"
								data-testid={`regime-swatch-${pattern}`}
							>
								<rect width="100%" height="100%" fill="rgb(160,160,160)" />
								<rect
									width="100%"
									height="100%"
									fill={`url(#${pattern}-key)`}
								/>
							</svg>
							<p className={labelClass}>{label}</p>
						</div>
					))}
					<div className="mt-1 flex items-center">
						<div
							className={swatchClass}
							style={{ backgroundColor: noDataColor }}
						/>
						<p className={labelClass}>Not Rated / No Data</p>
					</div>
				</div>
			</div>
		</Draggable>
	);
};
