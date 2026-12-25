// Inbox as a row at the top of the coding app's sidebar, in place of its icon at the bottom. The coding plugin keeps
// what its Inbox shows in a page context of its own, which no contract offers: were it to go, this row draws nothing,
// and `rail-inbox.module.css` hides Pi's icon only while this row is there. The collapsed sidebar keeps the icon.

import { Button } from "@earendil-works/elanor-react";
import { InboxIcon, namedContext, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useContext } from "react";
import { messages } from "./messages.ts";
import styles from "./rail-inbox.module.css";

/** The coding plugin's entry: how many requests wait, and the Inbox's open and, while it shows, close. */
type RailInboxEntry = {
	readonly count: number | undefined;
	readonly open: () => void;
	readonly close: (() => void) | undefined;
	readonly narrow: boolean;
};

const RailInboxContext = namedContext<RailInboxEntry | undefined>("pi.coding.rail-inbox", undefined);

export function RailInbox() {
	const { t, locale } = useMessages(messages);
	const inbox = useContext(RailInboxContext);
	if (inbox === undefined) return null;
	const { count = 0, open, close, narrow } = inbox;
	return (
		<Button
			aria-label={count > 0 ? t("inboxCount", count.toLocaleString(locale)) : undefined}
			aria-pressed={close !== undefined}
			data-tweaks-inbox=""
			hierarchy="tertiary"
			iconStart={<InboxIcon />}
			// A second press closes it, as Pi's icon does; on a phone it goes back to the Inbox the drawer covers.
			onClick={narrow ? open : (close ?? open)}
		>
			<span className={styles.label}>
				{t("inbox")}
				{count > 0 ? (
					<span aria-hidden="true" className={styles.badge}>
						{count > 99 ? "99+" : count}
					</span>
				) : null}
			</span>
		</Button>
	);
}
