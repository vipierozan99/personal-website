import { createMarkdownParser } from "comark";
import { describe, expect, it } from "vitest";
// `?raw` bypasses the comark plugin, so the test drives the parser itself and
// can also parse mutated copies of the source.
import source from "../../src/content/en/site.md?raw";
import { buildContent, type SiteDocument } from "../../src/content/model";

const parse = createMarkdownParser({ linkify: false });

const document = async (markdown: string) =>
	(await parse(markdown)) as SiteDocument;

describe("buildContent", () => {
	it("shapes projects from the document", async () => {
		const content = buildContent(await document(source));

		expect(content.projects).toHaveLength(7);

		const rowform = content.projects.find(
			(project) => project.id === "rowform",
		);
		expect(rowform?.year).toBe(2026);
		expect(rowform?.stack).toEqual([
			"Python",
			"SQLAlchemy",
			"asyncio",
			"Postgres",
		]);
		expect(rowform?.blurb.nodes.length).toBeGreaterThan(0);
		expect(rowform?.detail.nodes.length).toBeGreaterThan(0);
	});

	it("splits the intro at the pull quote", async () => {
		const { intro } = buildContent(await document(source));
		expect(intro.bio.nodes.length).toBeGreaterThan(0);
		expect(intro.quote.nodes.length).toBeGreaterThan(0);
		expect(intro.lead.nodes).toEqual([]);
	});

	it("keeps a line after the pull quote as the lead", async () => {
		const mangled = source.replace("> assume.\n", "> assume.\n\nA lead.\n");
		const { intro } = buildContent(await document(mangled));
		expect(intro.lead.nodes).toHaveLength(1);
	});

	/**
	 * KNOWN BUG — model.ts:77 coerces the year with Number() and never checks
	 * the result, so a typo becomes NaN, flows into the byYear comparator, and
	 * leaves the project list in an unspecified order instead of failing.
	 */
	it.fails("rejects a project year that is not a number", async () => {
		const mangled = source.replace("year=2024", 'year="soon"');
		await expect(async () =>
			buildContent(await document(mangled)),
		).rejects.toThrow();
	});
});
