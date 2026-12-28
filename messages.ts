// The plugin's texts people read.

import { tweaksPlugin } from "./plugin.ts";

export const messages = tweaksPlugin.messages({
	en: {
		settings: "Settings",
		toggleSidebar: "Toggle sidebar",
		servers: "Servers in the machine's file",
		reading: "Reading the file…",
		none: "The file lists no servers.",
		missing: "This device has no such file yet.",
		unreadable: 'The file can\'t be read as JSON with an "mcpServers" object.',
		off: "Off",
		inbox: "Inbox",
		chats: "Chats",
		pinned: "Pinned",
		inboxCount: (count: string) => `Inbox, ${count} waiting`,
	},
});
