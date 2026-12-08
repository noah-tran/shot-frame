import { normalizePath, type App, type TFile } from "obsidian";
import { canvasToPngBlob } from "../canvas/renderer";
import { resolveUniqueOutputPathWithCheck } from "../core/parser";
import type { ResolvedThemeColors } from "../types";

export const IMAGE_EXTENSIONS = new Set([
	"png",
	"jpg",
	"jpeg",
	"webp",
	"gif",
	"bmp",
	"svg",
]);

export function isImageFile(file: TFile): boolean {
	return IMAGE_EXTENSIONS.has(file.extension.toLowerCase());
}

export function readObsidianThemeColors(): ResolvedThemeColors {
	const styles = getComputedStyle(activeDocument.body);
	const themeBackground =
		styles.getPropertyValue("--background-primary").trim() || "#1e293b";
	const themeSurface =
		styles.getPropertyValue("--background-secondary").trim() || "#111827";
	const themeText =
		styles.getPropertyValue("--text-normal").trim() || "#f3f4f6";
	const themeMuted =
		styles.getPropertyValue("--text-muted").trim() || "#9ca3af";
	const themeAccent =
		styles.getPropertyValue("--interactive-accent").trim() || "#6366f1";
	const isDark = activeDocument.body.classList.contains("theme-dark");

	return {
		themeBackground,
		themeSurface,
		themeText,
		themeMuted,
		themeAccent,
		isDark,
	};
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(blob);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("Could not decode image."));
		};
		img.src = url;
	});
}

export async function loadImageFromTFile(
	app: App,
	file: TFile,
): Promise<HTMLImageElement> {
	const buffer = await app.vault.readBinary(file);
	const mime =
		file.extension.toLowerCase() === "svg"
			? "image/svg+xml"
			: `image/${file.extension.toLowerCase() === "jpg" ? "jpeg" : file.extension.toLowerCase()}`;
	const blob = new Blob([buffer], { type: mime });
	return loadImageFromBlob(blob);
}

export async function loadImageFromClipboard(): Promise<HTMLImageElement | null> {
	if (
		typeof navigator === "undefined" ||
		!navigator.clipboard ||
		typeof navigator.clipboard.read !== "function"
	) {
		return null;
	}
	try {
		const items = await navigator.clipboard.read();
		for (const item of items) {
			const imageType = item.types.find((type) => type.startsWith("image/"));
			if (imageType) {
				const blob = await item.getType(imageType);
				return await loadImageFromBlob(blob);
			}
		}
		return null;
	} catch {
		return null;
	}
}

export async function copyCanvasToClipboard(
	canvas: HTMLCanvasElement,
): Promise<{ ok: boolean; message: string }> {
	if (
		typeof navigator === "undefined" ||
		!navigator.clipboard ||
		typeof navigator.clipboard.write !== "function" ||
		typeof ClipboardItem === "undefined"
	) {
		return {
			ok: false,
			message:
				"Clipboard image copy is not supported on this device. Use Save to vault instead.",
		};
	}

	try {
		const blob = await canvasToPngBlob(canvas);
		await navigator.clipboard.write([
			new ClipboardItem({ "image/png": blob }),
		]);
		return { ok: true, message: "Copied PNG to clipboard." };
	} catch {
		return {
			ok: false,
			message:
				"Could not copy PNG to clipboard. Use Save to vault instead.",
		};
	}
}

export async function ensureFolderExists(
	app: App,
	folderPath: string,
): Promise<void> {
	const normalized = normalizePath(folderPath.trim());
	if (!normalized || normalized === ".") {
		return;
	}
	const parts = normalized.split("/").filter(Boolean);
	let current = "";
	for (const part of parts) {
		current = current ? `${current}/${part}` : part;
		const existing = app.vault.getAbstractFileByPath(current);
		if (!existing) {
			await app.vault.createFolder(current);
		}
	}
}

export interface SaveCanvasOptions {
	outputFolder: string;
	baseName: string;
	suffix: string;
}

export async function saveCanvasToVault(
	app: App,
	canvas: HTMLCanvasElement,
	options: SaveCanvasOptions,
): Promise<TFile> {
	const folder = options.outputFolder.trim()
		? normalizePath(options.outputFolder.trim())
		: "";
	if (folder) {
		await ensureFolderExists(app, folder);
	}

	const targetPath = normalizePath(
		resolveUniqueOutputPathWithCheck(
			folder,
			options.baseName,
			options.suffix,
			(candidate) =>
				app.vault.getAbstractFileByPath(normalizePath(candidate)) !== null,
		),
	);

	const blob = await canvasToPngBlob(canvas);
	const buffer = await blob.arrayBuffer();
	return app.vault.createBinary(targetPath, buffer);
}
