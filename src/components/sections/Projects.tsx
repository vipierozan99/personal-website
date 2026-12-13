import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_LOCALE } from "../../content/load";
import type { Project } from "../../content/model";
import { useLanguage } from "../../lib/lang-context";
import { byYear } from "../../lib/sort";
import { crossfade } from "../../lib/transitions";
import { InlineProse, Prose } from "../Prose";
import { SectionHeader } from "../SectionHeader";
import { headerButton } from "../styles";

export function Projects() {
	const { content, t, lang, pending } = useLanguage();
	const [newestFirst, setNewestFirst] = useState(true);
	const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

	const sorted = useMemo(
		() => [...content.projects].sort(byYear(newestFirst)),
		[content.projects, newestFirst],
	);

	const allOpen = open.size === content.projects.length;

	// The URL hash names the project last opened, so the address bar is always
	// a link to it. Replace, not push: toggling rows isn't navigation. No
	// transition or scroll either, the row is already where the reader is.
	const navigate = useNavigate();
	const hash = useRouterState({ select: (state) => state.location.hash });
	const setHash = (next: string) =>
		navigate({
			to: ".",
			search: true,
			hash: next,
			replace: true,
			resetScroll: false,
			hashScrollIntoView: false,
			viewTransition: false,
		});

	// A hash arriving from outside (a shared link, back/forward) opens its
	// project. One opened by a click is already open, so this does nothing.
	// Keyed on the hash alone: re-running on `open` would reopen a row in the
	// render between its collapse and the hash clearing.
	const openNow = useRef(open);
	openNow.current = open;
	const scrollTo = useRef<string | null>(null);
	useEffect(() => {
		if (!content.projects.some((project) => project.id === hash)) return;
		if (openNow.current.has(hash)) return;
		setOpen((current) => new Set(current).add(hash));
		scrollTo.current = hash;
	}, [hash, content.projects]);

	// Scrolled only once the language the URL asks for is on screen: a
	// `?lang=de#id` link lands on English, and the German swap reflows
	// everything above the row.
	const urlLang = useRouterState({
		select: (state) =>
			(state.location.search as { lang?: string }).lang ?? DEFAULT_LOCALE,
	});
	const settled = lang === urlLang && !pending;
	useEffect(() => {
		if (!settled || !scrollTo.current) return;
		const id = scrollTo.current;
		scrollTo.current = null;
		const row = document.getElementById(id);
		row?.scrollIntoView({ block: "start" });
		// Near the bottom the page is too short to bring the row up until its
		// detail has opened; finish the scroll once it has.
		document
			.getElementById(`${id}-detail`)
			?.addEventListener(
				"transitionend",
				() => row?.scrollIntoView({ block: "start", behavior: "smooth" }),
				{ once: true },
			);
	});

	return (
		<section id="projects" className="flex flex-col">
			<SectionHeader label={t("projects.title")}>
				<button
					type="button"
					className={headerButton}
					onClick={() => {
						if (allOpen && open.has(hash)) setHash("");
						setOpen(
							allOpen
								? new Set()
								: new Set(content.projects.map((project) => project.id)),
						);
					}}
				>
					{allOpen ? t("projects.collapseAll") : t("projects.expandAll")}
				</button>
				<button
					type="button"
					className={headerButton}
					onClick={() => crossfade(() => setNewestFirst((value) => !value))}
				>
					{newestFirst ? t("projects.newest") : t("projects.oldest")}
				</button>
			</SectionHeader>
			<div>
				{sorted.map((project) => (
					<Row
						key={project.id}
						project={project}
						open={open.has(project.id)}
						toggle={() => {
							const opening = !open.has(project.id);
							if (opening) setHash(project.id);
							else if (hash === project.id) setHash("");
							setOpen((current) => {
								const next = new Set(current);
								if (!next.delete(project.id)) next.add(project.id);
								return next;
							});
						}}
					/>
				))}
			</div>
		</section>
	);
}

function Row({
	project,
	open,
	toggle,
}: {
	project: Project;
	open: boolean;
	toggle: () => void;
}) {
	return (
		<div
			id={project.id}
			// Clear of the sticky header when a link scrolls the row into view.
			className="scroll-mt-header border-rule-2 border-b"
			// Only the sort runs a view transition; expanding is a CSS transition,
			// because a view transition takes every click for its whole run.
			style={{ viewTransitionName: `proj-${project.id}` }}
		>
			{/* The disclosure-in-a-heading pattern: headings are how screen-reader
			    users skim, and labelledby keeps the name to the title rather than
			    the whole row read out as one string. */}
			<h3>
				<button
					type="button"
					onClick={toggle}
					aria-expanded={open}
					aria-controls={`${project.id}-detail`}
					aria-labelledby={`${project.id}-title`}
					aria-describedby={`${project.id}-blurb`}
					className="grid w-full cursor-pointer grid-cols-[2rem_1fr_1rem] items-baseline gap-3 py-3 pr-1.5 text-left outline-offset-[-2px] transition-colors duration-150 hover:bg-row-hover"
				>
					<span className="font-mono text-accent-2 text-tag">
						{project.year}
					</span>
					<span className="flex flex-col gap-1">
						<span className="flex flex-wrap items-baseline gap-3">
							<span
								id={`${project.id}-title`}
								className="font-serif text-accent text-title"
							>
								{project.title}
							</span>
							<span className="font-mono text-mut text-tag uppercase tracking-tag">
								{project.meta}
							</span>
						</span>
						<span
							id={`${project.id}-blurb`}
							className="text-ink-3 text-sm leading-normal"
						>
							<InlineProse value={project.blurb} />
						</span>
					</span>
					<span
						className="justify-self-end font-mono text-faint text-sm"
						aria-hidden
					>
						{open ? "−" : "+"}
					</span>
				</button>
			</h3>
			{/* 0fr→1fr animates the real height, so the rows below and the footer
			    move with it, and a click mid-run reverses from where it is. */}
			<div
				id={`${project.id}-detail`}
				className={clsx(
					"grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
					open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
				)}
				inert={!open}
			>
				<div className="min-h-0 overflow-hidden">
					<div className="pr-1.5 pb-4 pl-12">
						<div className="flex flex-col gap-3 border-accent-soft border-l-2 pl-4">
							<div className="prose-body text-ink-2">
								<Prose value={project.detail} />
							</div>
							<span className="flex flex-wrap gap-1">
								{project.stack.map((chip) => (
									<span
										key={chip}
										className="rounded-full bg-chip px-2 py-1 font-mono text-mut text-tag"
									>
										{chip}
									</span>
								))}
							</span>
							<ProjectLink href={project.href} label={project.link} />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

/** Internal targets route through the router; everything else is a plain a. */
function ProjectLink({ href, label }: { href: string; label: string }) {
	const className = "tap-y self-start font-mono text-tag";
	return href.startsWith("/") ? (
		<Link to={href} search className={className}>
			{label}
		</Link>
	) : (
		<a href={href} className={className}>
			{label}
		</a>
	);
}
