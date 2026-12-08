import type {
	AspectRatioPreset,
	BackdropPreset,
	CardTheme,
	FrameChrome,
	FrameConfig,
	OutputScale,
	SaveBehavior,
	SavedPreset,
	ShotFrameSettings,
} from "./types";

export const BUILTIN_BACKDROPS: readonly BackdropPreset[] = [
	{
		id: "aurora-indigo",
		name: "Aurora indigo",
		kind: "gradient",
		angleDeg: 135,
		stops: [
			{ offset: 0, color: "#4f46e5" },
			{ offset: 0.52, color: "#7c3aed" },
			{ offset: 1, color: "#ec4899" },
		],
		accentGlow: "rgba(56, 189, 248, 0.35)",
	},
	{
		id: "sunset-coral",
		name: "Sunset coral",
		kind: "gradient",
		angleDeg: 135,
		stops: [
			{ offset: 0, color: "#f97316" },
			{ offset: 0.55, color: "#ef4444" },
			{ offset: 1, color: "#db2777" },
		],
		accentGlow: "rgba(253, 224, 71, 0.28)",
	},
	{
		id: "ocean-deep",
		name: "Ocean deep",
		kind: "gradient",
		angleDeg: 140,
		stops: [
			{ offset: 0, color: "#0f172a" },
			{ offset: 0.55, color: "#0369a1" },
			{ offset: 1, color: "#06b6d4" },
		],
		accentGlow: "rgba(34, 211, 238, 0.28)",
	},
	{
		id: "emerald-mist",
		name: "Emerald mist",
		kind: "gradient",
		angleDeg: 130,
		stops: [
			{ offset: 0, color: "#065f46" },
			{ offset: 0.55, color: "#0d9488" },
			{ offset: 1, color: "#34d399" },
		],
		accentGlow: "rgba(167, 243, 208, 0.28)",
	},
	{
		id: "crimson-dusk",
		name: "Crimson dusk",
		kind: "gradient",
		angleDeg: 135,
		stops: [
			{ offset: 0, color: "#1e1b4b" },
			{ offset: 0.55, color: "#9f1239" },
			{ offset: 1, color: "#fb7185" },
		],
		accentGlow: "rgba(244, 114, 182, 0.25)",
	},
	{
		id: "slate-studio",
		name: "Slate studio",
		kind: "gradient",
		angleDeg: 150,
		stops: [
			{ offset: 0, color: "#1e293b" },
			{ offset: 0.5, color: "#334155" },
			{ offset: 1, color: "#0f172a" },
		],
		accentGlow: "rgba(148, 163, 184, 0.2)",
	},
	{
		id: "warm-sand",
		name: "Warm sand",
		kind: "gradient",
		angleDeg: 135,
		stops: [
			{ offset: 0, color: "#fef3c7" },
			{ offset: 0.55, color: "#fde68a" },
			{ offset: 1, color: "#fca5a5" },
		],
		accentGlow: "rgba(251, 146, 60, 0.22)",
	},
	{
		id: "midnight-neon",
		name: "Midnight neon",
		kind: "gradient",
		angleDeg: 125,
		stops: [
			{ offset: 0, color: "#09090b" },
			{ offset: 0.55, color: "#312e81" },
			{ offset: 1, color: "#0891b2" },
		],
		accentGlow: "rgba(168, 85, 247, 0.35)",
	},
	{
		id: "theme-solid",
		name: "Theme solid",
		kind: "solid",
		useThemeBackground: true,
		solidColor: "#1e293b",
	},
	{
		id: "transparent",
		name: "Transparent",
		kind: "transparent",
	},
];

export const DEFAULT_FRAME_CONFIG: FrameConfig = {
	backdropId: "aurora-indigo",
	customStart: "#6366f1",
	customEnd: "#ec4899",
	customAngle: 135,
	chrome: "dots-color",
	windowTitle: "",
	padding: 64,
	borderRadius: 16,
	shadowIntensity: 65,
	aspectRatio: "auto",
	outputScale: 2,
	cardTheme: "dark",
	fontSize: 15,
	showLineNumbers: true,
	attribution: "",
	showWatermark: false,
	watermarkText: "",
};

export const DEFAULT_SETTINGS: ShotFrameSettings = {
	outputFolder: "_framed",
	filenameSuffix: "-framed",
	saveBehavior: "insert-after",
	useMarkdownLinks: false,
	defaultConfig: { ...DEFAULT_FRAME_CONFIG },
	savedPresets: [],
};

const VALID_CHROMES: ReadonlySet<FrameChrome> = new Set([
	"dots-color",
	"dots-mono",
	"border",
	"none",
]);

const VALID_RATIOS: ReadonlySet<AspectRatioPreset> = new Set([
	"auto",
	"16:9",
	"4:3",
	"4:5",
	"1:1",
]);

const VALID_SAVE_BEHAVIORS: ReadonlySet<SaveBehavior> = new Set([
	"save-only",
	"insert-after",
	"replace-embed",
]);

const VALID_CARD_THEMES: ReadonlySet<CardTheme> = new Set(["dark", "light"]);

export function clampNumber(
	value: unknown,
	min: number,
	max: number,
	fallback: number,
): number {
	if (typeof value !== "number" || !Number.isFinite(value)) {
		return fallback;
	}
	return Math.min(max, Math.max(min, Math.round(value)));
}

function normalizeHexColor(value: unknown, fallback: string): string {
	if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
		return value.trim().toLowerCase();
	}
	return fallback;
}

