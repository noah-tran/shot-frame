import { describe, expect, it } from "vitest";
import {
	MAX_LOGICAL_DIMENSION,
	computeCanvasLayout,
	computeCodeCardDimensions,
	computeQuoteCardDimensions,
	parseAspectRatio,
	wrapCodeLines,
	wrapQuoteLines,
} from "../src/core/geometry";

describe("geometry", () => {
	it("parses aspect ratio presets accurately", () => {
		expect(parseAspectRatio("auto")).toBeNull();
		expect(parseAspectRatio("16:9")).toBeCloseTo(16 / 9, 5);
		expect(parseAspectRatio("4:3")).toBeCloseTo(4 / 3, 5);
		expect(parseAspectRatio("4:5")).toBeCloseTo(4 / 5, 5);
		expect(parseAspectRatio("1:1")).toBe(1);
	});

	it("centers card with auto aspect ratio and chrome header", () => {
		const layout = computeCanvasLayout({
			contentWidth: 800,
			contentHeight: 500,
			padding: 64,
			aspectRatio: "auto",
			chrome: "dots-color",
			windowTitle: "demo.png",
			hasLanguageBadge: false,
			watermarkHeight: 0,
		});

		expect(layout.headerHeight).toBe(38);
		expect(layout.cardWidth).toBe(800);
		expect(layout.cardHeight).toBe(538);
		expect(layout.canvasWidth).toBe(928);
		expect(layout.canvasHeight).toBe(666);
		expect(layout.cardX).toBe(64);
		expect(layout.cardY).toBe(64);
	});

	it("expands canvas to match 16:9 and 1:1 aspect ratios", () => {
		const wide = computeCanvasLayout({
			contentWidth: 400,
			contentHeight: 400,
			padding: 40,
			aspectRatio: "16:9",
			chrome: "none",
			windowTitle: "",
			hasLanguageBadge: false,
			watermarkHeight: 0,
		});
		expect(wide.canvasWidth / wide.canvasHeight).toBeCloseTo(16 / 9, 2);

		const square = computeCanvasLayout({
			contentWidth: 800,
			contentHeight: 400,
			padding: 40,
			aspectRatio: "1:1",
			chrome: "none",
			windowTitle: "",
			hasLanguageBadge: false,
			watermarkHeight: 0,
		});
		expect(square.canvasWidth).toBe(square.canvasHeight);
	});

	it("caps 4K images to MAX_LOGICAL_DIMENSION proportionally", () => {
		const layout = computeCanvasLayout({
			contentWidth: 3840,
			contentHeight: 2160,
			padding: 80,
			aspectRatio: "auto",
			chrome: "dots-color",
			windowTitle: "",
			hasLanguageBadge: false,
			watermarkHeight: 0,
		});

		expect(layout.canvasWidth).toBe(MAX_LOGICAL_DIMENSION);
		expect(layout.scaleFactor).toBeLessThan(1);
		expect(layout.cardWidth).toBeLessThan(3840);
	});

	it("wraps long code lines preserving indentation", () => {
		const lines = wrapCodeLines(
			"  const message = 'hello world from a very long line of typescript code';",
			30,
		);
		expect(lines.length).toBeGreaterThan(1);
		expect(lines[1].startsWith("  ")).toBe(true);
	});

	it("wraps quote paragraphs and computes card dimensions", () => {
		const lines = wrapQuoteLines(
			"First paragraph with several words to wrap cleanly.\n\nSecond short line.",
			25,
		);
		expect(lines).toContain("");
		expect(lines[lines.length - 1]).toBe("Second short line.");

		const codeDims = computeCodeCardDimensions(["const a = 1;"], 15, true);
		expect(codeDims.width).toBeGreaterThanOrEqual(420);
		expect(codeDims.height).toBeGreaterThanOrEqual(140);

		const quoteDims = computeQuoteCardDimensions(lines, "My Note", 15);
		expect(quoteDims.width).toBeGreaterThanOrEqual(480);
		expect(quoteDims.height).toBeGreaterThanOrEqual(200);
	});
});
