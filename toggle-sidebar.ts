// Toggle sidebar on one key. Pi has a Show and a Hide command and gives neither a key; bound to both, Cmd+B never got
// past the message box, which keeps it for itself. So the box is asked first here: a press of this command's key in it
// (whatever key the person gave it) is the sidebar's. It presses Pi's own button, so a phone's drawer opens too.

import { type Command, DockToRightIcon, useCommand, useKeyMatch } from "@earendil-works/pi-roam/v1/web";
import { useEffect } from "react";
import { messages } from "./messages.ts";
import { tweaksPlugin } from "./plugin.ts";

export const ToggleSidebar: Command = {
	id: tweaksPlugin.id("toggle-sidebar"),
	title: messages.message("toggleSidebar"),
	icon: DockToRightIcon,
	keys: ["mod+b"],
};

/** The desktop sidebar's collapse button, or the one opening a phone's drawer. */
const BUTTON = "[data-coding-rail-collapse], [data-coding-rail-open]";

function toggle(): void {
	document.querySelector<HTMLElement>(BUTTON)?.click();
}

/** The command's handler, for the page's life. */
export function ToggleSidebarHold() {
	useCommand(ToggleSidebar, toggle);
	const matches = useKeyMatch(ToggleSidebar);
	useEffect(() => {
		const press = (event: KeyboardEvent) => {
			const { target } = event;
			if (!(target instanceof Element) || target.closest("[data-composer-field]") === null) return;
			if (event.repeat || !matches(event)) return;
			// Before the box sees it, and taken: the page's own dispatcher leaves a handled press alone.
			event.preventDefault();
			event.stopImmediatePropagation();
			toggle();
		};
		addEventListener("keydown", press, true);
		return () => removeEventListener("keydown", press, true);
	}, [matches]);
	return null;
}
