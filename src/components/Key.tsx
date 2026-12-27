import { getRouteApi } from "@tanstack/react-router";
import clsx from "clsx";
import { type ReactNode, useRef } from "react";
import Draggable from "react-draggable";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	type GovernmentType,
	getLeaningColors,
	governmentTypes,
	leaningLabels,
	leanings,
	noDataColor,
} from "~/data/types";

const route = getRouteApi("/");

/** The legend is the same on every date, so it lists every color and pattern the map can show. */
export const keyLeanings = [
	leanings.LEFT,
	leanings.CENTRIST,
	leanings.RIGHT,
	leanings.COLONIAL,
	leanings.UNRATED,
] as const;

export const keyGovernments: GovernmentType[] = [
	`democracy`,
	`autocracy`,
	`closedAutocracy`,
	`foreignRule`,
];

const swatchClass = `mr-2 h-5 w-3 flex-none transition duration-500 ease-in-out sm:h-8`;

const KeyHeading = ({ children }: { children: ReactNode }) => (
	<p className="mt-3 text-[10px] font-semibold tracking-wide text-gray-600 uppercase sm:text-xs">
		{children}
	</p>
);

const KeyRow = ({
	swatch,
	label,
	gapAbove = false,
}: {
	swatch: ReactNode;
	label: string;
	gapAbove?: boolean;
}) => (
	<div className={clsx(`flex items-center`, gapAbove ? `mt-3` : `mt-1`)}>
		{swatch}
		<p className="text-xs font-semibold text-black sm:text-sm">{label}</p>
	</div>
);

const ColorRow = ({
	color,
	label,
	gapAbove,
}: {
	color: string;
	label: string;
	gapAbove: boolean;
}) => (
	<KeyRow
		label={label}
		gapAbove={gapAbove}
		swatch={
			<div
				className={clsx(
					swatchClass,
					// Without an edge, this gray fades into the background.
					color === noDataColor && `ring-1 ring-gray-500 ring-inset`,
				)}
				style={{ backgroundColor: color }}
			/>
		}
	/>
);

export const Key = () => {
	const nodeRef = useRef<HTMLDivElement>(null);
	const { key, scheme } = route.useSearch();

	if (!key) return null;

	const colors = getLeaningColors(scheme);

	return (
		<Draggable
			nodeRef={nodeRef}
			bounds="parent"
			defaultClassNameDragged="cursor-grab"
			defaultClassNameDragging="cursor-grabbing"
		>
			<div
				ref={nodeRef}
				className="absolute bottom-8 left-0.5 rounded-lg p-2 md:bottom-16"
			>
				<KeyHeading>Leaning</KeyHeading>
				{keyLeanings.map((leaning) => (
					<ColorRow
						key={leaning}
						color={colors[leaning]}
						label={leaningLabels[leaning]}
						// Colonial and No Data aren't leanings, so they stand apart.
						gapAbove={leaning === leanings.COLONIAL}
					/>
				))}
				<KeyHeading>Government Type</KeyHeading>
				<svg className="absolute h-0 w-0" aria-hidden="true">
					<RegimePatterns idSuffix="-key" />
				</svg>
				{keyGovernments.map((type) => {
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
					);
				})}
			</div>
		</Draggable>
	);
};
