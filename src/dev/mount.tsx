import { createRoot } from "react-dom/client";
import { ThemeJig } from "./ThemeJig";

export function mountThemeJig() {
	const host = document.createElement("div");
	host.id = "theme-jig";
	document.body.append(host);
	createRoot(host).render(<ThemeJig />);
}
