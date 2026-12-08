import {
	Modal,
	Notice,
	Setting,
	type App,
	type Editor,
	type TFile,
} from "obsidian";
import { renderFramedCard } from "../canvas/renderer";
import { formatVaultImageLink } from "../core/parser";
import {
	BUILTIN_BACKDROPS,
	clampConfig,
	createPresetId,
} from "../presets";
import type {
	AspectRatioPreset,
	CardSource,
	CardTheme,
	EmbedTarget,
	FrameChrome,
	FrameConfig,
	ShotFrameSettings,
} from "../types";
import {
	copyCanvasToClipboard,
	loadImageFromBlob,
	readObsidianThemeColors,
	saveCanvasToVault,
} from "../vault/io";

export interface EditorInsertContext {
	editor: Editor;
	lineNumber: number;
	embed?: EmbedTarget;
	sourceFile?: TFile;
}

export interface StudioModalOptions {
	app: App;
	settings: ShotFrameSettings;
	source: CardSource | null;
	editorContext?: EditorInsertContext;
	onSavePreset: (name: string, config: FrameConfig) => Promise<void>;
}

export class ShotFrameModal extends Modal {
	private readonly settings: ShotFrameSettings;
	private source: CardSource | null;
	private readonly editorContext?: EditorInsertContext;
	private readonly onSavePreset: (
		name: string,
		config: FrameConfig,
	) => Promise<void>;

	private config: FrameConfig;
	private canvasEl: HTMLCanvasElement | null = null;
	private dimensionsEl: HTMLElement | null = null;
	private swatchButtons: Map<string, HTMLButtonElement> = new Map();
	private customRowEl: HTMLElement | null = null;
	private pasteHandler: ((evt: ClipboardEvent) => void) | null = null;

	constructor(options: StudioModalOptions) {
		super(options.app);
		this.settings = options.settings;
		this.source = options.source;
		this.editorContext = options.editorContext;
		this.onSavePreset = options.onSavePreset;
		this.config = clampConfig({
			...options.settings.defaultConfig,
			attribution:
				options.source?.kind === "quote" &&
				!options.settings.defaultConfig.attribution
					? options.source.suggestedName
					: options.settings.defaultConfig.attribution,
		});
	}

	onOpen(): void {
		const { contentEl, modalEl } = this;
		modalEl.addClass("sf-studio-modal");
		contentEl.empty();

		const headerEl = contentEl.createDiv({ cls: "sf-modal-header" });
		headerEl.createEl("h2", { text: "Shot frame studio", cls: "sf-modal-title" });
		this.dimensionsEl = headerEl.createSpan({ cls: "sf-dimensions-badge" });

		if (!this.source) {
			this.renderPasteFallback(contentEl);
			return;
		}

		this.renderStudioWorkspace(contentEl);
	}

	onClose(): void {
		if (this.pasteHandler) {
			activeDocument.removeEventListener("paste", this.pasteHandler);
			this.pasteHandler = null;
		}
		this.swatchButtons.clear();
		this.canvasEl = null;
		this.dimensionsEl = null;
		this.customRowEl = null;
		this.contentEl.empty();
	}

	private renderPasteFallback(containerEl: HTMLElement): void {
		const dropZone = containerEl.createDiv({ cls: "sf-paste-zone" });
		dropZone.createEl("p", {
			text: "No image was found on the clipboard.",
			cls: "sf-paste-title",
		});
		dropZone.createEl("p", {
			text: "Press paste now, or choose an image file from your device.",
			cls: "sf-paste-subtitle",
		});

		const fileInput = dropZone.createEl("input", {
			type: "file",
			attr: { accept: "image/*" },
			cls: "sf-hidden-input",
		});

		const chooseBtn = dropZone.createEl("button", {
			text: "Choose image file",
			cls: "mod-cta",
		});
		chooseBtn.addEventListener("click", () => {
			fileInput.click();
		});

		fileInput.addEventListener("change", () => {
			const file = fileInput.files?.[0];
			if (!file) {
				return;
			}
			void this.loadSourceFromBlob(file, file.name.replace(/\.[^.]+$/, ""));
		});

		this.pasteHandler = (evt: ClipboardEvent) => {
			const items = evt.clipboardData?.items;
			if (!items) {
				return;
			}
			for (let i = 0; i < items.length; i += 1) {
				const item = items[i];
				if (item.type.startsWith("image/")) {
					const blob = item.getAsFile();
					if (blob) {
						evt.preventDefault();
						void this.loadSourceFromBlob(blob, "clipboard-shot");
						return;
					}
				}
			}
		};
		activeDocument.addEventListener("paste", this.pasteHandler);
	}

