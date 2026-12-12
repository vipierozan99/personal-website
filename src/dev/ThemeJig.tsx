import {
	type CSSProperties,
	type ReactNode,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	applyPalette,
	BASES,
	type Base,
	CONTRAST_FLOOR,
	clampToSrgb,
	clearPalette,
	contrastReport,
	DEFAULT_SETTINGS,
	deriveDark,
	formatColor,
	HARMONIES,
	type Harmony,
	harmonise,
	inSrgb,
	maxChroma,
	type Oklch,
	type Palette,
	parseColor,
	readPalette,
	SCHEMES,
	type Scheme,
	type Settings,
	toCss,
} from "./palette";

const STORAGE = "theme-jig";

type Stored = { palette: Palette; settings: Record<Scheme, Settings> };

const fromCss = () =>
	readPalette((name) =>
		getComputedStyle(document.documentElement).getPropertyValue(name),
	);

function load(defaults: Palette): Stored {
	try {
		const raw = localStorage.getItem(STORAGE);
		if (raw) return JSON.parse(raw) as Stored;
	} catch {
		// Corrupt or unavailable storage: start from the stylesheet.
	}
	return {
		palette: defaults,
		settings: { light: DEFAULT_SETTINGS, dark: DEFAULT_SETTINGS },
	};
}

const currentScheme = (): Scheme =>
	document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/**
 * Dev-only palette editor for the eight base colours in index.css. Styled
 * inline, never with utility classes: Tailwind skips src/dev (index.css), so
 * nothing here can leak into the production stylesheet, and the panel stays
 * legible whatever palette it is editing.
 */
