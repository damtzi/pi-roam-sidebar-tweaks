// The servers of an `mcp.json` file's text, as Settings lists them. Only what tells a server apart leaves here: never
// its environment, headers, other arguments or an address's credentials and query, which may hold secrets.

/** One server of the file: its name, what it runs or where it is, and whether the file turns it off. */
export type ListedServer = { readonly name: string; readonly line: string; readonly off: boolean };

/** Runners whose first plain argument is the package they start. */
const RUNNERS = new Set(["npx", "bunx", "uvx", "pnpx"]);

/** A package's name (scope and version allowed): nothing else a runner is given is shown. */
const PACKAGE = /^(@[\w.-]+\/)?[\w.-]+(@[\w.-]+)?$/;

/** The servers `text` lists, in its order; `undefined` when it is no JSON with an `mcpServers` object. */
export function listedServers(text: string): readonly ListedServer[] | undefined {
	let file: unknown;
	try {
		file = text.trim() === "" ? {} : JSON.parse(text);
	} catch {
		return undefined;
	}
	if (!isObject(file)) return undefined;
	const servers = file.mcpServers ?? {};
	if (!isObject(servers)) return undefined;
	return Object.entries(servers).map(([name, entry]) => ({
		name,
		line: isObject(entry) ? lineOf(entry) : "",
		off: isObject(entry) && entry.enabled === false,
	}));
}

/** What a server runs (its program, a runner's package) or its address without credentials and query. */
function lineOf(entry: Readonly<Record<string, unknown>>): string {
	if (typeof entry.url === "string") {
		if (!URL.canParse(entry.url)) return "";
		const { host, pathname } = new URL(entry.url);
		return pathname === "/" ? host : `${host}${pathname}`;
	}
	if (typeof entry.command !== "string") return "";
	const program = entry.command.split(/[\\/]/).at(-1) ?? "";
	const args: readonly unknown[] = Array.isArray(entry.args) ? entry.args : [];
	const first = args.find((arg) => arg !== "-y" && arg !== "--yes");
	return RUNNERS.has(program) && typeof first === "string" && PACKAGE.test(first) ? `${program} ${first}` : program;
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
