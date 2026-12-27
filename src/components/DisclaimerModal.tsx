import {
	Description,
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import {
	BookOpenIcon,
	EnvelopeIcon,
	ExclamationTriangleIcon,
	LightBulbIcon,
} from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { leaningStartYear, sources } from "~/data/types";

const route = getRouteApi("/");

const leaningSources = [
	sources.huberStephens,
	sources.wiesehomeier,
	sources.kas,
	sources.herre,
	sources.brambor,
	sources.dpi,
	sources.bti,
	sources.cidob,
	sources.encyclopedia,
	sources.newWorld,
	sources.wikipedia,
];

const SourceList = ({
	title,
	items,
}: {
	title: string;
	items: readonly { name: string; url: string }[];
}) => (
	<div className="mb-2">
		<h4 className="font-semibold">{title}</h4>
		<ul className="list-disc pl-5">
			{items.map(({ name, url }) => (
				<li key={url}>
					<a
						className="font-medium text-red-600 hover:underline"
						href={url}
						target="_blank"
						rel="noreferrer"
					>
						{name}
					</a>
				</li>
			))}
		</ul>
	</div>
);

export const DisclaimerModal = () => {
	const { disclaimerModal } = route.useSearch();
	const navigate = useNavigate();

	return (
		<Transition appear show={disclaimerModal}>
			<Dialog
				onClose={() =>
					navigate({
						from: "/",
						search: (prev) => ({ ...prev, disclaimerModal: false }),
					})
				}
				className="fixed top-0 left-0 z-40 h-full w-full overflow-x-hidden overflow-y-auto text-gray-800"
			>
				<TransitionChild
					as="div"
					enter="ease-out duration-300"
					enterFrom="opacity-0"
					enterTo="opacity-100"
					leave="ease-in duration-200"
					leaveFrom="opacity-100"
					leaveTo="opacity-0"
					className="fixed inset-0 bg-black/75"
					aria-hidden="true"
				/>

				<TransitionChild
					as="div"
					enter="ease-out duration-300"
					enterFrom="opacity-0 scale-95"
					enterTo="opacity-100 scale-100"
					leave="ease-in duration-200"
					leaveFrom="opacity-100 scale-100"
					leaveTo="opacity-0 scale-95"
					className="relative mx-auto flex h-full w-full max-w-3xl items-center px-2 py-14"
				>
					<DialogPanel className="relative flex max-h-full w-full flex-col overflow-hidden rounded border-none bg-gray-100">
						<div className="flex shrink-0 items-center justify-between rounded-t border-b border-gray-300 p-4">
							<DialogTitle className="text-2xl font-bold">
								Map Explanation
							</DialogTitle>
						</div>
						<div className="relative flex-auto overflow-y-auto p-4">
							<div className="mb-2 flex items-center">
								<ExclamationTriangleIcon className="mr-2 h-5 w-5 text-red-700" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Disclaimer
								</DialogTitle>
							</div>
							<Description className="mb-2">
								This is meant to be a fun, quick way to visualize the political
								history of Latin America. Reducing every president and political
								party to a single left-right axis is inherently oversimplistic
								and highly subjective.
							</Description>
							<div className="mb-2 flex items-center">
								<LightBulbIcon className="mr-2 h-5 w-5 text-orange-400" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Methodology
								</DialogTitle>
							</div>
							<Description className="mb-2">
								Colors show each leader&#39;s political leaning: left, center or
								right. Colonies have their own color, unless they had a named
								leader with a rating. Most ratings come straight from published
								sources, and some are my own reading of the linked page. Some
								rate the leader and others rate the leader&#39;s party. Where no
								dataset has a rating, I use the political position on the
								Wikipedia page of the leader or their party, or a published
								report or biography. If those give none either, the leader is
								marked &#34;No Data&#34; and shown in gray.
							</Description>
							<Description className="mb-2">
								Patterns show the type of government. Democracies have no
								pattern. A single set of stripes means an autocracy where
								opposition parties can compete in elections, and crossed stripes
								(&#34;Closed Autocracy&#34;) mean there is only one party or no
								elections at all. Dots mean foreign rule: a colony or an
								occupied country. The data panel also says when a government was
								a monarchy or &#34;Military-Backed&#34;, which means the
								leader&#39;s power rested on armed force and includes civilians
								who came to power through a coup or rebellion. LIED rates each
								year as it stood on December 31, so leaders who left during a
								year keep the rating from the year before. A military ruler
								keeps it until an elected successor takes over. Puerto Rico uses
								the United States&#39; ratings since it came under US rule.
								Mexico shows Emperor Maximilian from 1864 to 1867, because he
								held the capital and the major cities, although Benito Juárez
								never gave up the presidency. Uruguay shows Manuel Oribe from
								1843 to 1851, because he held nearly the whole country except
								Montevideo. Haiti was split in two from 1807 to 1820, and the
								map follows V-Dem in showing the presidents of the southern
								republic. Panama uses Colombia&#39;s ratings until it separated
								in 1903. In 1821 and 1822 El Salvador, Honduras, Nicaragua and
								Costa Rica use Guatemala&#39;s government type, and Uruguay uses
								Argentina&#39;s in 1814, because they were governed from there.
								LIED skips a few early years, so there the government type is my
								own reading of its criteria, and the link shows the page it
								rests on: the Central American federation (1823 to 1839), Gran
								Colombia (1821 to 1829) and Uruguay (1815 to 1824).
							</Description>
							<Description className="mb-2">
								This gets harder and more absurd the farther back in time you
								go. The oldest political parties often switched ideologies and
								priorities, and today&#39;s left-right spectrum is only vaguely
								applicable to the 1800s. The datasets used here start in{" "}
								{leaningStartYear}. For earlier leaders I mostly use Wikipedia
								pages about the leaders and parties of that era, and some are
								gray. In the 1800s, liberals who fought the Conservatives or the
								Church count as left.
							</Description>
							<Description className="mb-2">
								Where a page describes what a leader did but doesn&#39;t name a
								side, I ask one question: did they mostly protect the values and
								powers of their own time, such as the Church, the crown, big
								landowners or slavery, or mostly bring in new ones? Protecting
								them counts as right, changing them counts as left, and a mix of
								both counts as center. A few groups follow a rule instead. Royal
								governors count as right, because the word first meant
								supporters of the king. US officials who ran an occupied country
								follow the president who sent them. Interim leaders and juntas
								follow the government they served or were tied to. Neutral
								caretakers count as center. These are my own inferences, and the
								link shows the page each one rests on.
							</Description>
							<Description className="mb-2">
								In short, please do not take this map as any sort of
								authoritative reference, because the whole concept itself is
								inherently flawed! I made it to be a quick reference and fun
								visualization, nothing more.
							</Description>
							<div className="mb-2 flex items-center">
								<BookOpenIcon className="mr-2 h-5 w-5 text-green-700" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Sources
								</DialogTitle>
							</div>
							<SourceList title="Political leaning" items={leaningSources} />
							<SourceList
								title="Government type"
								items={[sources.lied, sources.vdem]}
							/>
							<Description className="mb-2">
								Leaders&#39; names, parties and dates in office come from
								Wikipedia. The small link icons next to a country&#39;s data
								open the source for that rating. For a few early colonial and
								Mexican Empire years that V-Dem does not cover, that is a
								Wikipedia page.
							</Description>
							<div className="mb-2 flex items-center">
								<EnvelopeIcon className="mr-2 h-5 w-5 text-blue-600" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Contact Me
								</DialogTitle>
							</div>
							<Description className="mb-2">
								If you notice any errors in the data or any other bugs, or just
								have a comment, I would love to hear from you! You can contact
								me{` `}
								<a
									className="font-medium text-red-600 hover:underline"
									href="https://www.caleblovell.com/contact"
									target="_blank"
									rel="noreferrer"
								>
									through my website
								</a>
								, or on my social media listed below.
							</Description>
						</div>
						<div className="flex shrink-0 flex-wrap items-center justify-end rounded-b border-t border-gray-300 p-4">
							<button
								type="button"
								onClick={() =>
									navigate({
										from: "/",
										search: (prev) => ({ ...prev, disclaimerModal: false }),
									})
								}
								className="flex items-center rounded bg-gray-800 px-6 py-2.5 text-xs leading-tight font-medium text-white uppercase transition duration-150 ease-in-out hover:scale-105 hover:bg-gray-900 focus:border-gray-800 focus:ring-2 focus:ring-gray-800 focus:ring-offset-2 focus:outline-none active:bg-gray-800"
							>
								Close
							</button>
						</div>
					</DialogPanel>
				</TransitionChild>
			</Dialog>
		</Transition>
	);
};
