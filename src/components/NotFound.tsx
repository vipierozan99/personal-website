import { Link } from "@tanstack/react-router";
import { useT } from "../lib/lang-context";
import { CvLink, Header } from "./Header";

/** Every unmatched path, and dist/404.html, which Cloudflare serves for them. */
export function NotFound() {
	const t = useT();
	return (
		<div className="flex min-h-dvh flex-col">
			<Header actions={<CvLink />} />
			<main className="mx-auto flex w-full max-w-[80ch] flex-1 flex-col items-start gap-6 px-gutter py-12">
				<p className="font-mono font-semibold text-accent text-tag uppercase tracking-banner">
					404
				</p>
				<h1 className="font-normal font-serif-display text-display text-ink leading-display tracking-display">
					{t("notFound.title")}
				</h1>
				<p className="prose-body text-ink-2">{t("notFound.body")}</p>
				<Link to="/" search className="tap-y font-mono text-sm">
					{t("notFound.home")}
				</Link>
			</main>
		</div>
	);
}
