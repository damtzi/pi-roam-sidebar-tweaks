// The coding app's sidebar opening and closing in motion: its width slides, the main area with it, while the list and
// the icon column fade into each other. Pi switches both at once, marking the sidebar `data-collapsed`; this plays the
// way there from the width it had. Nothing is styled at rest, so dragging the sidebar's edge stays direct, and a press
// halfway turns around from where it is. None for a person who asked for less motion. Were Pi's marks to go, the
// sidebar would switch at once, as Pi's does.

import "./sidebar-motion.css";

const SIDEBAR = "[data-coding-sidebar]";
/** On the sidebar while it moves: which way. */
const MOVING = "data-tweaks-moving";

const SLIDE = { duration: 300, easing: "cubic-bezier(0.4, 0, 0.1, 1)" } as const;
const FADE_IN = { duration: 200, delay: 60, easing: "ease-out", fill: "backwards" } as const;
const FADE_OUT = { duration: 110, easing: "ease-out", fill: "forwards" } as const;

/** Follows every sidebar in `root` until the answered stop. */
export function followSidebar(root: HTMLElement): () => void {
	// The width each had at the last frame drawn: at a switch, what it leaves.
	const widths = new Map<Element, number>();
	const moves = new Map<Element, () => void>();
	const sizes = new ResizeObserver((entries) => {
		for (const { target } of entries) {
			if (target.isConnected) widths.set(target, target.getBoundingClientRect().width);
			else forget(target);
		}
	});
	const forget = (sidebar: Element) => {
		moves.get(sidebar)?.();
		widths.delete(sidebar);
		sizes.unobserve(sidebar);
	};
	const changes = new MutationObserver((records) => {
		let added = false;
		for (const { type, target } of records) {
			if (type === "childList") added = true;
			else if (target instanceof HTMLElement && target.matches(SIDEBAR)) {
				const moving = moves.has(target);
				const from = moving ? target.getBoundingClientRect().width : widths.get(target);
				moves.get(target)?.();
				if (from !== undefined) play(target, from, moves);
			}
		}
		if (added) find();
	});
	const find = () => {
		const sidebar = root.querySelector(SIDEBAR);
		if (sidebar === null || widths.has(sidebar)) return;
		for (const old of [...widths.keys()]) if (!old.isConnected) forget(old);
		widths.set(sidebar, sidebar.getBoundingClientRect().width);
		sizes.observe(sidebar);
	};
	changes.observe(root, { subtree: true, childList: true, attributeFilter: ["data-collapsed"] });
	find();
	return () => {
		changes.disconnect();
		sizes.disconnect();
		for (const stop of [...moves.values()]) stop();
	};
}

/** Moves `sidebar`, switched already, from width `from` to its own; its stop is in `moves` until it is done. */
function play(sidebar: HTMLElement, from: number, moves: Map<Element, () => void>): void {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const to = sidebar.getBoundingClientRect().width;
	if (Math.abs(to - from) < 1) return;
	const closing = sidebar.hasAttribute("data-collapsed");
	const list = sidebar.querySelector("[data-coding-rail-scroll]")?.closest(`${SIDEBAR} > *`);
	const foot = sidebar.querySelector("[data-coding-rail-foot]");
	const icons = sidebar.querySelector("[data-coding-compact-top]");
	// The list keeps its open width all the way, so its names don't squeeze.
	sidebar.style.setProperty("--tweaks-open-width", `${Math.max(from, to)}px`);
	// The icons that come in as it closes stand where they end up (within its border).
	sidebar.style.setProperty("--tweaks-end-width", `${sidebar.clientWidth}px`);
	sidebar.style.setProperty(
		"--tweaks-list-top",
		`${sidebar.querySelector("[data-coding-title-row]")?.getBoundingClientRect().height ?? 0}px`,
	);
	sidebar.setAttribute(MOVING, closing ? "closing" : "opening");
	const fade = [{ opacity: 0 }, { opacity: 1 }];
	const parts = [
		closing ? list?.animate([{ opacity: 1 }, { opacity: 0 }], FADE_OUT) : list?.animate(fade, FADE_IN),
		foot?.animate(fade, FADE_IN),
		icons?.animate(fade, FADE_IN),
	];
	const slide = sidebar.animate([{ inlineSize: `${from}px` }, { inlineSize: `${to}px` }], SLIDE);
	const stop = () => {
		if (moves.get(sidebar) !== stop) return;
		moves.delete(sidebar);
		slide.cancel();
		for (const part of parts) part?.cancel();
		sidebar.removeAttribute(MOVING);
		sidebar.style.removeProperty("--tweaks-open-width");
		sidebar.style.removeProperty("--tweaks-end-width");
		sidebar.style.removeProperty("--tweaks-list-top");
	};
	moves.set(sidebar, stop);
	slide.onfinish = stop;
}
