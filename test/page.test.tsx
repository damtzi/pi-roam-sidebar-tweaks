// The page side on stand-ins: ⌘, opens Global settings, and the mcp.json settings there list the machine's servers.
import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import { allow, constant, BACKGROUND_CONTEXT as context, type FolderPath } from "@earendil-works/pi-roam/v1";
import { ThisDevice } from "@earendil-works/pi-roam/v1/environments";
import { Files, type FilesReach, type HomeRead } from "@earendil-works/pi-roam/v1/files";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { type PageStandIns, pageStandIns } from "@earendil-works/pi-roam/v1/testing/page";
import { PageView, usePageView } from "@earendil-works/pi-roam/v1/web";
import { waitFor } from "@testing-library/dom";
import tweaks from "../web.tsx";

const pi = ids.workspace("pi");
const device = ids.thing("device", ThisDevice);
const text = JSON.stringify({
	mcpServers: { paper: { command: "npx", args: ["-y", "paper-mcp"], env: { K: "SECRET" } } },
});

const HOME: HomeRead = { kind: "found", home: "/Users/me" as FolderPath, scratch: "/tmp" };
const USE: FilesReach = { kind: "use" };
/** What the page never calls here. */
const refused = async (): Promise<never> => {
	throw new Error("not in this test");
};

function Page() {
	return (
		<>
			{/* Pi's mcp.json settings part as its marks go: a note in the part's own element. */}
			<div data-testid="part">
				<p data-mcp-files-note="">note</p>
			</div>
			<div data-testid="session">
				<p data-mcp-files-note="">note</p>
				<p data-mcp-files-state="filesStopped">stopped</p>
			</div>
			<PageView current page={usePageView()} />
		</>
	);
}

let page: PageStandIns;
let asked: string | undefined;
beforeEach(async () => {
	page = await pageStandIns(
		{
			tree: {
				workspace: pi,
				kind: ids.kind("pi.things.pi"),
				name: "Root",
				things: [{ thing: device, kind: ThisDevice.name, name: "This device", ticks: ["read", "use"] }],
			},
			serve: [
				{
					serve: (host) =>
						host.serve(
							Files,
							(_params, _principal, _admitted, self) => ({
								refresh: refused,
								folder: refused,
								makeFolder: refused,
								nearestFolder: refused,
								info: refused,
								search: refused,
								complete: refused,
								download: refused,
								page: refused,
								upload: refused,
								attach: refused,
								entry: refused,
								home: self.derive([], () => HOME),
								access: self.derive([], () => USE),
								read: async ({ path }) => {
									asked = path;
									return { kind: "text", text, size: text.length };
								},
							}),
							{ admit: () => constant(allow({ access: "use" })) },
						),
				},
			],
			builtIns: ["things", "commands", "preferences"],
			facets: [{ name: "damitzi.sidebar-tweaks", facet: tweaks }],
		},
		context,
	);
	page.render(<Page />);
});
afterEach(() => page.close(context));

it("lists the machine's servers outside a session, without their secrets", async () => {
	await page.screen.findByText("paper · npx paper-mcp");
	assert.equal(asked, "/Users/me/.config/pi/mcp.json");
	assert.equal(document.querySelectorAll("[data-tweaks-mcp-servers]").length, 1);
	assert.equal(page.screen.getByTestId("session").querySelector("[data-tweaks-mcp-servers]"), null);
	assert.ok(!document.body.textContent?.includes("SECRET"));
});

it("opens Global settings on mod+,", async () => {
	await page.screen.findByText("paper · npx paper-mcp");
	const before = location.href;
	document.body.dispatchEvent(
		new KeyboardEvent("keydown", { key: ",", code: "Comma", ctrlKey: true, bubbles: true, cancelable: true }),
	);
	await waitFor(() => assert.notEqual(location.href, before));
	assert.match(location.href, /settings/);
});
