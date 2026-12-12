import { describe, expect, it } from "vitest";
import {
	DEFAULT_SETTINGS,
	deriveDark,
	formatColor,
	harmonise,
	inSrgb,
	maxChroma,
	parseColor,
	readPalette,
	toCss,
} from "../../src/dev/palette";
import css from "../../src/index.css?raw";
import main from "../../src/main.tsx?raw";

/** A custom property's declared text, as the stylesheet states it. */
const declared = (text: string) => (name: string) => {
	const match = text.match(new RegExp(`${name}:\\s*([^;]+);`));
	if (!match) throw new Error(`${name} not declared`);
	return match[1];
};

const shipped = readPalette(declared(css));

describe("the theme palette", () => {
	it("reads all eight bases from index.css", () => {
		expect(shipped.light.paper.l).toBeGreaterThan(0.9);
		expect(shipped.dark.paper.l).toBeLessThan(0.4);
	});

	it("formats in index.css's own notation, losslessly", () => {
		const text = "oklch(42.2% 0.105 37)";
		expect(formatColor(parseColor(text)!)).toBe(text);
		expect(readPalette(declared(toCss(shipped)))).toEqual(
			readPalette(declared(toCss(readPalette(declared(toCss(shipped)))))),
		);
	});

	it("finds the sRGB chroma ceiling", () => {
		const { l, h } = shipped.light.accent;
		const ceiling = maxChroma(l, h);
		expect(inSrgb({ l, c: ceiling, h })).toBe(true);
		expect(inSrgb({ l, c: ceiling + 0.01, h })).toBe(false);
	});

	it("derives a dark set near the hand-tuned one", () => {
		const derived = deriveDark(shipped.light);
		for (const base of ["paper", "ink", "accent"] as const) {
			expect(derived[base].l).toBeCloseTo(shipped.dark[base].l, 1);
			expect(derived[base].h).toBeCloseTo(shipped.light[base].h, 0);
			expect(inSrgb(derived[base])).toBe(true);
		}
	});

	it("anchors harmonies on the paper's hue", () => {
		const bases = {
			...shipped.light,
			paper: { ...shipped.light.paper, h: 350 },
		};
		const next = harmonise(bases, {
			harmony: "analogous",
			tintedNeutrals: true,
			accent2Offset: -15,
		});
		expect(next.accent.h).toBe(20);
		expect(next.ink.h).toBe(350);
		expect(next["accent-2"].h).toBe(5);
		expect(harmonise(bases, DEFAULT_SETTINGS)).toEqual(bases);
	});
});

describe("dev tooling stays out of production", () => {
	it("loads the theme jig only behind import.meta.env.DEV", () => {
		expect(main).not.toMatch(/^import .*["']\.\/dev\//m);
		expect(main).toMatch(
			/if \(import\.meta\.env\.DEV\) \{\s*void import\("\.\/dev\/mount"\)/,
		);
	});

	it("keeps Tailwind from scanning it", () => {
		expect(css).toContain('@source not "./dev";');
	});
});
