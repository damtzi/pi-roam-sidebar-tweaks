// The servers of This device's `~/.config/pi/mcp.json`, under the switches of the mcp.json settings. Pi's own part lists
// servers only inside a session. It offers no place for more rows, so this finds the part by its `data-mcp-files-note`
// mark and draws into an element added at its end; were the mark to go, nothing would show and nothing else would break.
// The file is read as the person (`Files`, their Use of the machine), each time the settings open.

import { BACKGROUND_CONTEXT, PI_WORKSPACE, withAbortSignal } from "@earendil-works/pi-roam/v1";
import { type MachineId, ThisDevice } from "@earendil-works/pi-roam/v1/environments";
import { Files } from "@earendil-works/pi-roam/v1/files";
import {
	createPortal,
	RowHeading,
	RowList,
	RowNote,
	TextRow,
	useHeld,
	useMessages,
	useThings,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { useEffect, useState } from "react";
import { type ListedServer, listedServers } from "./machine-servers.ts";
import { messages } from "./messages.ts";

/** Pi's settings part, and what it shows only inside a session: its own list or a line in place of it. */
const PART = "[data-mcp-files-note]";
const OWN_LIST = "[data-mcp-files-places], [data-mcp-files-state]";

/** The page hold: the list in every mcp.json settings part shown outside a session. */
export function McpListHold() {
	const [places, setPlaces] = useState<readonly HTMLElement[]>(NO_PLACES);
	useEffect(() => {
		const added = new Map<Element, HTMLElement>();
		const look = () => {
			const parts = new Set<Element>();
			for (const note of document.querySelectorAll(PART)) {
				const part = note.parentElement;
				if (part !== null && part.querySelector(OWN_LIST) === null) parts.add(part);
			}
			let changed = false;
			for (const [part, place] of added) {
				if (parts.has(part) && place.parentElement === part) continue;
				place.remove();
				added.delete(part);
				changed = true;
			}
			for (const part of parts) {
				if (added.has(part)) continue;
				const place = document.createElement("div");
				part.append(place);
				added.set(part, place);
				changed = true;
			}
			if (changed) setPlaces([...added.values()]);
		};
		// At most one look per frame, however much the page changes (a streaming answer).
		let frame: number | undefined;
		const observer = new MutationObserver(() => {
			frame ??= requestAnimationFrame(() => {
				frame = undefined;
				look();
			});
		});
		observer.observe(document.body, { childList: true, subtree: true });
		look();
		return () => {
			observer.disconnect();
			if (frame !== undefined) cancelAnimationFrame(frame);
			for (const place of added.values()) place.remove();
		};
	}, []);
	return places.map((place, index) => createPortal(<MachineServers />, place, String(index)));
}

const NO_PLACES: readonly HTMLElement[] = [];

/** What reading the file came to. */
type Read =
	| { readonly kind: "reading" }
	| { readonly kind: "missing" }
	| { readonly kind: "unreadable" }
	| { readonly kind: "read"; readonly servers: readonly ListedServer[] };

/** The list: a row per server, or a line saying why there is none. */
function MachineServers() {
	const { t } = useMessages(messages);
	const read = useMachineFile();
	if (read === undefined) return null;
	return (
		<div data-tweaks-mcp-servers="">
			<RowHeading>{t("servers")}</RowHeading>
			{read.kind !== "read" ? (
				<RowNote>{t(read.kind)}</RowNote>
			) : read.servers.length === 0 ? (
				<RowNote>{t("none")}</RowNote>
			) : (
				<RowList>
					{read.servers.map(({ name, line, off }) => (
						<TextRow
							empty=""
							key={name}
							text={[name, line, off ? t("off") : ""].filter((part) => part !== "").join(" · ")}
							whole
						/>
					))}
				</RowList>
			)}
		</div>
	);
}

/** The machine's file, read once per mount; `undefined` for a reader with no access to This device's files. */
function useMachineFile(): Read | undefined {
	const pi = useWorkspace(PI_WORKSPACE, INFO);
	const info = pi.kind === "ready" ? pi.held.data.info : undefined;
	const workspace = info?.present === true ? info.workspace : PI_WORKSPACE;
	const devices = useThings(workspace, { kind: ThisDevice });
	// This device implements the machine interface: its thing's id is a machine's, which the row types as its kind.
	const machine = devices.kind === "ready" ? (devices.rows[0]?.thing as MachineId | undefined) : undefined;
	const hold = useHeld(Files, machine === undefined ? undefined : { workspace, machine }, HOME);
	const files = hold.kind === "ready" ? hold.held.plain : undefined;
	const found = hold.kind === "ready" ? hold.held.data.home : undefined;
	const home = found?.kind === "found" ? found.home : undefined;
	const [read, setRead] = useState<Read>(READING);
	useEffect(() => {
		if (files === undefined || home === undefined) return;
		const abort = new AbortController();
		const context = withAbortSignal(abort.signal, BACKGROUND_CONTEXT);
		files.read({ path: `${home}/.config/pi/mcp.json` }, context).then(
			(content) => {
				if (abort.signal.aborted) return;
				const servers = content.kind === "text" ? listedServers(content.text) : undefined;
				setRead(servers === undefined ? { kind: "unreadable" } : { kind: "read", servers });
			},
			() => {
				if (!abort.signal.aborted) setRead({ kind: "missing" });
			},
		);
		return () => abort.abort();
	}, [files, home]);
	return hold.kind === "unavailable" || hold.kind === "failed" || found?.kind === "failed" ? undefined : read;
}

const READING: Read = { kind: "reading" };
const INFO = ["info"] as const;
const HOME = ["home"] as const;
