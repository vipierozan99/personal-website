import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { withPage } from "./browser.js";

/**
 * Draws the 1200×630 card link unfurls show (og:image), from the same fonts,
 * light palette, portrait and English frontmatter the page uses, so it can
 * be redrawn rather than hand-edited when any of them changes.
 *
 * Like the PDFs it needs a browser the deploy doesn't have, so it is written
 * into `public/` and committed. Run `pnpm og` after changing the name, role,
 * subtitle, palette or portrait.
 */
const DIST = "dist";
const PAGE = "__og.html";
const [WIDTH, HEIGHT] = [1200, 630];

const css = readFileSync("src/index.css", "utf8");
const base = (name) => {
	const match = css.match(new RegExp(`--${name}-light:\\s*([^;]+);`));
	if (!match) throw new Error(`no --${name}-light in src/index.css`);
	return match[1].trim();
};

const site = readFileSync("src/content/en/site.md", "utf8");
const field = (name) => {
	const match = site.match(new RegExp(`^\\s*${name}:\\s*(.+)$`, "m"));
	if (!match) throw new Error(`no ${name} in src/content/en/site.md`);
	return match[1].trim().replace(/^"(.*)"$/, "$1");
};

const portrait = readdirSync(`${DIST}/assets`).find((file) =>
	/^portrait-833-.*\.avif$/.test(file),
);
if (!portrait) throw new Error("no portrait-833 in dist/assets; build first");

const escapeHtml = (text) =>
	text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const html = `<!doctype html>
<meta charset="utf-8">
<style>
	@font-face { font-family: "Newsreader"; font-weight: 200 800; src: url("/fonts/newsreader-latin.woff2"); }
	@font-face { font-family: "Newsreader"; font-style: italic; font-weight: 200 800; src: url("/fonts/newsreader-italic-latin.woff2"); }
	@font-face { font-family: "JetBrains Mono"; font-weight: 100 800; src: url("/fonts/jetbrains-mono-latin.woff2"); }
	* { margin: 0; box-sizing: border-box; }
	body {
		width: ${WIDTH}px; height: ${HEIGHT}px; display: flex; overflow: hidden;
		background: ${base("paper")}; color: ${base("ink")};
		font-family: "JetBrains Mono", monospace;
	}
	main { flex: 1; padding: 72px; display: flex; flex-direction: column; justify-content: space-between; }
	.role { font-size: 22px; letter-spacing: 0.1em; text-transform: uppercase; color: ${base("accent")}; }
	h1 { font: 400 104px/0.95 "Newsreader", serif; letter-spacing: -0.026em; }
	.subtitle { margin-top: 24px; font: italic 400 40px/1.2 "Newsreader", serif; color: ${base("accent")}; }
	.site { font-size: 24px; color: color-mix(in oklab, ${base("ink")} 60%, ${base("paper")}); }
	img { width: ${(HEIGHT * 4) / 5}px; height: ${HEIGHT}px; object-fit: cover;
		border-left: 2px solid color-mix(in oklab, ${base("accent")} 35%, ${base("paper")}); }
</style>
<main>
	<p class="role">${escapeHtml(field("role"))}</p>
	<div>
		<h1>${escapeHtml(field("name"))}</h1>
		<p class="subtitle">${escapeHtml(field("subtitle"))}</p>
	</div>
	<p class="site">victor.pierozan.com</p>
</main>
<img src="/assets/${portrait}" alt="">
`;

writeFileSync(`${DIST}/${PAGE}`, html);
try {
	const jpg = await withPage(DIST, async ({ evaluate, send, goto }) => {
		await send("Emulation.setDeviceMetricsOverride", {
			width: WIDTH,
			height: HEIGHT,
			deviceScaleFactor: 1,
			mobile: false,
		});
		await goto(`/${PAGE}`);
		await evaluate(
			"Promise.all([document.fonts.ready, document.querySelector('img').decode()])",
		);
		const { data } = await send("Page.captureScreenshot", {
			// JPEG: the PNG is ~440KB, past what WhatsApp will preview (~300KB).
			format: "jpeg",
			quality: 88,
			clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
		});
		return Buffer.from(data, "base64");
	});
	writeFileSync("public/og.jpg", jpg);
	writeFileSync(`${DIST}/og.jpg`, jpg);
	console.info(`drew public/og.jpg (${Math.round(jpg.length / 1024)}KB)`);
} finally {
	rmSync(`${DIST}/${PAGE}`, { force: true });
}
