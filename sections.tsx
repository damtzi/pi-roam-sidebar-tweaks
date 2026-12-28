// The sidebar's sections that fold: Chats (the sessions in no project) and Pinned. Pi draws both as plain lists, so
// this puts a heading into each and marks the list folded; sidebar.css hides what a folded one holds, all but the
// session on screen. Each stays as the person left it, on this device. Were Pi's marks to go, nothing would show here
// and the lists would stay whole.

import { bool, type MessageData } from "@earendil-works/pi-roam/v1";
import {
	createPortal,
	KeyboardArrowDownIcon,
	plugin,
	useMessages,
	useMessageText,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { useEffect, useLayoutEffect, useState } from "react";
import { messages } from "./messages.ts";
import { tweaksPlugin } from "./plugin.ts";

const FoldedSections = plugin(tweaksPlugin.name).pageSlot<boolean>("folded-section", {
	initial: false,
	stored: { version: 1, schema: bool() },
});

type Section = {
	readonly id: "chats" | "pinned";
	readonly title: MessageData;
	/** What holds its rows, and one row. */
	readonly list: string;
	readonly row: string;
	/** Its heading's element in the list. */
	readonly tag: "li" | "div";
};

const SECTIONS: readonly Section[] = [
	{
		id: "pinned",
		title: messages.message("pinned"),
		list: "[data-coding-pinned] > :has(> [data-coding-pinned-label])",
		row: "[data-coding-pinned-item]",
		tag: "div",
	},
	{
		id: "chats",
		title: messages.message("chats"),
		list: "[data-coding-places] > [data-coding-level] > ul",
		row: ':scope > [data-coding-item-of="session"]',
		tag: "li",
	},
];

/** Where answers stream in. */
const TRANSCRIPT = "[data-transcript-scroller]";

type Found = { readonly list: HTMLElement; readonly place: HTMLElement; readonly count: number };

/** The page hold: a heading in every section shown. */
export function SectionsHold() {
	return SECTIONS.map((section) => <SectionHeading key={section.id} section={section} />);
}

function SectionHeading({ section }: { readonly section: Section }) {
	const found = useSection(section);
	const [folded, setFolded] = usePageSlot(FoldedSections, section.id);
	const list = found?.list;
	useLayoutEffect(() => {
		if (list === undefined || !folded) return;
		list.setAttribute("data-tweaks-folded", "");
		return () => list.removeAttribute("data-tweaks-folded");
	}, [list, folded]);
	if (found === undefined) return null;
	return createPortal(
		<Heading count={found.count} folded={folded} onFold={setFolded} title={section.title} />,
		found.place,
	);
}

function Heading({
	title,
	count,
	folded,
	onFold,
}: {
	readonly title: MessageData;
	readonly count: number;
	readonly folded: boolean;
	readonly onFold: (folded: boolean) => void;
}) {
	const { locale } = useMessages(messages);
	const text = useMessageText();
	return (
		<button aria-expanded={!folded} data-tweaks-heading="" onClick={() => onFold(!folded)} type="button">
			<span>{text(title)}</span>
			<span data-tweaks-line="" />
			{folded ? <span data-tweaks-count="">{count.toLocaleString(locale)}</span> : null}
			<KeyboardArrowDownIcon />
		</button>
	);
}

/** The section's list and its heading's place there; `undefined` while it has no rows. */
function useSection({ id, list, row, tag }: Section): Found | undefined {
	const [found, setFound] = useState<Found>();
	useEffect(() => {
		const place = document.createElement(tag);
		place.setAttribute("data-tweaks-section", id);
		let shown: Found | undefined;
		const look = () => {
			const at = document.querySelector<HTMLElement>(list);
			const rows = at?.querySelectorAll(row);
			const first = rows?.[0];
			let next: Found | undefined;
			if (at !== null && rows !== undefined && first !== undefined) {
				next = { list: at, place, count: rows.length };
				// Before its first row, where Tab comes to it first. Pi's own rows are never moved.
				const before = tag === "li" ? first : at.firstChild;
				if (place.parentElement !== at) at.insertBefore(place, before);
			} else place.remove();
			if (next?.list === shown?.list && next?.count === shown?.count) return;
			shown = next;
			setFound(next);
		};
		// At once, before the page is painted: a heading never shows late. A streaming answer changes no section.
		const observer = new MutationObserver((records) => {
			if (records.some(({ target }) => !(target instanceof Element && target.closest(TRANSCRIPT)))) look();
		});
		observer.observe(document.body, { childList: true, subtree: true });
		look();
		return () => {
			observer.disconnect();
			place.remove();
		};
	}, [id, list, row, tag]);
	return found;
}
