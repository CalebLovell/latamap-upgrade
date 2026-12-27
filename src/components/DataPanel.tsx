import {
	ArrowTopRightOnSquareIcon,
	BuildingLibraryIcon,
	CalendarDaysIcon,
	ScaleIcon,
	UserCircleIcon,
	UserGroupIcon,
} from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import {
	type ComponentProps,
	type ComponentType,
	type ReactNode,
	useRef,
} from "react";
import Draggable from "react-draggable";
import {
	getGovernment,
	getLeadersByDate,
	getRulerSource,
	getSource,
	leaningLabels,
	leanings,
} from "~/data/types";
import { formatDateParam, parseDateParam } from "~/routes/index";
import { toCalendarDate, toDateKey } from "~/utils/date";

const route = getRouteApi("/");

/** Icon link to where a value comes from. Renders nothing for values without a source page. */
const SourceLink = ({
	source,
	url,
}: {
	source: string;
	url: string | null;
}) => {
	const { shortName, url: fallbackUrl } = getSource(source);
	const href = url ?? fallbackUrl;
	if (!href) return null;
	const label = `Source: ${shortName}`;
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			title={label}
			aria-label={`${label}, opens in a new tab`}
			className="relative flex-none text-gray-400 before:absolute before:-inset-x-2 before:-inset-y-1 hover:text-gray-600"
		>
			<ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden="true" />
		</a>
	);
};

/** One line of the panel: icon, value, and a source link if the value has one. */
const Row = ({
	icon: Icon,
	label,
	className = `text-gray-800`,
	source,
	children,
}: {
	icon: ComponentType<ComponentProps<"svg">>;
	label: string;
	className?: string;
	source?: ReactNode;
	children: ReactNode;
}) => (
	<div className="flex w-full flex-none items-center gap-x-1">
		<dt className="flex-none">
			<span className="sr-only">{label}</span>
			<Icon className="h-5 w-4 text-gray-600" aria-hidden="true" />
		</dt>
		<dd
			className={`flex min-w-0 flex-1 items-center justify-between gap-x-1 text-xs leading-tight md:text-sm ${className}`}
		>
			<span className="min-w-0">{children}</span>
			{source}
		</dd>
	</div>
);

const formatDate = (date: Date | undefined) =>
	date ? format(toCalendarDate(date), `MMM d, yyyy`) : undefined;

export const DataPanel = () => {
	const nodeRef = useRef<HTMLDivElement>(null);
	const {
		panel,
		date: dateParam,
		country: selectedCountry,
	} = route.useSearch();
	const navigate = useNavigate();
	const { leaders, regimePeriods } = route.useLoaderData();
	const date = parseDateParam(dateParam);
	const leadersByDate = getLeadersByDate(leaders, date);
	const leader = leadersByDate?.find((x) => x.Country.name === selectedCountry);
	const { regime, label: government } = getGovernment(
		regimePeriods,
		selectedCountry,
		date,
		leader,
	);

	const rulerSource = getRulerSource(leader);
	// A colony's leaning is that it was a colony, so both lines share a source.
	const leaningSource =
		leader?.leaning === leanings.COLONIAL && rulerSource
			? rulerSource
			: {
					source: leader?.leaningSource ?? `none`,
					url: leader?.leaningSourceUrl ?? null,
				};

	const country = selectedCountry ? selectedCountry : `Select a Country`;
	const name = leader?.name ? leader?.name : `-`;
	const party = leader?.party ? leader?.party : `-`;
	const leaning =
		leader?.leaning != null
			? leaningLabels[leader.leaning as keyof typeof leaningLabels]
			: `-`;
	const inOffice = `${leader?.tookOffice ? formatDate(leader?.tookOffice) : ``} - ${
		leader?.leftOffice
			? formatDate(leader?.leftOffice)
			: leader?.leftOffice === null
				? `Current`
				: ``
	}`;

	const clearData = () => {
		navigate({
			from: "/",
			search: (prev) => ({
				...prev,
				country: "United States of America",
				date: formatDateParam(new Date()),
			}),
		});
	};

	if (!panel) return null;
	return (
		<Draggable
			nodeRef={nodeRef}
			bounds="parent"
			defaultClassNameDragged="cursor-grab"
			defaultClassNameDragging="cursor-grabbing"
			cancel="button, a"
		>
			<div
				ref={nodeRef}
				className="absolute top-2 right-2 w-40 rounded-lg border border-gray-300 bg-white md:top-8 md:right-8 md:w-60"
			>
				<dl className="flex flex-col">
					<div className="relative flex-auto p-1 md:p-2">
						<dt className="truncate text-center text-xs leading-tight font-semibold text-gray-900 md:text-base md:whitespace-normal">
							{country}
						</dt>
					</div>

					{leader?.name ? (
						<>
							<div className="space-y-0 border-y border-gray-300 p-1 md:space-y-1 md:p-2">
								<Row
									icon={UserCircleIcon}
									label="Leader"
									className="font-medium text-gray-900"
								>
									{name}
								</Row>
								<Row
									icon={CalendarDaysIcon}
									label="Time in Office"
									className="text-gray-500 italic"
								>
									<time
										dateTime={
											leader.tookOffice
												? toDateKey(leader.tookOffice)
												: undefined
										}
									>
										{inOffice}
									</time>
								</Row>
								<Row icon={UserGroupIcon} label="Political Party">
									{party}
								</Row>
								<Row
									icon={ScaleIcon}
									label="Political Leaning"
									source={<SourceLink {...leaningSource} />}
								>
									{leaning}
								</Row>
								<Row
									icon={BuildingLibraryIcon}
									label="Regime Type"
									source={
										<span className="flex flex-none gap-x-1">
											{rulerSource ? <SourceLink {...rulerSource} /> : null}
											{regime ? (
												<SourceLink
													source={regime.source}
													url={regime.sourceUrl}
												/>
											) : null}
										</span>
									}
								>
									{government}
								</Row>
							</div>

							<div className="relative flex-auto p-1 md:p-2">
								<button
									type="button"
									onClick={clearData}
									className="w-full rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-gray-900 shadow-sm ring-1 ring-gray-300 ring-inset hover:bg-gray-50 active:scale-95"
								>
									Clear
								</button>
							</div>
						</>
					) : null}
				</dl>
			</div>
		</Draggable>
	);
};
