import { createFileRoute } from "@tanstack/react-router";
import { CvLink, Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { Elsewhere } from "../components/sections/Elsewhere";
import { Intro } from "../components/sections/Intro";
import { Projects } from "../components/sections/Projects";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	return (
		<div className="flex min-h-dvh flex-col">
			<Header actions={<CvLink />} />
			<div className="grid flex-1 grid-cols-1 grid-rows-[1fr_auto_auto] gap-x-12 gap-y-12 px-gutter pt-12 pb-12 [grid-template-areas:'content'_'sidebar'_'footer'] md:grid-cols-[minmax(16rem,19rem)_1fr] md:grid-rows-[1fr_auto] md:[grid-template-areas:'sidebar_content'_'sidebar_footer']">
				<main className="flex min-w-0 flex-wrap content-start items-start justify-center gap-12 [grid-area:content]">
					<div className="mx-auto flex min-w-0 max-w-[80ch] flex-[1_1_40rem] flex-col gap-8">
						<Intro />
					</div>
					<div className="flex min-w-0 max-w-140 flex-[1_1_30rem] flex-col gap-8">
						<Projects />
					</div>
				</main>
				<div className="[grid-area:sidebar]">
					<Sidebar />
				</div>
				<footer className="min-w-0 self-end [grid-area:footer]">
					<Elsewhere />
				</footer>
			</div>
		</div>
	);
}