export function ThemeJig() {
	// Read before anything is applied, so Reset knows what index.css says.
	const [defaults] = useState(fromCss);
	const [state, setState] = useState(() => load(defaults));
	const [open, setOpen] = useState(false);
	const [scheme, setScheme] = useState(currentScheme);
	const [report, setReport] = useState<ReturnType<typeof contrastReport>>([]);
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		applyPalette(state.palette);
		localStorage.setItem(STORAGE, JSON.stringify(state));
		setReport(contrastReport());
	}, [state]);

	useEffect(() => {
		// The site's own toggle flips data-theme; follow it.
		const observer = new MutationObserver(() => {
			setScheme(currentScheme());
			setReport(contrastReport());
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-theme"],
		});
		return () => observer.disconnect();
	}, []);

	const settings = state.settings[scheme];
	const bases = state.palette[scheme];

	const update = (nextBases: typeof bases, nextSettings = settings) =>
		setState((current) => ({
			palette: {
				...current.palette,
				[scheme]: harmonise(nextBases, nextSettings),
			},
			settings: { ...current.settings, [scheme]: nextSettings },
		}));

	const setBase = (base: Base, color: Oklch) =>
		update({ ...bases, [base]: color });

	const setSettings = (patch: Partial<Settings>) =>
		update(bases, { ...settings, ...patch });

	const show = (next: Scheme) => {
		document.documentElement.dataset.theme = next;
		localStorage.theme = next;
	};

	const copy = async () => {
		await navigator.clipboard.writeText(toCss(state.palette));
		setCopied(true);
		setTimeout(() => setCopied(false), 1200);
	};

	const reset = () => {
		clearPalette();
		localStorage.removeItem(STORAGE);
		setState(load(defaults));
	};

	if (!open) {
		return (
			<button type="button" style={styles.pill} onClick={() => setOpen(true)}>
				theme
			</button>
		);
	}

	return (
		<div style={styles.panel}>
			<div style={styles.row}>
				{SCHEMES.map((option) => (
					<button
						key={option}
						type="button"
						style={option === scheme ? styles.tabOn : styles.tab}
						onClick={() => show(option)}
					>
						{option}
					</button>
				))}
				<span style={{ flex: 1 }} />
				<button type="button" style={styles.tab} onClick={() => setOpen(false)}>
					×
				</button>
			</div>

			{BASES.map((base) => (
				<BaseEditor
					key={base}
					base={base}
					color={bases[base]}
					hueLocked={
						(base === "ink" && settings.tintedNeutrals) ||
						(base === "accent" && HARMONIES[settings.harmony] !== null) ||
						(base === "accent-2" && settings.accent2Offset !== null)
					}
					onChange={(color) => setBase(base, color)}
				/>
			))}

			<Section title="harmony (hues anchored on paper)">
				<label style={styles.row}>
					accent
					<select
						style={styles.input}
						value={settings.harmony}
						onChange={(event) =>
							setSettings({ harmony: event.target.value as Harmony })
						}
					>
						{Object.entries(HARMONIES).map(([name, offset]) => (
							<option key={name} value={name}>
								{offset === null ? name : `${name} (+${offset}°)`}
							</option>
						))}
					</select>
				</label>
				<label style={styles.row}>
					<input
						type="checkbox"
						checked={settings.tintedNeutrals}
						onChange={(event) =>
							setSettings({ tintedNeutrals: event.target.checked })
						}
					/>
					tinted neutrals (ink takes paper's hue)
				</label>
				<label style={styles.row}>
					<input
						type="checkbox"
						checked={settings.accent2Offset !== null}
						onChange={(event) =>
							setSettings({ accent2Offset: event.target.checked ? 5 : null })
						}
					/>
					accent-2 = accent +
					<input
						type="number"
						style={{ ...styles.input, width: 56 }}
						disabled={settings.accent2Offset === null}
						value={settings.accent2Offset ?? 0}
						onChange={(event) =>
							setSettings({ accent2Offset: Number(event.target.value) })
						}
					/>
					°
				</label>
			</Section>

			<Section
				title={`contrast on paper (${scheme}, floor ${CONTRAST_FLOOR}:1)`}
			>
				{report.map(({ token, ratio }) => (
					<div key={token} style={styles.row}>
						<span style={{ flex: 1 }}>{token}</span>
						<span
							style={{ color: ratio < CONTRAST_FLOOR ? "#ff6b6b" : "#8fd18f" }}
						>
							{ratio.toFixed(2)}
						</span>
					</div>
				))}
			</Section>

			<div style={styles.row}>
				<button
					type="button"
					style={styles.tab}
					title="Overwrite the dark bases with ones derived from light"
					onClick={() =>
						setState((current) => ({
							...current,
							palette: {
								...current.palette,
								dark: harmonise(
									deriveDark(current.palette.light),
									current.settings.dark,
								),
							},
						}))
					}
				>
					derive dark
				</button>
				<button type="button" style={styles.tab} onClick={copy}>
					{copied ? "copied" : "copy css"}
				</button>
				<button type="button" style={styles.tab} onClick={reset}>
					reset
				</button>
			</div>
		</div>
	);
}

function BaseEditor({
	base,
	color,
	hueLocked,
	onChange,
}: {
	base: Base;
	color: Oklch;
	hueLocked: boolean;
	onChange: (color: Oklch) => void;
}) {
	const text = formatColor(color);
	const [draft, setDraft] = useState(text);
	useEffect(() => setDraft(text), [text]);
	const ceiling = useMemo(
		() => maxChroma(color.l, color.h),
		[color.l, color.h],
	);
	const gamutOk = inSrgb(color);

	const commit = () => {
		const parsed = parseColor(draft);
		if (parsed) onChange(parsed);
		else setDraft(text);
	};

	return (
		<Section title={base}>
			<div style={styles.row}>
				<span style={{ ...styles.swatch, background: text }} />
				<input
					style={{ ...styles.input, flex: 1 }}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onBlur={commit}
					onKeyDown={(event) => event.key === "Enter" && commit()}
				/>
			</div>
			<Slider
				label="L"
				value={color.l}
				max={1}
				step={0.001}
				onChange={(l) => onChange({ ...color, l })}
			/>
			<Slider
				label="C"
				value={color.c}
				max={0.37}
				step={0.001}
				marker={ceiling / 0.37}
				onChange={(c) => onChange({ ...color, c })}
			/>
			<Slider
				label="H"
				value={color.h}
				max={360}
				step={0.5}
				disabled={hueLocked}
				onChange={(h) => onChange({ ...color, h })}
			/>
			{!gamutOk && (
				<div style={styles.row}>
					<span style={{ color: "#ffb347", flex: 1 }}>
						outside sRGB (max C {ceiling.toFixed(3)})
					</span>
					<button
						type="button"
						style={styles.tab}
						onClick={() => onChange(clampToSrgb(color))}
					>
						clamp
					</button>
				</div>
			)}
		</Section>
	);
}

