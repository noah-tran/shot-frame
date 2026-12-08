import {
	Notice,
	Plugin,
	TFile,
	type Editor,
	type MarkdownFileInfo,
	type MarkdownView,
} from "obsidian";
import {
	extractImageEmbedAtCursor,
	parseSelectionSource,
} from "./core/parser";
import {
	clampConfig,
	createPresetId,
	mergeSettings,
} from "./presets";
import type {
	CardSource,
	EmbedTarget,
	FrameConfig,
	ShotFrameSettings,
} from "./types";
import { ShotFrameSettingTab } from "./ui/settings-tab";
import {
	ShotFrameModal,
	type EditorInsertContext,
} from "./ui/studio-modal";
import {
	isImageFile,
	loadImageFromClipboard,
	loadImageFromTFile,
} from "./vault/io";

export default class ShotFramePlugin extends Plugin {
	settings: ShotFrameSettings = mergeSettings({});

	async onload(): Promise<void> {
		await this.loadSettings();

		this.addCommand({
			id: "beautify-image-at-cursor",
			name: "Beautify image at cursor",
			editorCallback: (
				editor: Editor,
				ctx: MarkdownView | MarkdownFileInfo,
			) => {
				void this.openFromCursorEmbed(editor, ctx.file ?? null);
			},
		});

		this.addCommand({
			id: "create-card-from-selection",
			name: "Create styled card from selection",
			editorCallback: (
				editor: Editor,
				ctx: MarkdownView | MarkdownFileInfo,
			) => {
				this.openFromSelection(editor, ctx.file ?? null);
			},
		});

		this.addCommand({
			id: "beautify-clipboard-image",
			name: "Beautify image from clipboard",
			callback: () => {
				void this.openFromClipboard();
			},
		});

		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file) => {
				if (file instanceof TFile && isImageFile(file)) {
					menu.addItem((item) => {
						item
							.setTitle("Beautify image")
							.setIcon("frame")
							.onClick(() => {
								void this.openFromImageFile(file);
							});
					});
				}
			}),
		);

		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu, editor, view) => {
				const cursor = editor.getCursor();
				const lineText = editor.getLine(cursor.line);
				const embed = extractImageEmbedAtCursor(lineText, cursor.ch);
				if (embed) {
					menu.addItem((item) => {
						item
							.setTitle("Beautify image")
							.setIcon("frame")
							.onClick(() => {
								void this.openFromEmbed(
									embed,
									editor,
									cursor.line,
									view.file ?? null,
								);
							});
					});
				}

				if (editor.getSelection().trim().length > 0) {
					menu.addItem((item) => {
						item
							.setTitle("Create styled card from selection")
							.setIcon("sparkles")
							.onClick(() => {
								this.openFromSelection(editor, view.file ?? null);
							});
					});
				}
			}),
		);

		this.addSettingTab(new ShotFrameSettingTab(this.app, this));
	}

	async loadSettings(): Promise<void> {
		const raw: unknown = await this.loadData();
		this.settings = mergeSettings(raw);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private async openFromImageFile(
		file: TFile,
		editorContext?: EditorInsertContext,
	): Promise<void> {
		try {
			const img = await loadImageFromTFile(this.app, file);
			const source: CardSource = {
				kind: "image",
				image: img,
				width: img.naturalWidth || img.width,
				height: img.naturalHeight || img.height,
				suggestedName: file.basename,
			};
			this.openStudioModal(source, {
				...editorContext,
				sourceFile: file,
			} as EditorInsertContext | undefined);
		} catch {
			new Notice("Could not load image from vault.");
		}
	}

	private async openFromCursorEmbed(
		editor: Editor,
		activeFile: TFile | null,
	): Promise<void> {
		const cursor = editor.getCursor();
		const lineText = editor.getLine(cursor.line);
		const embed = extractImageEmbedAtCursor(lineText, cursor.ch);
		if (!embed) {
			new Notice("Place the cursor on an image embed first.");
			return;
		}
		await this.openFromEmbed(embed, editor, cursor.line, activeFile);
	}

	private async openFromEmbed(
		embed: EmbedTarget,
		editor: Editor,
		lineNumber: number,
		activeFile: TFile | null,
	): Promise<void> {
		const sourcePath = activeFile?.path ?? "";
		const targetFile = this.app.metadataCache.getFirstLinkpathDest(
			embed.linkTarget,
			sourcePath,
		);
		if (!(targetFile instanceof TFile) || !isImageFile(targetFile)) {
			new Notice("Could not resolve image file in vault.");
			return;
		}

		try {
			const img = await loadImageFromTFile(this.app, targetFile);
			const source: CardSource = {
				kind: "image",
				image: img,
				width: img.naturalWidth || img.width,
				height: img.naturalHeight || img.height,
				suggestedName: targetFile.basename,
			};
			this.openStudioModal(source, {
				editor,
				lineNumber,
				embed,
				sourceFile: targetFile,
			});
		} catch {
			new Notice("Could not load image from vault.");
		}
	}

	private openFromSelection(editor: Editor, activeFile: TFile | null): void {
		const selection = editor.getSelection();
		if (!selection.trim()) {
			new Notice("Select a code block or quote text first.");
			return;
		}

		const parsed = parseSelectionSource(
			selection,
			activeFile?.basename ?? "",
		);
		const source: CardSource =
			parsed.kind === "code"
				? {
						kind: "code",
						code: parsed.code,
						language: parsed.language,
						suggestedName: `${activeFile?.basename ?? "snippet"}-code`,
				  }
				: {
						kind: "quote",
						text: parsed.text,
						suggestedName: `${activeFile?.basename ?? "quote"}-card`,
				  };

		const endPos = editor.getCursor("to");
		this.openStudioModal(source, {
			editor,
			lineNumber: endPos.line,
			sourceFile: activeFile ?? undefined,
		});
	}

	private async openFromClipboard(): Promise<void> {
		const img = await loadImageFromClipboard();
		const source: CardSource | null = img
			? {
					kind: "image",
					image: img,
					width: img.naturalWidth || img.width,
					height: img.naturalHeight || img.height,
					suggestedName: "clipboard-shot",
			  }
			: null;
		this.openStudioModal(source);
	}

	private openStudioModal(
		source: CardSource | null,
		editorContext?: EditorInsertContext,
	): void {
		const modal = new ShotFrameModal({
			app: this.app,
			settings: this.settings,
			source,
			editorContext,
			onSavePreset: async (name: string, config: FrameConfig) => {
				const existingIds = new Set(
					this.settings.savedPresets.map((item) => item.id),
				);
				this.settings.savedPresets.push({
					id: createPresetId(name, existingIds),
					name,
					config: clampConfig(config),
				});
				await this.saveSettings();
			},
		});
		modal.open();
	}
}
