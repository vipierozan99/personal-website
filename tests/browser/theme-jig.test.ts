import { afterEach, describe, expect, it } from "vitest";
import "../../src/index.css";
import {
	applyPalette,
	clearPalette,
	contrastReport,
	readPalette,
} from "../../src/dev/palette";

/**
 * The jig edits eight bases and trusts index.css to re-derive everything else.
 * Only a layout engine resolves the color-mix() chain, so this is where that
 * trust is checked.
 */
const root = document.documentElement;
const resolved = (token: string) => {
	const probe = document.createElement("span");
	probe.style.color = `var(--${token})`;
	document.body.append(probe);
	const color = getComputedStyle(probe).color;
	probe.remove();
	return color;
};
const fromCss = () =>
	readPalette((name) => getComputedStyle(root).getPropertyValue(name));

afterEach(() => {
	clearPalette();
	delete root.dataset.theme;
});

describe("applying a palette", () => {
	it("re-derives the tokens mixed from a base", () => {
		const before = resolved("accent-line");
		const palette = fromCss();
		palette.light.accent = { l: 0.5, c: 0.15, h: 250 };
		applyPalette(palette);
		expect(resolved("accent-line")).not.toBe(before);
		clearPalette();
		expect(resolved("accent-line")).toBe(before);
	});

	it("reports the shipped palette's body text above the floor", () => {
		const ink = contrastReport().find((row) => row.token === "ink");
		expect(ink?.ratio).toBeGreaterThan(4.5);
	});
});