	private async loadSourceFromBlob(
		blob: Blob,
		suggestedName: string,
	): Promise<void> {
		try {
			const img = await loadImageFromBlob(blob);
			this.source = {
				kind: "image",
				image: img,
				width: img.naturalWidth || img.width,
				height: img.naturalHeight || img.height,
				suggestedName,
			};
			if (this.pasteHandler) {
				activeDocument.removeEventListener("paste", this.pasteHandler);
				this.pasteHandler = null;
			}
			this.contentEl.empty();
			const headerEl = this.contentEl.createDiv({ cls: "sf-modal-header" });
			headerEl.createEl("h2", {
				text: "Shot frame studio",
				cls: "sf-modal-title",
			});
			this.dimensionsEl = headerEl.createSpan({ cls: "sf-dimensions-badge" });
			this.renderStudioWorkspace(this.contentEl);
		} catch {
			new Notice("Could not decode the selected image.");
		}
	}

	private renderStudioWorkspace(containerEl: HTMLElement): void {
		const workspaceEl = containerEl.createDiv({ cls: "sf-workspace" });
		const previewCol = workspaceEl.createDiv({ cls: "sf-preview-col" });
		const controlsCol = workspaceEl.createDiv({ cls: "sf-controls-col" });

		const stageEl = previewCol.createDiv({ cls: "sf-preview-stage" });
		this.canvasEl = stageEl.createEl("canvas", { cls: "sf-preview-canvas" });

		const actionBar = previewCol.createDiv({ cls: "sf-action-bar" });
		const copyBtn = actionBar.createEl("button", {
			text: "Copy PNG",
			cls: "mod-cta",
		});
		copyBtn.addEventListener("click", () => {
			void this.handleCopyPng();
		});

		const saveBtn = actionBar.createEl("button", {
			text: "Save to vault",
		});
		saveBtn.addEventListener("click", () => {
			void this.handleSaveToVault();
		});

		const resetBtn = actionBar.createEl("button", {
			text: "Reset",
		});
		resetBtn.addEventListener("click", () => {
			this.config = clampConfig(this.settings.defaultConfig);
			this.contentEl.empty();
			this.onOpen();
		});

		this.buildControls(controlsCol);
		this.redrawPreview();
	}