export function clampConfig(raw: unknown): FrameConfig {
	const obj =
		raw && typeof raw === "object" ? (raw as Partial<FrameConfig>) : {};

	const backdropId =
		typeof obj.backdropId === "string" &&
		(obj.backdropId === "custom" ||
			BUILTIN_BACKDROPS.some((b) => b.id === obj.backdropId))
			? obj.backdropId
			: DEFAULT_FRAME_CONFIG.backdropId;

	const chrome = VALID_CHROMES.has(obj.chrome as FrameChrome)
		? (obj.chrome as FrameChrome)
		: DEFAULT_FRAME_CONFIG.chrome;

	const aspectRatio = VALID_RATIOS.has(obj.aspectRatio as AspectRatioPreset)
		? (obj.aspectRatio as AspectRatioPreset)
		: DEFAULT_FRAME_CONFIG.aspectRatio;

	const outputScale: OutputScale =
		obj.outputScale === 1 || obj.outputScale === 2
			? obj.outputScale
			: DEFAULT_FRAME_CONFIG.outputScale;

	const cardTheme = VALID_CARD_THEMES.has(obj.cardTheme as CardTheme)
		? (obj.cardTheme as CardTheme)
		: DEFAULT_FRAME_CONFIG.cardTheme;

	return {
		backdropId,
		customStart: normalizeHexColor(
			obj.customStart,
			DEFAULT_FRAME_CONFIG.customStart,
		),
		customEnd: normalizeHexColor(
			obj.customEnd,
			DEFAULT_FRAME_CONFIG.customEnd,
		),
		customAngle: clampNumber(
			obj.customAngle,
			0,
			360,
			DEFAULT_FRAME_CONFIG.customAngle,
		),
		chrome,
		windowTitle:
			typeof obj.windowTitle === "string"
				? obj.windowTitle.slice(0, 80)
				: DEFAULT_FRAME_CONFIG.windowTitle,
		padding: clampNumber(obj.padding, 16, 160, DEFAULT_FRAME_CONFIG.padding),
		borderRadius: clampNumber(
			obj.borderRadius,
			0,
			40,
			DEFAULT_FRAME_CONFIG.borderRadius,
		),
		shadowIntensity: clampNumber(
			obj.shadowIntensity,
			0,
			100,
			DEFAULT_FRAME_CONFIG.shadowIntensity,
		),
		aspectRatio,
		outputScale,
		cardTheme,
		fontSize: clampNumber(
			obj.fontSize,
			12,
			24,
			DEFAULT_FRAME_CONFIG.fontSize,
		),
		showLineNumbers:
			typeof obj.showLineNumbers === "boolean"
				? obj.showLineNumbers
				: DEFAULT_FRAME_CONFIG.showLineNumbers,
		attribution:
			typeof obj.attribution === "string"
				? obj.attribution.slice(0, 100)
				: DEFAULT_FRAME_CONFIG.attribution,
		showWatermark:
			typeof obj.showWatermark === "boolean"
				? obj.showWatermark
				: DEFAULT_FRAME_CONFIG.showWatermark,
		watermarkText:
			typeof obj.watermarkText === "string"
				? obj.watermarkText.slice(0, 60)
				: DEFAULT_FRAME_CONFIG.watermarkText,
	};
}

export function mergeSettings(raw: unknown): ShotFrameSettings {
	const obj =
		raw && typeof raw === "object" ? (raw as Partial<ShotFrameSettings>) : {};

	const saveBehavior = VALID_SAVE_BEHAVIORS.has(
		obj.saveBehavior as SaveBehavior,
	)
		? (obj.saveBehavior as SaveBehavior)
		: DEFAULT_SETTINGS.saveBehavior;

	const seenIds = new Set<string>();
	const savedPresets: SavedPreset[] = [];
	if (Array.isArray(obj.savedPresets)) {
		for (const item of obj.savedPresets) {
			if (!item || typeof item !== "object") {
				continue;
			}
			const candidate = item as Partial<SavedPreset>;
			const name =
				typeof candidate.name === "string" ? candidate.name.trim() : "";
			if (!name) {
				continue;
			}
			const id =
				typeof candidate.id === "string" &&
				candidate.id.trim() &&
				!seenIds.has(candidate.id.trim())
					? candidate.id.trim()
					: createPresetId(name, seenIds);
			seenIds.add(id);
			savedPresets.push({
				id,
				name: name.slice(0, 50),
				config: clampConfig(candidate.config),
			});
		}
	}

	return {
		outputFolder:
			typeof obj.outputFolder === "string"
				? obj.outputFolder.trim().replace(/^\/+|\/+$/g, "")
				: DEFAULT_SETTINGS.outputFolder,
		filenameSuffix:
			typeof obj.filenameSuffix === "string" && obj.filenameSuffix.trim()
				? obj.filenameSuffix.trim().slice(0, 24)
				: DEFAULT_SETTINGS.filenameSuffix,
		saveBehavior,
		useMarkdownLinks:
			typeof obj.useMarkdownLinks === "boolean"
				? obj.useMarkdownLinks
				: DEFAULT_SETTINGS.useMarkdownLinks,
		defaultConfig: clampConfig(obj.defaultConfig),
		savedPresets,
	};
}

export function createPresetId(name: string, existingIds: Set<string>): string {
	const base =
		name
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || "preset";

	if (!existingIds.has(base)) {
		return base;
	}
	let index = 2;
	while (existingIds.has(`${base}-${index}`)) {
		index += 1;
	}
	return `${base}-${index}`;
}

export function getBackdropPreset(id: string): BackdropPreset | undefined {
	return BUILTIN_BACKDROPS.find((preset) => preset.id === id);
}