function Slider({
	label,
	value,
	max,
	step,
	marker,
	disabled,
	onChange,
}: {
	label: string;
	value: number;
	max: number;
	step: number;
	/** 0–1 position of a tick on the track: the sRGB chroma ceiling. */
	marker?: number;
	disabled?: boolean;
	onChange: (value: number) => void;
}) {
	return (
		<label style={styles.row}>
			<span style={{ width: 10 }}>{label}</span>
			<span style={{ position: "relative", flex: 1, display: "flex" }}>
				<input
					type="range"
					min={0}
					max={max}
					step={step}
					value={value}
					disabled={disabled}
					style={{ flex: 1 }}
					onChange={(event) => onChange(Number(event.target.value))}
				/>
				{marker !== undefined && (
					<span
						style={{ ...styles.marker, left: `${Math.min(marker, 1) * 100}%` }}
					/>
				)}
			</span>
			<span style={{ width: 44, textAlign: "right" }}>
				{disabled ? "lock" : +value.toFixed(3)}
			</span>
		</label>
	);
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div style={styles.section}>
			<div style={styles.title}>{title}</div>
			{children}
		</div>
	);
}

const ui = "#1b1b1b";

const styles = {
	pill: {
		position: "fixed",
		right: 12,
		bottom: 12,
		zIndex: 2147483647,
		padding: "6px 10px",
		borderRadius: 999,
		border: "1px solid #444",
		background: ui,
		color: "#eee",
		font: "11px ui-monospace, monospace",
		cursor: "pointer",
	},
	panel: {
		position: "fixed",
		right: 12,
		bottom: 12,
		zIndex: 2147483647,
		width: 320,
		maxHeight: "85vh",
		overflowY: "auto",
		padding: 10,
		borderRadius: 8,
		border: "1px solid #444",
		background: ui,
		color: "#ddd",
		font: "11px/1.4 ui-monospace, monospace",
		boxShadow: "0 8px 24px rgb(0 0 0 / 0.4)",
	},
	row: { display: "flex", alignItems: "center", gap: 6, margin: "3px 0" },
	section: { borderTop: "1px solid #333", padding: "6px 0" },
	title: { color: "#999", marginBottom: 2 },
	tab: {
		padding: "3px 8px",
		borderRadius: 4,
		border: "1px solid #444",
		background: "#262626",
		color: "#ddd",
		font: "inherit",
		cursor: "pointer",
	},
	tabOn: {
		padding: "3px 8px",
		borderRadius: 4,
		border: "1px solid #aaa",
		background: "#3a3a3a",
		color: "#fff",
		font: "inherit",
		cursor: "pointer",
	},
	input: {
		background: "#262626",
		color: "#eee",
		border: "1px solid #444",
		borderRadius: 4,
		padding: "2px 4px",
		font: "inherit",
	},
	swatch: {
		width: 18,
		height: 18,
		borderRadius: 4,
		border: "1px solid #555",
		flexShrink: 0,
	},
	marker: {
		position: "absolute",
		top: -2,
		bottom: -2,
		width: 2,
		background: "#ffb347",
		pointerEvents: "none",
	},
} satisfies Record<string, CSSProperties>;
