export type BackdropKind = "gradient" | "solid" | "transparent";

export type FrameChrome = "dots-color" | "dots-mono" | "border" | "none";

export type AspectRatioPreset = "auto" | "16:9" | "4:3" | "4:5" | "1:1";

export type OutputScale = 1 | 2;

export type CardTheme = "dark" | "light";

export type SaveBehavior = "save-only" | "insert-after" | "replace-embed";

export interface GradientStop {
	offset: number;
	color: string;
}

export interface BackdropPreset {
	id: string;
	name: string;
	kind: BackdropKind;
	angleDeg?: number;
	stops?: GradientStop[];
	accentGlow?: string;
	solidColor?: string;
	useThemeBackground?: boolean;
}

export interface FrameConfig {
	backdropId: string;
	customStart: string;
	customEnd: string;
	customAngle: number;
	chrome: FrameChrome;
	windowTitle: string;
	padding: number;
	borderRadius: number;
	shadowIntensity: number;
	aspectRatio: AspectRatioPreset;
	outputScale: OutputScale;
	cardTheme: CardTheme;
	fontSize: number;
	showLineNumbers: boolean;
	attribution: string;
	showWatermark: boolean;
	watermarkText: string;
}

export interface SavedPreset {
	id: string;
	name: string;
	config: FrameConfig;
}

export interface ShotFrameSettings {
	outputFolder: string;
	filenameSuffix: string;
	saveBehavior: SaveBehavior;
	useMarkdownLinks: boolean;
	defaultConfig: FrameConfig;
	savedPresets: SavedPreset[];
}

export interface EmbedTarget {
	kind: "wikilink" | "markdown";
	raw: string;
	linkTarget: string;
	startCh: number;
	endCh: number;
}

export type CardSource =
	| {
			kind: "image";
			image: HTMLImageElement;
			width: number;
			height: number;
			suggestedName: string;
	  }
	| {
			kind: "code";
			code: string;
			language: string;
			suggestedName: string;
	  }
	| {
			kind: "quote";
			text: string;
			suggestedName: string;
	  };

export interface CanvasLayout {
	canvasWidth: number;
	canvasHeight: number;
	cardX: number;
	cardY: number;
	cardWidth: number;
	cardHeight: number;
	contentX: number;
	contentY: number;
	contentWidth: number;
	contentHeight: number;
	headerHeight: number;
	scaleFactor: number;
}

export interface ResolvedThemeColors {
	themeBackground: string;
	themeSurface: string;
	themeText: string;
	themeMuted: string;
	themeAccent: string;
	isDark: boolean;
}

export type CodeTokenKind =
	| "plain"
	| "keyword"
	| "string"
	| "number"
	| "comment"
	| "operator";

export interface CodeToken {
	kind: CodeTokenKind;
	text: string;
}
