import { createLazyFileRoute } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AutoPaginate } from "../components/cv/AutoPaginate";
import { buildBlocks } from "../components/cv/blocks-builder";
import { Colophon } from "../components/cv/Colophon";
import { CvHeader } from "../components/cv/CvHeader";
import { CvContext, type CvRenderContext } from "../components/cv/context";
import { applySheetFit } from "../components/cv/fit";
import { LoadingOverlay } from "../components/cv/LoadingOverlay";
import { PdfLink } from "../components/cv/PdfLink";
import { PAGINATION } from "../components/cv/pagination.generated";
import { Sheet, SheetFooter } from "../components/cv/Sheet";
import { Header } from "../components/Header";
import type { CvDocument } from "../content/cv-model";
import { cvContent, DEFAULT_LOCALE } from "../content/load";
import { useLanguage } from "../lib/lang-context";
import { crossfade } from "../lib/transitions";
import { useNow } from "../lib/useNow";

export const Route = createLazyFileRoute("/cv")({
	component: CvPage,
});

function CvPage() {
	const { lang, t } = useLanguage();
	const { doc, pending } = useCvDocument(lang);
	const now = useNow();
	const render = useMemo<CvRenderContext>(() => ({ t, now }), [t, now]);

	const blocks = useMemo(() => (doc ? buildBlocks(doc) : []), [doc]);

	// Sized on mount for SPA navigation; direct loads were already sized by
	// the inline script prerender.js injects. Cleanup hands the rest of the
	// site back its unscaled sheets.
	// Layout, not passive: a route change resolves its view transition from a
	// layout effect, which runs before passive ones, so a passive fit could be
	// applied after the snapshot — photographing unscaled 21cm sheets on a
	// phone and then shrinking them.
	useLayoutEffect(() => applySheetFit(), []);

	return (
		<CvContext.Provider value={render}>
			{/* The PDF follows the document, not the selection, and falls back to
			    English for the moment before the chunk lands — the same document
			    the placeholder below stands in for. */}
			<Header
				actions={<PdfLink documentLocale={doc?.frontmatter.locale ?? "en"} />}
			/>
			{/* leading-[normal] resets the desk's inherited line-height so every
			    measured block height matches the committed pagination capture. */}
			<main
				className="flex min-h-dvh flex-col gap-4 bg-band p-4 leading-[normal] print:gap-0 print:bg-transparent print:p-0"
				lang={doc?.frontmatter.locale}
			>
				{doc ? (
					<>
						<AutoPaginate
							// Keyed on the document's own language rather than on the
							// selection: the two part company while a chunk is in flight,
							// and seeding one language's breaks into the other's blocks is
							// the flash of wrong pagination this prevents.
							key={doc.frontmatter.locale}
							blocks={blocks}
							captured={PAGINATION[doc.frontmatter.locale]}
							continuedLabel={t("cv.continued")}
							header={<CvHeader person={doc.frontmatter.person} />}
							footer={(page, total) => (
								<SheetFooter
									name={t("cv.footer", { name: doc.frontmatter.person.name })}
									site={doc.frontmatter.person.site}
									page={page}
									total={total}
								/>
							)}
						/>
						<Colophon />
					</>
				) : (
					// SPA navigation lands here before the code-split document chunk
					// arrives; direct loads never do (the entries warm the cache).
					<div className="fit-sheets">
						<Sheet fit="content" className="min-h-[40vh]" />
					</div>
				)}
				{pending ? <LoadingOverlay label={t("cv.loading")} /> : null}
			</main>
		</CvContext.Provider>
	);
}

/**
 * The CV document for the selected language. A cached one is read during
 * render, so it changes in the same commit as the site content and rides the
 * provider's cross-fade; swapping it from an effect instead started a second
 * view transition that skipped the first. Only an uncached switch takes the
 * overlay and a cross-fade of its own once the chunk lands, and chunks that
 * land out of order are discarded (`wanted`).
 *
 * PT has no CV and reads the English one, resolved here up front: the
 * loader's fallback is not cached under "pt", so asking for it would look
 * like a load every time. The PDF link and `lang` attribute follow
 * `doc.frontmatter.locale`, not the selection.
 */
function useCvDocument(lang: string) {
	const target = cvContent.LOCALES.includes(lang) ? lang : DEFAULT_LOCALE;
	const ready = cvContent.cached(target);
	// The last document on screen, held while an uncached one loads.
	const [shown, setShown] = useState<CvDocument | null>(
		() => ready ?? cvContent.cached(DEFAULT_LOCALE) ?? null,
	);
	const [failed, setFailed] = useState<string | null>(null);
	const wanted = useRef(target);

	useEffect(() => {
		wanted.current = target;
		const cached = cvContent.cached(target);
		if (cached) {
			setShown(cached);
			return;
		}
		cvContent
			.load(target)
			.then((loaded) => {
				if (wanted.current === target) crossfade(() => setShown(loaded));
			})
			.catch(() => {
				// Keep the last document rather than an overlay that never lifts.
				if (wanted.current === target) setFailed(target);
			});
	}, [target]);

	return { doc: ready ?? shown, pending: !ready && failed !== target };
}
