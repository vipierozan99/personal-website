import {
	type Oklch as CuloriOklch,
	converter,
	displayable,
	parse,
	toGamut,
	wcagContrast,
} from "culori";

/**
 * The theme's eight base colours, as index.css declares them: four slots, one
 * set per scheme. Every other token is mixed from these, so this is the whole
 * surface a re-theme needs. Dev-only, see main.tsx.
 */
export const BASES = ["paper", "ink", "accent", "accent-2"] as const;
export const SCHEMES = ["light", "dark"] as const;

export type Base = (typeof BASES)[number];
export type Scheme = (typeof SCHEMES)[number];
export type Oklch = { l: number; c: number; h: number };
export type Bases = Record<Base, Oklch>;
export type Palette = Record<Scheme, Bases>;

const varName = (base: Base, scheme: Scheme) => `--${base}-${scheme}`;

const toOklch = converter("oklch");
const clampRgb = toGamut("rgb", "oklch");

const plain = ({ l, c, h }: CuloriOklch): Oklch => ({
	l,
	c,
	// Achromatic colours come back without a hue.
	h: h ?? 0,
});

export function parseColor(text: string): Oklch | null {
	const parsed = parse(text.trim());
	return parsed ? plain(toOklch(parsed)) : null;
}

/** The notation index.css uses: `oklch(42.2% 0.105 37)`. */
export function formatColor({ l, c, h }: Oklch): string {
	return `oklch(${+(l * 100).toFixed(1)}% ${+c.toFixed(3)} ${+h.toFixed(1)})`;
}

/** `read` returns a custom property's declared text — getComputedStyle in the
 *  browser, a regex over index.css in tests. */
export function readPalette(read: (name: string) => string): Palette {
	const bases = (scheme: Scheme) =>
		Object.fromEntries(
			BASES.map((base) => {
				const color = parseColor(read(varName(base, scheme)));
				if (!color) throw new Error(`unparseable ${varName(base, scheme)}`);
				return [base, color];
			}),
		) as Bases;
	return { light: bases("light"), dark: bases("dark") };
}

export function toCss(palette: Palette): string {
	return SCHEMES.flatMap((scheme) =>
		BASES.map(
			(base) =>
				`\t${varName(base, scheme)}: ${formatColor(palette[scheme][base])};`,
		),
	).join("\n");
}

const oklch = (color: Oklch): CuloriOklch => ({ mode: "oklch", ...color });

export const inSrgb = (color: Oklch) => displayable(oklch(color));

/** The most chroma sRGB can show at this lightness and hue. */
export function maxChroma(l: number, h: number): number {
	let lo = 0;
	let hi = 0.4;
	for (let i = 0; i < 24; i++) {
		const mid = (lo + hi) / 2;
		if (inSrgb({ l, c: mid, h })) lo = mid;
		else hi = mid;
	}
	return lo;
}

/** Into sRGB by CSS Color 4 gamut mapping: lightness and hue hold, chroma gives. */
export const clampToSrgb = (color: Oklch): Oklch =>
	plain(toOklch(clampRgb(oklch(color))));

/** Accent hue as an offset from the paper's, the neutral the page sits on. */
export const HARMONIES = {
	free: null,
	analogous: 30,
	triadic: 120,
	"split-complementary": 150,
	complementary: 180,
} as const;

export type Harmony = keyof typeof HARMONIES;

export type Settings = {
	harmony: Harmony;
	/** Ink takes the paper's hue, so the neutrals read as one tinted family. */
	tintedNeutrals: boolean;
	/** accent-2's hue as an offset from the accent's; null leaves it free. */
	accent2Offset: number | null;
};

export const DEFAULT_SETTINGS: Settings = {
	harmony: "free",
	tintedNeutrals: false,
	accent2Offset: null,
};

const wrap = (h: number) => ((h % 360) + 360) % 360;

export function harmonise(bases: Bases, settings: Settings): Bases {
	const next = { ...bases };
	const anchor = bases.paper.h;
	if (settings.tintedNeutrals) next.ink = { ...next.ink, h: anchor };
	const offset = HARMONIES[settings.harmony];
	if (offset !== null)
		next.accent = { ...next.accent, h: wrap(anchor + offset) };
	if (settings.accent2Offset !== null) {
		next["accent-2"] = {
			...next["accent-2"],
			h: wrap(next.accent.h + settings.accent2Offset),
		};
	}
	return next;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * A starting dark set from a light one. The constants are fitted to the
 * palette this site shipped with, so deriving from its light bases lands near
 * its hand-tuned dark ones: paper and ink swap ends of the lightness scale, and
 * accents move most of the way towards white, which is what keeps them legible
 * on a dark page. Hue holds, chroma is clamped back into sRGB.
 */
export function deriveDark(light: Bases): Bases {
	const lift = (color: Oklch) =>
		clampToSrgb({ ...color, l: clamp01(1 - (1 - color.l) * 0.46) });
	return {
		paper: clampToSrgb({ ...light.paper, l: clamp01(1.25 - light.paper.l) }),
		ink: clampToSrgb({ ...light.ink, l: clamp01(1.145 - light.ink.l) }),
		accent: lift(light.accent),
		"accent-2": lift(light["accent-2"]),
	};
}

/** Text tokens READABILITY.md holds to 4.5:1. faint-2 is decoration. */
const TEXT_TOKENS = [
	"ink",
	"ink-2",
	"ink-3",
	"mut",
	"mut-2",
	"faint",
	"accent",
	"accent-2",
] as const;

export const CONTRAST_FLOOR = 4.5;

export function applyPalette(
	palette: Palette,
	root = document.documentElement,
) {
	for (const scheme of SCHEMES) {
		for (const base of BASES) {
			root.style.setProperty(
				varName(base, scheme),
				formatColor(palette[scheme][base]),
			);
		}
	}
}

export function clearPalette(root = document.documentElement) {
	for (const scheme of SCHEMES) {
		for (const base of BASES) root.style.removeProperty(varName(base, scheme));
	}
}

/**
 * Contrast of each text token against paper, as the browser resolves them —
 * the derived tokens are color-mix() and light-dark() expressions, so only a
 * resolved colour answers. Measured in whichever scheme is showing.
 */
export function contrastReport(): { token: string; ratio: number }[] {
	const probe = document.createElement("span");
	probe.style.display = "none";
	document.body.append(probe);
	const resolve = (token: string) => {
		probe.style.color = `var(--${token})`;
		return getComputedStyle(probe).color;
	};
	const paper = resolve("paper");
	const report = TEXT_TOKENS.map((token) => ({
		token,
		ratio: wcagContrast(resolve(token), paper),
	}));
	probe.remove();
	return report;
}
