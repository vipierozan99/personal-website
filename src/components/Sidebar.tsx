import { Link } from "@tanstack/react-router";
import portrait400 from "../assets/portrait-400.avif";
import portrait600 from "../assets/portrait-600.avif";
import portrait833 from "../assets/portrait-833.avif";
import portraitJpeg from "../assets/portrait-833.jpg";
import { useLanguage } from "../lib/lang-context";
import { useCopy } from "../lib/useCopy";

export function Sidebar() {
	const { content, t } = useLanguage();
	const { person } = content.frontmatter;

	return (
		// The grid area spans the full main-row height; the inner wrapper is
		// what sticks below the 54px header while the columns scroll.
		<aside className="h-full">
			<div className="sticky top-20 flex flex-col gap-6">
				<div className="relative aspect-4/5 overflow-hidden border border-accent-line">
					{/* All from scripts/portrait.sh: AVIF, with a JPEG for engines
					    without it. sizes: the 16–19rem column from md up, else the
					    page width less the gutters. Absolute, so the frame stays 4:5
					    whatever shape the photo is; cover crops it from the centre. */}
					<picture className="contents">
						<source
							type="image/avif"
							srcSet={`${portrait400} 400w, ${portrait600} 600w, ${portrait833} 833w`}
							sizes="(min-width: 48rem) 19rem, calc(100vw - 2.5rem)"
						/>
						<img
							src={portraitJpeg}
							alt={t("sidebar.portrait")}
							width={833}
							height={1480}
							decoding="async"
							className="absolute inset-0 h-full w-full object-cover"
						/>
					</picture>
				</div>

				<div className="font-mono text-mut text-tag leading-prose">
					{content.frontmatter.location}
					<br />
					{content.frontmatter.before}
				</div>

				<div className="flex flex-col gap-3 font-mono text-ink-3 text-tag">
					<CopyEmailRow email={person.email} />
					<a
						href={person.github.href}
						className="tap-y flex justify-between text-ink-3 hover:text-accent hover:no-underline"
					>
						<span>{person.github.label}</span>
						<span className="text-mut-2" aria-hidden>
							↗
						</span>
					</a>
					<Link
						to="/cv"
						search
						className="tap-y flex justify-between text-ink-3 hover:text-accent hover:no-underline"
					>
						<span>{t("elsewhere.cvLink").replace(" →", "")}</span>
						<span className="text-mut-2" aria-hidden>
							→
						</span>
					</Link>
				</div>
			</div>
		</aside>
	);
}

function CopyEmailRow({ email }: { email: string }) {
	const { t } = useLanguage();
	const { copied, copy } = useCopy(email);
	return (
		<button
			type="button"
			onClick={copy}
			title={t("contact.copy")}
			className="tap-y flex cursor-pointer justify-between font-mono text-ink-3 text-tag transition-colors duration-150 hover:text-accent"
		>
			<span>{copied ? t("contact.copied") : email}</span>
			<span className="text-mut-2" aria-hidden>
				⧉
			</span>
		</button>
	);
}
