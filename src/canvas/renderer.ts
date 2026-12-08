import {
	computeCanvasLayout,
	computeCodeCardDimensions,
	computeQuoteCardDimensions,
	wrapCodeLines,
	wrapQuoteLines,
} from "../core/geometry";
import { tokenizeCodeLine } from "../core/parser";
import { getBackdropPreset } from "../presets";
import type {
	CanvasLayout,
	CardSource,
	CodeTokenKind,
	FrameConfig,
	ResolvedThemeColors,
} from "../types";

export function drawRoundedRectPath(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
): void {
	const r = Math.max(0, Math.min(radius, width / 2, height / 2));
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + width - r, y);
	ctx.quadraticCurveTo(x + width, y, x + width, y + r);
	ctx.lineTo(x + width, y + height - r);
	ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
	ctx.lineTo(x + r, y + height);
	ctx.quadraticCurveTo(x, y + height, x, y + height - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}

function drawBackdrop(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	config: FrameConfig,
	themeColors: ResolvedThemeColors,
): void {
	if (config.backdropId === "custom") {
		const angleRad = ((config.customAngle - 90) * Math.PI) / 180;
		const cx = width / 2;
		const cy = height / 2;
		const halfDiag = Math.sqrt(width * width + height * height) / 2;
		const dx = Math.cos(angleRad) * halfDiag;
		const dy = Math.sin(angleRad) * halfDiag;
		const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
		grad.addColorStop(0, config.customStart);
		grad.addColorStop(1, config.customEnd);
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, width, height);
		return;
	}

	const preset = getBackdropPreset(config.backdropId);
	if (!preset || preset.kind === "transparent") {
		return;
	}

	if (preset.kind === "solid") {
		ctx.fillStyle = preset.useThemeBackground
			? themeColors.themeBackground
			: preset.solidColor ?? "#1e293b";
		ctx.fillRect(0, 0, width, height);
		return;
	}

	const angleRad = (((preset.angleDeg ?? 135) - 90) * Math.PI) / 180;
	const cx = width / 2;
	const cy = height / 2;
	const halfDiag = Math.sqrt(width * width + height * height) / 2;
	const dx = Math.cos(angleRad) * halfDiag;
	const dy = Math.sin(angleRad) * halfDiag;
	const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
	const stops = preset.stops ?? [
		{ offset: 0, color: "#4f46e5" },
		{ offset: 1, color: "#ec4899" },
	];
	for (const stop of stops) {
		grad.addColorStop(stop.offset, stop.color);
	}
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, width, height);

	if (preset.accentGlow) {
		const radial = ctx.createRadialGradient(
			width * 0.2,
			height * 0.15,
			0,
			width * 0.2,
			height * 0.15,
			Math.max(width, height) * 0.7,
		);
		radial.addColorStop(0, preset.accentGlow);
		radial.addColorStop(1, "rgba(0, 0, 0, 0)");
		ctx.fillStyle = radial;
		ctx.fillRect(0, 0, width, height);
	}
}

function drawCardShadow(
	ctx: CanvasRenderingContext2D,
	layout: CanvasLayout,
	radius: number,
	shadowIntensity: number,
): void {
	if (shadowIntensity <= 0) {
		return;
	}
	const strength = shadowIntensity / 100;
	ctx.save();
	drawRoundedRectPath(
		ctx,
		layout.cardX,
		layout.cardY,
		layout.cardWidth,
		layout.cardHeight,
		radius,
	);
	ctx.shadowColor = `rgba(0, 0, 0, ${(0.42 * strength).toFixed(3)})`;
	ctx.shadowBlur = Math.round(46 * strength * layout.scaleFactor);
	ctx.shadowOffsetX = 0;
	ctx.shadowOffsetY = Math.round(18 * strength * layout.scaleFactor);
	ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
	ctx.fill();
	ctx.restore();
}

function getCardPalette(config: FrameConfig, source: CardSource) {
	const isDark =
		source.kind === "image" ? true : config.cardTheme === "dark";
	if (isDark) {
		return {
			surface: "#111827",
			header: "#1f2937",
			headerBorder: "rgba(255, 255, 255, 0.08)",
			text: "#f3f4f6",
			muted: "#9ca3af",
			accent: "#818cf8",
			quoteMark: "rgba(129, 140, 248, 0.35)",
			border: "rgba(255, 255, 255, 0.14)",
			tokens: {
				plain: "#e5e7eb",
				keyword: "#c084fc",
				string: "#34d399",
				number: "#fbbf24",
				comment: "#6b7280",
				operator: "#38bdf8",
			} satisfies Record<CodeTokenKind, string>,
		};
	}
	return {
		surface: "#ffffff",
		header: "#f3f4f6",
		headerBorder: "rgba(15, 23, 42, 0.08)",
		text: "#111827",
		muted: "#6b7280",
		accent: "#4f46e5",
		quoteMark: "rgba(79, 70, 229, 0.25)",
		border: "rgba(15, 23, 42, 0.14)",
		tokens: {
			plain: "#1f2937",
			keyword: "#7c3aed",
			string: "#059669",
			number: "#d97706",
			comment: "#9ca3af",
			operator: "#0284c7",
		} satisfies Record<CodeTokenKind, string>,
	};
}