	private buildControls(containerEl: HTMLElement): void {
		if (this.settings.savedPresets.length > 0) {
			new Setting(containerEl)
				.setName("Apply saved preset")
				.addDropdown((dropdown) => {
					dropdown.addOption("", "Select preset...");
					for (const preset of this.settings.savedPresets) {
						dropdown.addOption(preset.id, preset.name);
					}
					dropdown.onChange((presetId) => {
						const found = this.settings.savedPresets.find(
							(item) => item.id === presetId,
						);
						if (found) {
							this.config = clampConfig(found.config);
							this.contentEl.empty();
							this.onOpen();
						}
					});
				});
		}

		const backdropLabel = containerEl.createDiv({ cls: "sf-section-label" });
		backdropLabel.setText("Backdrop");

		const swatchGrid = containerEl.createDiv({ cls: "sf-swatch-grid" });
		for (const preset of BUILTIN_BACKDROPS) {
			const btn = swatchGrid.createEl("button", {
				cls: "sf-swatch",
				attr: {
					type: "button",
					title: preset.name,
					"aria-label": preset.name,
				},
			});
			if (preset.kind === "gradient" && preset.stops) {
				const stopsCss = preset.stops
					.map((s) => `${s.color} ${Math.round(s.offset * 100)}%`)
					.join(", ");
				btn.setCssProps({
					background: `linear-gradient(${preset.angleDeg ?? 135}deg, ${stopsCss})`,
				});
			} else if (preset.kind === "solid") {
				btn.addClass("sf-swatch-solid");
			} else {
				btn.addClass("sf-swatch-transparent");
			}
			btn.addEventListener("click", () => {
				this.config.backdropId = preset.id;
				this.updateSwatchSelection();
				this.redrawPreview();
			});
			this.swatchButtons.set(preset.id, btn);
		}

		const customBtn = swatchGrid.createEl("button", {
			cls: "sf-swatch sf-swatch-custom",
			text: "+",
			attr: {
				type: "button",
				title: "Custom gradient",
				"aria-label": "Custom gradient",
			},
		});
		customBtn.addEventListener("click", () => {
			this.config.backdropId = "custom";
			this.updateSwatchSelection();
			this.redrawPreview();
		});
		this.swatchButtons.set("custom", customBtn);

		this.customRowEl = containerEl.createDiv({ cls: "sf-custom-gradient-row" });
		const startInput = this.customRowEl.createEl("input", {
			type: "color",
			value: this.config.customStart,
			attr: { "aria-label": "Gradient start color" },
		});
		startInput.addEventListener("input", () => {
			this.config.customStart = startInput.value;
			this.config.backdropId = "custom";
			this.updateSwatchSelection();
			this.redrawPreview();
		});

		const endInput = this.customRowEl.createEl("input", {
			type: "color",
			value: this.config.customEnd,
			attr: { "aria-label": "Gradient end color" },
		});
		endInput.addEventListener("input", () => {
			this.config.customEnd = endInput.value;
			this.config.backdropId = "custom";
			this.updateSwatchSelection();
			this.redrawPreview();
		});

		const angleInput = this.customRowEl.createEl("input", {
			type: "range",
			value: String(this.config.customAngle),
			attr: {
				min: "0",
				max: "360",
				step: "5",
				"aria-label": "Gradient angle",
			},
		});
		angleInput.addEventListener("input", () => {
			this.config.customAngle = Number(angleInput.value);
			this.config.backdropId = "custom";
			this.updateSwatchSelection();
			this.redrawPreview();
		});

		this.updateSwatchSelection();

		new Setting(containerEl)
			.setName("Window chrome")
			.addDropdown((dropdown) => {
				dropdown.addOption("dots-color", "Color dots");
				dropdown.addOption("dots-mono", "Monochrome dots");
				dropdown.addOption("border", "Hairline border");
				dropdown.addOption("none", "Frameless");
				dropdown.setValue(this.config.chrome);
				dropdown.onChange((val) => {
					this.config.chrome = val as FrameChrome;
					this.redrawPreview();
				});
			});

		new Setting(containerEl)
			.setName("Title bar text")
			.addText((text) => {
				text.setPlaceholder("Optional filename or label");
				text.setValue(this.config.windowTitle);
				text.onChange((val) => {
					this.config.windowTitle = val;
					this.redrawPreview();
				});
			});

		new Setting(containerEl)
			.setName("Aspect ratio")
			.addDropdown((dropdown) => {
				dropdown.addOption("auto", "Auto");
				dropdown.addOption("16:9", "16:9");
				dropdown.addOption("4:3", "4:3");
				dropdown.addOption("4:5", "4:5");
				dropdown.addOption("1:1", "1:1");
				dropdown.setValue(this.config.aspectRatio);
				dropdown.onChange((val) => {
					this.config.aspectRatio = val as AspectRatioPreset;
					this.redrawPreview();
				});
			});

		new Setting(containerEl)
			.setName("Output scale")
			.addDropdown((dropdown) => {
				dropdown.addOption("1", "1x");
				dropdown.addOption("2", "2x (Retina)");
				dropdown.setValue(String(this.config.outputScale));
				dropdown.onChange((val) => {
					this.config.outputScale = val === "1" ? 1 : 2;
					this.redrawPreview();
				});
			});

		new Setting(containerEl)
			.setName("Padding")
			.addSlider((slider) => {
				slider
					.setLimits(16, 160, 4)
					.setValue(this.config.padding)
					.onChange((val) => {
						this.config.padding = val;
						this.redrawPreview();
					});
			});

		new Setting(containerEl)
			.setName("Border radius")
			.addSlider((slider) => {
				slider
					.setLimits(0, 40, 2)
					.setValue(this.config.borderRadius)
					.onChange((val) => {
						this.config.borderRadius = val;
						this.redrawPreview();
					});
			});

		new Setting(containerEl)
			.setName("Shadow intensity")
			.addSlider((slider) => {
				slider
					.setLimits(0, 100, 5)
					.setValue(this.config.shadowIntensity)
					.onChange((val) => {
						this.config.shadowIntensity = val;
						this.redrawPreview();
					});
			});

		if (this.source?.kind === "code" || this.source?.kind === "quote") {
			new Setting(containerEl)
				.setName("Card theme")
				.addDropdown((dropdown) => {
					dropdown.addOption("dark", "Dark");
					dropdown.addOption("light", "Light");
					dropdown.setValue(this.config.cardTheme);
					dropdown.onChange((val) => {
						this.config.cardTheme = val as CardTheme;
						this.redrawPreview();
					});
				});

			new Setting(containerEl)
				.setName("Font size")
				.addSlider((slider) => {
					slider
						.setLimits(12, 24, 1)
						.setValue(this.config.fontSize)
						.onChange((val) => {
							this.config.fontSize = val;
							this.redrawPreview();
						});
				});
		}

		if (this.source?.kind === "code") {
			new Setting(containerEl)
				.setName("Line numbers")
				.addToggle((toggle) => {
					toggle.setValue(this.config.showLineNumbers);
					toggle.onChange((val) => {
						this.config.showLineNumbers = val;
						this.redrawPreview();
					});
				});
		}

		if (this.source?.kind === "quote") {
			new Setting(containerEl)
				.setName("Attribution")
				.addText((text) => {
					text.setPlaceholder("Note title or author");
					text.setValue(this.config.attribution);
					text.onChange((val) => {
						this.config.attribution = val;
						this.redrawPreview();
					});
				});
		}

		new Setting(containerEl)
			.setName("Show watermark")
			.addToggle((toggle) => {
				toggle.setValue(this.config.showWatermark);
				toggle.onChange((val) => {
					this.config.showWatermark = val;
					this.redrawPreview();
				});
			});

		new Setting(containerEl)
			.setName("Watermark text")
			.addText((text) => {
				text.setPlaceholder("Optional footer caption");
				text.setValue(this.config.watermarkText);
				text.onChange((val) => {
					this.config.watermarkText = val;
					this.redrawPreview();
				});
			});

		let presetName = "";
		new Setting(containerEl)
			.setName("Save current style as preset")
			.addText((text) => {
				text.setPlaceholder("Preset name");
				text.onChange((val) => {
					presetName = val;
				});
			})
			.addButton((button) => {
				button.setButtonText("Save");
				button.onClick(async () => {
					const trimmed = presetName.trim();
					if (!trimmed) {
						new Notice("Enter a preset name first.");
						return;
					}
					await this.onSavePreset(trimmed, clampConfig(this.config));
					new Notice(`Saved preset "${trimmed}".`);
					this.contentEl.empty();
					this.onOpen();
				});
			});
	}

