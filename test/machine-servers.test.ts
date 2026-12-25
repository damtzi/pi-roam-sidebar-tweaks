import assert from "node:assert/strict";
import { it } from "node:test";
import { listedServers } from "../machine-servers.ts";

it("lists servers without anything that may be secret", () => {
	const text = JSON.stringify({
		mcpServers: {
			local: { command: "/opt/bin/thing", args: ["--key", "SECRET"], env: { TOKEN: "SECRET" } },
			pkg: { command: "npx", args: ["-y", "@acme/mcp@latest", "SECRET"], enabled: false },
			web: { url: "https://user:SECRET@example.com/mcp?key=SECRET", headers: { auth: "SECRET" } },
		},
	});
	const servers = listedServers(text);
	assert.deepEqual(servers, [
		{ name: "local", line: "thing", off: false },
		{ name: "pkg", line: "npx @acme/mcp@latest", off: true },
		{ name: "web", line: "example.com/mcp", off: false },
	]);
	assert.ok(!JSON.stringify(servers).includes("SECRET"));
});

it("tells an empty file from a broken one", () => {
	assert.deepEqual(listedServers(""), []);
	assert.deepEqual(listedServers("{}"), []);
	assert.equal(listedServers("{"), undefined);
	assert.equal(listedServers('{"mcpServers": []}'), undefined);
});
