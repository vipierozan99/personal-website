import {
	createMemoryHistory,
	createRootRoute,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../../src/index.css";
import { Projects } from "../../src/components/sections/Projects";
import type { Project } from "../../src/content/model";
import { type Language, LanguageContext } from "../../src/lib/lang-context";

/**
 * Expanding is a CSS transition on the row's real height, not a view
 * transition: a view transition hit-tests every click to <html> for its whole
 * run, so a second click mid-expand went nowhere. Only a layout engine can
 * see either.
 */
const project = (id: string, year: number): Project => ({
	id,
	title: id,
	meta: "meta",
	link: "Source ↗",
	year,
	href: "https://example.com",
	stack: ["Rust"],
	blurb: { nodes: ["A blurb."] },
	detail: { nodes: [["p", {}, "Detail. ".repeat(60)]] },
});

const wait = (ms: number) =>
	act(async () => {
		await new Promise((resolve) => setTimeout(resolve, ms));
	});

let host: HTMLDivElement;
let root: Root;
// The rows write their hash through the router.
const makeRouter = (url: string) =>
	createRouter({
		routeTree: createRootRoute({ component: Projects }),
		history: createMemoryHistory({ initialEntries: [url] }),
	});
let router: ReturnType<typeof makeRouter>;

const mount = async (url: string) => {
	const language = {
		lang: "en",
		content: {
			projects: [project("one", 2026), project("two", 2025)],
		} as Language["content"],
		t: ((key: string) => key) as unknown as Language["t"],
		pending: false,
		prefetch: () => {},
	} satisfies Language;
	host = document.createElement("div");
	host.style.width = "560px";
	document.body.append(host);
	router = makeRouter(url);
	await router.load();
	root = createRoot(host);
	act(() =>
		root.render(
			<LanguageContext.Provider value={language}>
				<RouterProvider router={router} />
			</LanguageContext.Provider>,
		),
	);
	// A transition needs a computed "before" style; clicking in the same task
	// as the mount would snap open and test nothing.
	await wait(0);
};

const unmount = () => {
	act(() => root.unmount());
	host.remove();
};

beforeEach(async () => {
	document.documentElement.style.setProperty("--anim", "1");
	await mount("/");
});

afterEach(() => {
	unmount();
	document.documentElement.style.removeProperty("--anim");
});

const toggle = () =>
	host.querySelector<HTMLButtonElement>(
		"button[aria-expanded]",
	) as HTMLButtonElement;
const detail = () =>
	document.getElementById(
		toggle().getAttribute("aria-controls") as string,
	) as HTMLElement;
const height = () => detail().getBoundingClientRect().height;
const running = () =>
	detail()
		.getAnimations()
		.filter((run) => run.playState === "running");

describe("expanding a project", () => {
	it("keeps the closed detail out of reach but in the markup", () => {
		expect(height()).toBe(0);
		expect(detail().inert).toBe(true);
		expect(detail().textContent).toContain("Detail.");
	});

	it("animates the row's real height, without a view transition", async () => {
		act(() => toggle().click());
		await wait(120);
		// A CSS transition starts at the next style recalc, not on the click.
		expect(running().length).toBeGreaterThan(0);
		expect(height()).toBeGreaterThan(0);
		expect(detail().inert).toBe(false);
	});

	it("takes a second click mid-run and reverses from where it is", async () => {
		act(() => toggle().click());
		await wait(120);
		const midway = height();
		expect(running().length).toBeGreaterThan(0);

		// What a user does: click at the toggle's on-screen spot, mid-run.
		const { x, y } = toggle().getBoundingClientRect();
		expect(toggle().contains(document.elementFromPoint(x + 4, y + 4))).toBe(
			true,
		);
		act(() => toggle().click());
		expect(toggle().getAttribute("aria-expanded")).toBe("false");

		await wait(30);
		const after = height();
		expect(after).toBeGreaterThan(0);
		expect(after).toBeLessThanOrEqual(midway + 1);
	});

	it("snaps open under reduced motion", () => {
		document.documentElement.style.setProperty("--anim", "0");
		act(() => toggle().click());
		expect(running()).toHaveLength(0);
		expect(height()).toBeGreaterThan(0);
	});
});

describe("linking to a project", () => {
	const expanded = (id: string) =>
		host
			.querySelector(`button[aria-controls="${id}-detail"]`)
			?.getAttribute("aria-expanded");

	it("opens the project a shared link names", async () => {
		unmount();
		await mount("/#two");
		expect(expanded("two")).toBe("true");
		expect(expanded("one")).toBe("false");
	});

	it("writes the opened row to the hash and clears it on close", async () => {
		const length = router.history.length;
		act(() => toggle().click());
		await wait(0);
		expect(router.state.location.hash).toBe("one");

		act(() => toggle().click());
		await wait(0);
		expect(router.state.location.hash).toBe("");
		// Replaced, never pushed: toggling rows is not navigation.
		expect(router.history.length).toBe(length);
	});
});
