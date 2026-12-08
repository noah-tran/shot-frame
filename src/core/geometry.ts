import type { AspectRatioPreset, CanvasLayout, FrameChrome } from "../types";

export const MAX_LOGICAL_DIMENSION = 2048;

export function parseAspectRatio(preset: AspectRatioPreset): number | null {
	switch (preset) {
		case "16:9":
			return 16 / 9;
		case "4:3":
			return 4 / 3;
		case "4:5":
			return 4 / 5;
		case "1:1":
			return 1;
		case "auto":
		default:
			return null;
	}
}

export function getHeaderHeight(
	chrome: FrameChrome,
	windowTitle: string,
	hasLanguageBadge: boolean,
): number {
	if (chrome === "dots-color" || chrome === "dots-mono") {
		return 38;
	}
	if (windowTitle.trim().length > 0 || hasLanguageBadge) {
		return 34;
	}
	return 0;
}

export interface ComputeLayoutParams {
	contentWidth: number;
	contentHeight: number;
	padding: number;
	aspectRatio: AspectRatioPreset;
	chrome: FrameChrome;
	windowTitle: string;
	hasLanguageBadge: boolean;
	watermarkHeight: number;
	maxDimension?: number;
}

export function computeCanvasLayout(params: ComputeLayoutParams): CanvasLayout {
	const safeContentW = Math.max(64, Math.round(params.contentWidth));
	const safeContentH = Math.max(64, Math.round(params.contentHeight));
	const maxDim = Math.max(256, params.maxDimension ?? MAX_LOGICAL_DIMENSION);

	const headerHeight = getHeaderHeight(
		params.chrome,
		params.windowTitle,
		params.hasLanguageBadge,
	);
	const rawCardW = safeContentW;
	const rawCardH = safeContentH + headerHeight;

	const rawTotalW = rawCardW + params.padding * 2;
	const rawTotalH = rawCardH + params.padding * 2 + params.watermarkHeight;

	const targetRatio = parseAspectRatio(params.aspectRatio);
	let canvasW = rawTotalW;
	let canvasH = rawTotalH;

	if (targetRatio !== null) {
		const currentRatio = rawTotalW / rawTotalH;
		if (currentRatio < targetRatio) {
			canvasW = Math.round(rawTotalH * targetRatio);
		} else if (currentRatio > targetRatio) {
			canvasH = Math.round(rawTotalW / targetRatio);
		}
	}

	const largestEdge = Math.max(canvasW, canvasH);
	const scaleFactor = largestEdge > maxDim ? maxDim / largestEdge : 1;

	const finalCanvasW = Math.max(128, Math.round(canvasW * scaleFactor));
	const finalCanvasH = Math.max(128, Math.round(canvasH * scaleFactor));
	const finalCardW = Math.max(48, Math.round(rawCardW * scaleFactor));
	const finalCardH = Math.max(48, Math.round(rawCardH * scaleFactor));
	const finalHeaderH = Math.round(headerHeight * scaleFactor);
	const finalWatermarkH = Math.round(params.watermarkHeight * scaleFactor);

	const cardX = Math.round((finalCanvasW - finalCardW) / 2);
	const availableHeight = finalCanvasH - finalWatermarkH;
	const cardY = Math.round((availableHeight - finalCardH) / 2);

	return {
		canvasWidth: finalCanvasW,
		canvasHeight: finalCanvasH,
		cardX,
		cardY,
		cardWidth: finalCardW,
		cardHeight: finalCardH,
		contentX: cardX,
		contentY: cardY + finalHeaderH,
		contentWidth: finalCardW,
		contentHeight: finalCardH - finalHeaderH,
		headerHeight: finalHeaderH,
		scaleFactor,
	};
}

