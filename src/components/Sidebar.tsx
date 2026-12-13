import { Link } from "@tanstack/react-router";
import portrait from "../assets/portrait.jpeg";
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
				<div className="flex aspect-4/5 items-end justify-center border border-accent-line">
					<img
						src={portrait}
						alt={t("sidebar.portrait")}
						className="h-full w-full object-cover"
					/>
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
