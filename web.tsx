// The plugin's page side: Settings on mod+, the MCP servers' list, Inbox at the sidebar's top,
// and its list as sections that fold.

import { defineFacet, PI_WORKSPACE, Translations } from "@earendil-works/pi-roam/v1";
import {
	type Command,
	command,
	pageHold,
	SettingsIcon,
	useCommand,
	useLinks,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { useEffect } from "react";
import { McpListHold } from "./mcp-list.tsx";
import { messages } from "./messages.ts";
import { tweaksPlugin } from "./plugin.ts";
import { RailInbox } from "./rail-inbox.tsx";
import { SectionsHold } from "./sections.tsx";
import "./sidebar.css";
import "./working-mark.css";
import { followSidebar } from "./sidebar-motion.ts";
import { ToggleSidebar, ToggleSidebarHold } from "./toggle-sidebar.ts";

/** Settings: the Global settings the rail's gear opens (their You group leads to the person's own). */
export const OpenSettings: Command = {
	id: tweaksPlugin.id("settings"),
	title: messages.message("settings"),
	icon: SettingsIcon,
	keys: ["mod+,"],
};

export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);
	command(self, OpenSettings);
	command(self, ToggleSidebar);
	pageHold(self, ToggleSidebarHold);
	pageHold(self, SettingsHold);
	pageHold(self, McpListHold);
	pageHold(self, SectionsHold);
	pageHold(self, SidebarMotionHold);
	// Below damitzi.todo's To do (0), above Pi's Search (2).
	self.contribute(CodingRailSections, [
		{ slot: "header", part: tweaksPlugin.id("inbox"), order: 1, component: RailInbox },
	]);
});

/** The command's handler, for the page's life. */
function SettingsHold() {
	const links = useLinks();
	const pi = useWorkspace(PI_WORKSPACE, INFO);
	const info = pi.kind === "ready" ? pi.held.data.info : undefined;
	useCommand(
		OpenSettings,
		info?.present === true
			? () => links.open({ kind: "workspace", workspace: info.workspace }, { kind: "settings" })
			: undefined,
	);
	return null;
}

/** The sidebar's motion, for the page's life. */
function SidebarMotionHold() {
	useEffect(() => followSidebar(document.body), []);
	return null;
}

const INFO = ["info"] as const;