export function wrapCodeLines(code: string, maxCharsPerLine: number): string[] {
	const limit = Math.max(20, Math.floor(maxCharsPerLine));
	const normalized = code.replace(/\r\n/g, "\n").replace(/\t/g, "  ");
	const rawLines = normalized.split("\n");
	const wrapped: string[] = [];

	for (const rawLine of rawLines) {
		if (rawLine.length <= limit) {
			wrapped.push(rawLine);
			continue;
		}
		const indentMatch = rawLine.match(/^(\s*)/);
		const indent = indentMatch ? indentMatch[1].slice(0, Math.floor(limit / 2)) : "";
		let remaining = rawLine;
		let first = true;
		while (remaining.length > limit) {
			const chunkLimit = first ? limit : Math.max(10, limit - indent.length);
			let breakAt = remaining.lastIndexOf(" ", chunkLimit);
			if (breakAt <= (first ? 0 : indent.length)) {
				breakAt = chunkLimit;
			}
			const chunk = remaining.slice(0, breakAt);
			wrapped.push(first ? chunk : `${indent}${chunk.trimStart()}`);
			remaining = remaining.slice(breakAt).trimStart();
			first = false;
		}
		if (remaining.length > 0) {
			wrapped.push(first ? remaining : `${indent}${remaining}`);
		}
	}

	return wrapped.length > 0 ? wrapped : [""];
}

export function wrapQuoteLines(text: string, maxCharsPerLine: number): string[] {
	const limit = Math.max(18, Math.floor(maxCharsPerLine));
	const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
	const lines: string[] = [];

	for (const paragraph of paragraphs) {
		const trimmed = paragraph.trim();
		if (!trimmed) {
			if (lines.length > 0 && lines[lines.length - 1] !== "") {
				lines.push("");
			}
			continue;
		}
		const words = trimmed.split(/\s+/);
		let current = "";
		for (const word of words) {
			if (!current) {
				if (word.length <= limit) {
					current = word;
				} else {
					let rest = word;
					while (rest.length > limit) {
						lines.push(rest.slice(0, limit));
						rest = rest.slice(limit);
					}
					current = rest;
				}
				continue;
			}
			if (current.length + 1 + word.length <= limit) {
				current = `${current} ${word}`;
			} else {
				lines.push(current);
				if (word.length <= limit) {
					current = word;
				} else {
					let rest = word;
					while (rest.length > limit) {
						lines.push(rest.slice(0, limit));
						rest = rest.slice(limit);
					}
					current = rest;
				}
			}
		}
		if (current) {
			lines.push(current);
		}
	}

	while (lines.length > 1 && lines[lines.length - 1] === "") {
		lines.pop();
	}

	return lines.length > 0 ? lines : [""];
}

export function computeCodeCardDimensions(
	lines: string[],
	fontSize: number,
	showLineNumbers: boolean,
): { width: number; height: number } {
	const charWidth = fontSize * 0.61;
	const lineHeight = Math.round(fontSize * 1.55);
	const longestLine = lines.reduce((max, line) => Math.max(max, line.length), 0);
	const gutterWidth = showLineNumbers
		? String(Math.max(1, lines.length)).length * charWidth + 24
		: 0;
	const innerPadX = 48;
	const innerPadY = 40;

	const width = Math.min(
		1120,
		Math.max(420, Math.round(longestLine * charWidth + gutterWidth + innerPadX)),
	);
	const height = Math.max(
		140,
		Math.round(lines.length * lineHeight + innerPadY),
	);
	return { width, height };
}

export function computeQuoteCardDimensions(
	lines: string[],
	attribution: string,
	fontSize: number,
): { width: number; height: number } {
	const quoteFontSize = Math.round(fontSize * 1.35);
	const lineHeight = Math.round(quoteFontSize * 1.5);
	const avgCharWidth = quoteFontSize * 0.54;
	const longestLine = lines.reduce((max, line) => Math.max(max, line.length), 0);
	const attrExtra = attribution.trim().length > 0 ? 52 : 0;

	const width = Math.min(
		920,
		Math.max(480, Math.round(longestLine * avgCharWidth + 96)),
	);
	const height = Math.max(
		200,
		Math.round(lines.length * lineHeight + 96 + attrExtra),
	);
	return { width, height };
}
