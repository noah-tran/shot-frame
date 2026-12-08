import { describe, expect, it } from "vitest";
import {
	BUILTIN_BACKDROPS,
	DEFAULT_FRAME_CONFIG,
	DEFAULT_SETTINGS,
	clampConfig,
	createPresetId,
	getBackdropPreset,
	mergeSettings,
} from "../src/presets";

describe("presets", () => {
	it("provides 10 built-in backdrops including transparent and theme-solid", () => {
		expect(BUILTIN_BACKDROPS.length).toBe(10);
		expect(getBackdropPreset("transparent")?.kind).toBe("transparent");
		expect(getBackdropPreset("theme-solid")?.useThemeBackground).toBe(true);
		expect(getBackdropPreset("nonexistent")).toBeUndefined();
	});

	it("clamps out-of-range numeric and invalid enum values", () => {
		const clamped = clampConfig({
			backdropId: "invalid-id",
			customStart: "not-a-color",
			customEnd: "#ABCDEF",
			customAngle: 999,
			chrome: "unknown" as never,
			padding: 2,
			borderRadius: 200,
			shadowIntensity: -20,
			aspectRatio: "21:9" as never,
			outputScale: 4 as never,
			fontSize: 99,
		});

		expect(clamped.backdropId).toBe(DEFAULT_FRAME_CONFIG.backdropId);
		expect(clamped.customStart).toBe(DEFAULT_FRAME_CONFIG.customStart);
		expect(clamped.customEnd).toBe("#abcdef");
		expect(clamped.customAngle).toBe(360);
		expect(clamped.chrome).toBe(DEFAULT_FRAME_CONFIG.chrome);
		expect(clamped.padding).toBe(16);
		expect(clamped.borderRadius).toBe(40);
		expect(clamped.shadowIntensity).toBe(0);
		expect(clamped.aspectRatio).toBe("auto");
		expect(clamped.outputScale).toBe(2);
		expect(clamped.fontSize).toBe(24);
	});

	it("merges partial or malformed settings safely", () => {
		const merged = mergeSettings({
			outputFolder: "/custom/shots/",
			filenameSuffix: " ",
			saveBehavior: "replace-embed",
			useMarkdownLinks: true,
			savedPresets: [
				{ id: "a", name: "Clean Dark", config: { padding: 48 } },
				{ id: "a", name: "Clean Dark", config: { padding: 80 } },
				{ id: "bad", name: "   ", config: {} },
				null,
			],
		});

		expect(merged.outputFolder).toBe("custom/shots");
		expect(merged.filenameSuffix).toBe(DEFAULT_SETTINGS.filenameSuffix);
		expect(merged.saveBehavior).toBe("replace-embed");
		expect(merged.useMarkdownLinks).toBe(true);
		expect(merged.savedPresets).toHaveLength(2);
		expect(merged.savedPresets[0].id).toBe("a");
		expect(merged.savedPresets[1].id).toBe("clean-dark");
		expect(merged.savedPresets[1].config.padding).toBe(80);
	});

	it("generates unique slugified preset IDs on collision", () => {
		const existing = new Set(["my-preset", "my-preset-2"]);
		expect(createPresetId("My Preset!", existing)).toBe("my-preset-3");
		expect(createPresetId("   ", existing)).toBe("preset");
	});
});
