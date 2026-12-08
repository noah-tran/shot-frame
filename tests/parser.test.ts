import { describe, expect, it } from "vitest";
import {
	extractImageEmbedAtCursor,
	formatVaultImageLink,
	parseSelectionSource,
	resolveUniqueOutputPath,
	resolveUniqueOutputPathWithCheck,
	sanitizeFilename,
	tokenizeCodeLine,
} from "../src/core/parser";

describe("parser", () => {
	it("detects fenced code blocks with backticks and tildes", () => {
		const tsBlock = parseSelectionSource("```ts\nconst x = 42;\n```", "Note");
		expect(tsBlock).toEqual({
			kind: "code",
			code: "const x = 42;",
			language: "ts",
		});

		const tildeBlock = parseSelectionSource("~~~python\nprint('hi')\n~~~");
		expect(tildeBlock).toEqual({
			kind: "code",
			code: "print('hi')",
			language: "python",
		});
	});

	it("strips blockquote prefixes and preserves note attribution for quotes", () => {
		const parsed = parseSelectionSource(
			"> Simpler systems fail less often.\n> — Field notes",
			"Design Principles",
		);
		expect(parsed).toEqual({
			kind: "quote",
			text: "Simpler systems fail less often.\n— Field notes",
			suggestedAttribution: "Design Principles",
		});
	});

	it("extracts wikilink and markdown image embeds at cursor", () => {
		const wikiLine = "See ![[assets/screenshot.png|400]] for details.";
		const hit = extractImageEmbedAtCursor(wikiLine, 12);
		expect(hit).toEqual({
			kind: "wikilink",
			raw: "![[assets/screenshot.png|400]]",
			linkTarget: "assets/screenshot.png",
			startCh: 4,
			endCh: 34,
		});
		expect(extractImageEmbedAtCursor(wikiLine, 0)).toBeNull();

		const mdLine = "Look: ![alt text](images/my%20shot.png) end";
		const mdHit = extractImageEmbedAtCursor(mdLine, 15);
		expect(mdHit?.kind).toBe("markdown");
		expect(mdHit?.linkTarget).toBe("images/my shot.png");

		const remoteLine = "![remote](https://example.com/a.png)";
		expect(extractImageEmbedAtCursor(remoteLine, 10)).toBeNull();
	});

	it("sanitizes filenames and resolves unique vault paths", () => {
		expect(sanitizeFilename("My: Weird/Shot*Name?")).toBe(
			"My-Weird-Shot-Name",
		);
		expect(sanitizeFilename("   ")).toBe("shot-frame");

		const existing = new Set([
			"_framed/demo-framed.png",
			"_framed/demo-framed-2.png",
		]);
		expect(
			resolveUniqueOutputPath("_framed", "demo", "-framed", existing),
		).toBe("_framed/demo-framed-3.png");
		expect(
			resolveUniqueOutputPath("", "fresh", "-framed", existing),
		).toBe("fresh-framed.png");
		expect(
			resolveUniqueOutputPathWithCheck(
				"_framed",
				"demo",
				"-framed",
				(candidate) => existing.has(candidate),
			),
		).toBe("_framed/demo-framed-3.png");
	});

	it("formats wikilinks and standard markdown image links", () => {
		expect(formatVaultImageLink("_framed/my shot.png", false)).toBe(
			"![[_framed/my shot.png]]",
		);
		expect(formatVaultImageLink("_framed/my shot.png", true)).toBe(
			"![](_framed/my%20shot.png)",
		);
	});

	it("tokenizes code lines into keywords, strings, numbers, and comments", () => {
		const tokens = tokenizeCodeLine(
			'const count = 42; // "ignored"',
			"ts",
		);
		expect(tokens.some((t) => t.kind === "keyword" && t.text === "const")).toBe(
			true,
		);
		expect(tokens.some((t) => t.kind === "number" && t.text === "42")).toBe(
			true,
		);
		expect(
			tokens.some((t) => t.kind === "comment" && t.text.startsWith("//")),
		).toBe(true);
	});
});