	private updateSwatchSelection(): void {
		for (const [id, btn] of this.swatchButtons.entries()) {
			btn.toggleClass("is-selected", id === this.config.backdropId);
		}
		if (this.customRowEl) {
			this.customRowEl.toggleClass(
				"is-active",
				this.config.backdropId === "custom",
			);
		}
	}

	private redrawPreview(): void {
		if (!this.canvasEl || !this.source) {
			return;
		}
		const themeColors = readObsidianThemeColors();
		const layout = renderFramedCard(
			this.canvasEl,
			this.source,
			this.config,
			themeColors,
		);
		if (this.dimensionsEl) {
			const exportW = Math.round(layout.canvasWidth * this.config.outputScale);
			const exportH = Math.round(layout.canvasHeight * this.config.outputScale);
			this.dimensionsEl.setText(
				`${exportW} × ${exportH} px @${this.config.outputScale}x`,
			);
		}
	}

	private async handleCopyPng(): Promise<void> {
		if (!this.canvasEl) {
			return;
		}
		const result = await copyCanvasToClipboard(this.canvasEl);
		new Notice(result.message);
	}

	private async handleSaveToVault(): Promise<void> {
		if (!this.canvasEl || !this.source) {
			return;
		}
		try {
			const outputFolder =
				this.settings.outputFolder ||
				this.editorContext?.sourceFile?.parent?.path ||
				"";
			const savedFile = await saveCanvasToVault(this.app, this.canvasEl, {
				outputFolder,
				baseName: this.source.suggestedName,
				suffix: this.settings.filenameSuffix,
			});

			const linkText = formatVaultImageLink(
				savedFile.path,
				this.settings.useMarkdownLinks,
			);

			if (
				this.editorContext &&
				this.settings.saveBehavior !== "save-only"
			) {
				const { editor, lineNumber, embed } = this.editorContext;
				if (this.settings.saveBehavior === "replace-embed" && embed) {
					editor.replaceRange(
						linkText,
						{ line: lineNumber, ch: embed.startCh },
						{ line: lineNumber, ch: embed.endCh },
					);
				} else {
					const lineEnd = editor.getLine(lineNumber).length;
					editor.replaceRange(`\n${linkText}`, {
						line: lineNumber,
						ch: lineEnd,
					});
				}
			}

			new Notice(`Saved ${savedFile.path}`);
		} catch {
			new Notice("Could not save framed image to vault.");
		}
	}

	public createPresetIdForTest(name: string): string {
		const existing = new Set(this.settings.savedPresets.map((p) => p.id));
		return createPresetId(name, existing);
	}
}