function drawChromeHeader(
	ctx: CanvasRenderingContext2D,
	layout: CanvasLayout,
	config: FrameConfig,
	source: CardSource,
	palette: ReturnType<typeof getCardPalette>,
): void {
	if (layout.headerHeight <= 0) {
		return;
	}

	const { cardX, cardY, cardWidth, headerHeight, scaleFactor } = layout;
	ctx.fillStyle = palette.header;
	ctx.fillRect(cardX, cardY, cardWidth, headerHeight);

	ctx.strokeStyle = palette.headerBorder;
	ctx.lineWidth = Math.max(1, scaleFactor);
	ctx.beginPath();
	ctx.moveTo(cardX, cardY + headerHeight);
	ctx.lineTo(cardX + cardWidth, cardY + headerHeight);
	ctx.stroke();

	if (config.chrome === "dots-color" || config.chrome === "dots-mono") {
		const dotColors =
			config.chrome === "dots-color"
				? ["#ef4444", "#f59e0b", "#22c55e"]
				: [palette.muted, palette.muted, palette.muted];
		const dotRadius = Math.max(4, 6 * scaleFactor);
		const startX = cardX + 18 * scaleFactor;
		const centerY = cardY + headerHeight / 2;
		const gap = 20 * scaleFactor;

		dotColors.forEach((color, idx) => {
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.arc(startX + idx * gap, centerY, dotRadius, 0, Math.PI * 2);
			ctx.fill();
		});
	}

	const title = config.windowTitle.trim();
	if (title) {
		ctx.fillStyle = palette.muted;
		ctx.font = `500 ${Math.round(13 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(title, cardX + cardWidth / 2, cardY + headerHeight / 2);
	}

	if (source.kind === "code" && source.language) {
		const label = source.language.toUpperCase();
		ctx.fillStyle = palette.muted;
		ctx.font = `600 ${Math.round(11 * scaleFactor)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
		ctx.textAlign = "right";
		ctx.textBaseline = "middle";
		ctx.fillText(
			label,
			cardX + cardWidth - 16 * scaleFactor,
			cardY + headerHeight / 2,
		);
	}
}

function drawCodeContent(
	ctx: CanvasRenderingContext2D,
	layout: CanvasLayout,
	config: FrameConfig,
	source: Extract<CardSource, { kind: "code" }>,
	lines: string[],
	palette: ReturnType<typeof getCardPalette>,
): void {
	const scale = layout.scaleFactor;
	const fontSize = Math.round(config.fontSize * scale);
	const lineHeight = Math.round(config.fontSize * 1.55 * scale);
	const padX = Math.round(24 * scale);
	const padY = Math.round(20 * scale);
	const gutterDigits = String(Math.max(1, lines.length)).length;
	const charWidth = fontSize * 0.61;
	const gutterWidth = config.showLineNumbers
		? gutterDigits * charWidth + 22 * scale
		: 0;

	ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
	ctx.textBaseline = "top";

	lines.forEach((line, idx) => {
		const y = layout.contentY + padY + idx * lineHeight;
		if (config.showLineNumbers) {
			ctx.fillStyle = palette.muted;
			ctx.textAlign = "right";
			ctx.fillText(
				String(idx + 1),
				layout.contentX + padX + gutterDigits * charWidth,
				y,
			);
		}

		ctx.textAlign = "left";
		let cursorX = layout.contentX + padX + gutterWidth;
		const tokens = tokenizeCodeLine(line, source.language);
		for (const token of tokens) {
			ctx.fillStyle = palette.tokens[token.kind];
			ctx.fillText(token.text, cursorX, y);
			cursorX += ctx.measureText(token.text).width;
		}
	});
}

function drawQuoteContent(
	ctx: CanvasRenderingContext2D,
	layout: CanvasLayout,
	config: FrameConfig,
	lines: string[],
	palette: ReturnType<typeof getCardPalette>,
): void {
	const scale = layout.scaleFactor;
	const quoteFontSize = Math.round(config.fontSize * 1.35 * scale);
	const lineHeight = Math.round(quoteFontSize * 1.5);
	const padX = Math.round(48 * scale);
	const padY = Math.round(44 * scale);

	ctx.fillStyle = palette.quoteMark;
	ctx.font = `700 ${Math.round(52 * scale)}px Georgia, serif`;
	ctx.textAlign = "left";
	ctx.textBaseline = "top";
	ctx.fillText("“", layout.contentX + Math.round(24 * scale), layout.contentY + Math.round(14 * scale));

	ctx.fillStyle = palette.text;
	ctx.font = `500 ${quoteFontSize}px Georgia, "Times New Roman", serif`;
	lines.forEach((line, idx) => {
		ctx.fillText(
			line,
			layout.contentX + padX,
			layout.contentY + padY + idx * lineHeight,
		);
	});

	const attribution = config.attribution.trim();
	if (attribution) {
		const attrY =
			layout.contentY + padY + lines.length * lineHeight + Math.round(14 * scale);
		ctx.strokeStyle = palette.accent;
		ctx.lineWidth = Math.max(2, 2.5 * scale);
		ctx.beginPath();
		ctx.moveTo(layout.contentX + padX, attrY + Math.round(8 * scale));
		ctx.lineTo(
			layout.contentX + padX + Math.round(24 * scale),
			attrY + Math.round(8 * scale),
		);
		ctx.stroke();

		ctx.fillStyle = palette.muted;
		ctx.font = `500 ${Math.round(13 * scale)}px system-ui, -apple-system, sans-serif`;
		ctx.fillText(
			attribution,
			layout.contentX + padX + Math.round(34 * scale),
			attrY,
		);
	}
}

export function renderFramedCard(
	canvas: HTMLCanvasElement,
	source: CardSource,
	config: FrameConfig,
	themeColors: ResolvedThemeColors,
): CanvasLayout {
	let contentWidth: number;
	let contentHeight: number;
	let wrappedLines: string[] = [];

	if (source.kind === "image") {
		contentWidth = source.width;
		contentHeight = source.height;
	} else if (source.kind === "code") {
		wrappedLines = wrapCodeLines(source.code, 76);
		const dims = computeCodeCardDimensions(
			wrappedLines,
			config.fontSize,
			config.showLineNumbers,
		);
		contentWidth = dims.width;
		contentHeight = dims.height;
	} else {
		wrappedLines = wrapQuoteLines(source.text, 54);
		const dims = computeQuoteCardDimensions(
			wrappedLines,
			config.attribution,
			config.fontSize,
		);
		contentWidth = dims.width;
		contentHeight = dims.height;
	}

	const watermarkText = config.showWatermark ? config.watermarkText.trim() : "";
	const watermarkHeight = watermarkText.length > 0 ? 32 : 0;

	const layout = computeCanvasLayout({
		contentWidth,
		contentHeight,
		padding: config.padding,
		aspectRatio: config.aspectRatio,
		chrome: config.chrome,
		windowTitle: config.windowTitle,
		hasLanguageBadge: source.kind === "code" && source.language.length > 0,
		watermarkHeight,
	});

	const exportWidth = Math.round(layout.canvasWidth * config.outputScale);
	const exportHeight = Math.round(layout.canvasHeight * config.outputScale);
	canvas.width = exportWidth;
	canvas.height = exportHeight;

	const ctx = canvas.getContext("2d");
	if (!ctx) {
		return layout;
	}

	ctx.save();
	ctx.clearRect(0, 0, exportWidth, exportHeight);
	ctx.scale(config.outputScale, config.outputScale);

	drawBackdrop(ctx, layout.canvasWidth, layout.canvasHeight, config, themeColors);

	const scaledRadius = config.borderRadius * layout.scaleFactor;
	drawCardShadow(ctx, layout, scaledRadius, config.shadowIntensity);

	const palette = getCardPalette(config, source);

	ctx.save();
	drawRoundedRectPath(
		ctx,
		layout.cardX,
		layout.cardY,
		layout.cardWidth,
		layout.cardHeight,
		scaledRadius,
	);
	ctx.clip();

	ctx.fillStyle = palette.surface;
	ctx.fillRect(layout.cardX, layout.cardY, layout.cardWidth, layout.cardHeight);

	drawChromeHeader(ctx, layout, config, source, palette);

	if (source.kind === "image") {
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(
			source.image,
			layout.contentX,
			layout.contentY,
			layout.contentWidth,
			layout.contentHeight,
		);
	} else if (source.kind === "code") {
		drawCodeContent(ctx, layout, config, source, wrappedLines, palette);
	} else {
		drawQuoteContent(ctx, layout, config, wrappedLines, palette);
	}
	ctx.restore();

	if (config.chrome !== "none") {
		ctx.save();
		drawRoundedRectPath(
			ctx,
			layout.cardX + 0.5,
			layout.cardY + 0.5,
			layout.cardWidth - 1,
			layout.cardHeight - 1,
			scaledRadius,
		);
		ctx.strokeStyle =
			config.chrome === "border"
				? "rgba(255, 255, 255, 0.28)"
				: palette.border;
		ctx.lineWidth = Math.max(1, layout.scaleFactor);
		ctx.stroke();
		ctx.restore();
	}

	if (watermarkText) {
		const isLightBackdrop =
			config.backdropId === "warm-sand" ||
			config.backdropId === "transparent" ||
			(config.backdropId === "theme-solid" && !themeColors.isDark);
		ctx.fillStyle = isLightBackdrop
			? "rgba(15, 23, 42, 0.65)"
			: "rgba(255, 255, 255, 0.78)";
		ctx.font = `500 ${Math.round(13 * layout.scaleFactor)}px system-ui, -apple-system, sans-serif`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(
			watermarkText,
			layout.canvasWidth / 2,
			layout.canvasHeight - Math.round(18 * layout.scaleFactor),
		);
	}

	ctx.restore();
	return layout;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) {
				resolve(blob);
			} else {
				reject(new Error("Failed to encode image as PNG."));
			}
		}, "image/png");
	});
}
