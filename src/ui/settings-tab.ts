import {
	PluginSettingTab,
	Setting,
	requireApiVersion,
	type App,
	type SettingDefinitionItem,
} from "obsidian";
import type ShotFramePlugin from "../main";
import {
	BUILTIN_BACKDROPS,
	DEFAULT_FRAME_CONFIG,
	DEFAULT_SETTINGS,
	clampNumber,
} from "../presets";
import type {
	AspectRatioPreset,
	FrameChrome,
	SaveBehavior,
} from "../types";

export class ShotFrameSettingTab extends PluginSettingTab {
	private readonly plugin: ShotFramePlugin;

	constructor(app: App, plugin: ShotFramePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const backdropOptions: Record<string, string> = {};
		for (const backdrop of BUILTIN_BACKDROPS) {
			backdropOptions[backdrop.id] = backdrop.name;
		}
		backdropOptions.custom = "Custom gradient";

		return [
			{
				type: "group",
				heading: "Output",
				items: [
					{
						name: "Output folder",
						desc: "Vault folder for saved framed images. Leave empty to save beside the source file.",
						control: {
							type: "folder",
							key: "outputFolder",
							defaultValue: DEFAULT_SETTINGS.outputFolder,
							placeholder: "_framed",
						},
					},
					{
						name: "Filename suffix",
						desc: "Appended before .png when saving framed images.",
						control: {
							type: "text",
							key: "filenameSuffix",
							defaultValue: DEFAULT_SETTINGS.filenameSuffix,
							placeholder: "-framed",
						},
					},
					{
						name: "After saving from an editor",
						desc: "Choose how the saved image link is handled in the active note.",
						control: {
							type: "dropdown",
							key: "saveBehavior",
							defaultValue: DEFAULT_SETTINGS.saveBehavior,
							options: {
								"save-only": "Save file only",
								"insert-after": "Insert link below current line",
								"replace-embed": "Replace original image embed",
							},
						},
					},
					{
						name: "Use standard markdown links",
						desc: "Insert ![](path.png) instead of ![[path.png]] when adding links.",
						control: {
							type: "toggle",
							key: "useMarkdownLinks",
							defaultValue: DEFAULT_SETTINGS.useMarkdownLinks,
						},
					},
				],
			},
			{
				type: "group",
				heading: "Default frame",
				items: [
					{
						name: "Default backdrop",
						control: {
							type: "dropdown",
							key: "backdropId",
							defaultValue: DEFAULT_FRAME_CONFIG.backdropId,
							options: backdropOptions,
						},
					},
					{
						name: "Default window chrome",
						control: {
							type: "dropdown",
							key: "chrome",
							defaultValue: DEFAULT_FRAME_CONFIG.chrome,
							options: {
								"dots-color": "Color dots",
								"dots-mono": "Monochrome dots",
								border: "Hairline border",
								none: "Frameless",
							},
						},
					},
					{
						name: "Default padding",
						control: {
							type: "slider",
							key: "padding",
							defaultValue: DEFAULT_FRAME_CONFIG.padding,
							min: 16,
							max: 160,
							step: 4,
						},
					},
					{
						name: "Default border radius",
						control: {
							type: "slider",
							key: "borderRadius",
							defaultValue: DEFAULT_FRAME_CONFIG.borderRadius,
							min: 0,
							max: 40,
							step: 2,
						},
					},
					{
						name: "Default shadow intensity",
						control: {
							type: "slider",
							key: "shadowIntensity",
							defaultValue: DEFAULT_FRAME_CONFIG.shadowIntensity,
							min: 0,
							max: 100,
							step: 5,
						},
					},
					{
						name: "Default aspect ratio",
						control: {
							type: "dropdown",
							key: "aspectRatio",
							defaultValue: DEFAULT_FRAME_CONFIG.aspectRatio,
							options: {
								auto: "Auto",
								"16:9": "16:9",
								"4:3": "4:3",
								"4:5": "4:5",
								"1:1": "1:1",
							},
						},
					},
					{
						name: "Default output scale",
						control: {
							type: "dropdown",
							key: "outputScale",
							defaultValue: String(DEFAULT_FRAME_CONFIG.outputScale),
							options: {
								"1": "1x",
								"2": "2x (Retina)",
							},
						},
					},
				],
			},
			{
				type: "group",
				heading: "Watermark",
				items: [
					{
						name: "Show watermark by default",
						control: {
							type: "toggle",
							key: "showWatermark",
							defaultValue: DEFAULT_FRAME_CONFIG.showWatermark,
						},
					},
					{
						name: "Default watermark text",
						control: {
							type: "text",
							key: "watermarkText",
							defaultValue: DEFAULT_FRAME_CONFIG.watermarkText,
							placeholder: "Optional footer caption",
						},
					},
				],
			},
			{
				type: "list",
				heading: "Saved presets",
				emptyState: "No saved presets yet. Create one inside the studio modal.",
				items: this.plugin.settings.savedPresets.map((preset) => ({
					name: preset.name,
					desc: `${preset.config.backdropId} · ${preset.config.aspectRatio} · ${preset.config.outputScale}x`,
				})),
				onDelete: (index: number) => {
					const preset = this.plugin.settings.savedPresets[index];
					if (!preset) {
						return;
					}
					this.plugin.settings.savedPresets =
						this.plugin.settings.savedPresets.filter(
							(item) => item.id !== preset.id,
						);
					void this.plugin.saveSettings().then(() => {
						if (requireApiVersion("1.13.0")) {
							this.update();
						}
					});
				},
			},
		];
	}

	getControlValue(key: string): unknown {
		switch (key) {
			case "outputFolder":
				return this.plugin.settings.outputFolder;
			case "filenameSuffix":
				return this.plugin.settings.filenameSuffix;
			case "saveBehavior":
				return this.plugin.settings.saveBehavior;
			case "useMarkdownLinks":
				return this.plugin.settings.useMarkdownLinks;
			case "backdropId":
				return this.plugin.settings.defaultConfig.backdropId;
			case "chrome":
				return this.plugin.settings.defaultConfig.chrome;
			case "padding":
				return this.plugin.settings.defaultConfig.padding;
			case "borderRadius":
				return this.plugin.settings.defaultConfig.borderRadius;
			case "shadowIntensity":
				return this.plugin.settings.defaultConfig.shadowIntensity;
			case "aspectRatio":
				return this.plugin.settings.defaultConfig.aspectRatio;
			case "outputScale":
				return String(this.plugin.settings.defaultConfig.outputScale);
			case "showWatermark":
				return this.plugin.settings.defaultConfig.showWatermark;
			case "watermarkText":
				return this.plugin.settings.defaultConfig.watermarkText;
			default:
				return undefined;
		}
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		switch (key) {
			case "outputFolder": {
				const raw = typeof value === "string" ? value : "";
				this.plugin.settings.outputFolder = raw
					.trim()
					.replace(/^\/+|\/+$/g, "");
				break;
			}
			case "filenameSuffix": {
				const raw = typeof value === "string" ? value.trim() : "";
				this.plugin.settings.filenameSuffix = raw || "-framed";
				break;
			}
			case "saveBehavior": {
				this.plugin.settings.saveBehavior = value as SaveBehavior;
				break;
			}
			case "useMarkdownLinks": {
				this.plugin.settings.useMarkdownLinks = Boolean(value);
				break;
			}
			case "backdropId": {
				if (typeof value === "string" && value.trim()) {
					this.plugin.settings.defaultConfig.backdropId = value;
				}
				break;
			}
			case "chrome": {
				this.plugin.settings.defaultConfig.chrome = value as FrameChrome;
				break;
			}
			case "padding": {
				this.plugin.settings.defaultConfig.padding = clampNumber(
					value,
					16,
					160,
					DEFAULT_FRAME_CONFIG.padding,
				);
				break;
			}
			case "borderRadius": {
				this.plugin.settings.defaultConfig.borderRadius = clampNumber(
					value,
					0,
					40,
					DEFAULT_FRAME_CONFIG.borderRadius,
				);
				break;
			}
			case "shadowIntensity": {
				this.plugin.settings.defaultConfig.shadowIntensity = clampNumber(
					value,
					0,
					100,
					DEFAULT_FRAME_CONFIG.shadowIntensity,
				);
				break;
			}
			case "aspectRatio": {
				this.plugin.settings.defaultConfig.aspectRatio =
					value as AspectRatioPreset;
				break;
			}
			case "outputScale": {
				this.plugin.settings.defaultConfig.outputScale =
					value === "1" ? 1 : 2;
				break;
			}
			case "showWatermark": {
				this.plugin.settings.defaultConfig.showWatermark = Boolean(value);
				break;
			}
			case "watermarkText": {
				this.plugin.settings.defaultConfig.watermarkText =
					typeof value === "string" ? value.slice(0, 60) : "";
				break;
			}
			default:
				return;
		}
		await this.plugin.saveSettings();
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl).setName("Output").setHeading();

		new Setting(containerEl)
			.setName("Output folder")
			.setDesc(
				"Vault folder for saved framed images. Leave empty to save beside the source file.",
			)
			.addText((text) => {
				text.setPlaceholder("_framed");
				text.setValue(this.plugin.settings.outputFolder);
				text.onChange(async (value) => {
					this.plugin.settings.outputFolder = value
						.trim()
						.replace(/^\/+|\/+$/g, "");
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Filename suffix")
			.setDesc("Appended before .png when saving framed images.")
			.addText((text) => {
				text.setPlaceholder("-framed");
				text.setValue(this.plugin.settings.filenameSuffix);
				text.onChange(async (value) => {
					this.plugin.settings.filenameSuffix = value.trim() || "-framed";
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("After saving from an editor")
			.setDesc("Choose how the saved image link is handled in the active note.")
			.addDropdown((dropdown) => {
				dropdown.addOption("save-only", "Save file only");
				dropdown.addOption("insert-after", "Insert link below current line");
				dropdown.addOption("replace-embed", "Replace original image embed");
				dropdown.setValue(this.plugin.settings.saveBehavior);
				dropdown.onChange(async (value) => {
					this.plugin.settings.saveBehavior = value as SaveBehavior;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Use standard markdown links")
			.setDesc("Insert ![](path.png) instead of ![[path.png]] when adding links.")
			.addToggle((toggle) => {
				toggle.setValue(this.plugin.settings.useMarkdownLinks);
				toggle.onChange(async (value) => {
					this.plugin.settings.useMarkdownLinks = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl).setName("Default frame").setHeading();

		new Setting(containerEl)
			.setName("Default backdrop")
			.addDropdown((dropdown) => {
				for (const backdrop of BUILTIN_BACKDROPS) {
					dropdown.addOption(backdrop.id, backdrop.name);
				}
				dropdown.addOption("custom", "Custom gradient");
				dropdown.setValue(this.plugin.settings.defaultConfig.backdropId);
				dropdown.onChange(async (value) => {
					this.plugin.settings.defaultConfig.backdropId = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Default window chrome")
			.addDropdown((dropdown) => {
				dropdown.addOption("dots-color", "Color dots");
				dropdown.addOption("dots-mono", "Monochrome dots");
				dropdown.addOption("border", "Hairline border");
				dropdown.addOption("none", "Frameless");
				dropdown.setValue(this.plugin.settings.defaultConfig.chrome);
				dropdown.onChange(async (value) => {
					this.plugin.settings.defaultConfig.chrome = value as FrameChrome;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Default padding")
			.addSlider((slider) => {
				slider
					.setLimits(16, 160, 4)
					.setValue(this.plugin.settings.defaultConfig.padding)
					.onChange(async (value) => {
						this.plugin.settings.defaultConfig.padding = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Default border radius")
			.addSlider((slider) => {
				slider
					.setLimits(0, 40, 2)
					.setValue(this.plugin.settings.defaultConfig.borderRadius)
					.onChange(async (value) => {
						this.plugin.settings.defaultConfig.borderRadius = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Default shadow intensity")
			.addSlider((slider) => {
				slider
					.setLimits(0, 100, 5)
					.setValue(this.plugin.settings.defaultConfig.shadowIntensity)
					.onChange(async (value) => {
						this.plugin.settings.defaultConfig.shadowIntensity = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Default aspect ratio")
			.addDropdown((dropdown) => {
				dropdown.addOption("auto", "Auto");
				dropdown.addOption("16:9", "16:9");
				dropdown.addOption("4:3", "4:3");
				dropdown.addOption("4:5", "4:5");
				dropdown.addOption("1:1", "1:1");
				dropdown.setValue(this.plugin.settings.defaultConfig.aspectRatio);
				dropdown.onChange(async (value) => {
					this.plugin.settings.defaultConfig.aspectRatio =
						value as AspectRatioPreset;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Default output scale")
			.addDropdown((dropdown) => {
				dropdown.addOption("1", "1x");
				dropdown.addOption("2", "2x (Retina)");
				dropdown.setValue(
					String(this.plugin.settings.defaultConfig.outputScale),
				);
				dropdown.onChange(async (value) => {
					this.plugin.settings.defaultConfig.outputScale =
						value === "1" ? 1 : 2;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl).setName("Watermark").setHeading();

		new Setting(containerEl)
			.setName("Show watermark by default")
			.addToggle((toggle) => {
				toggle.setValue(this.plugin.settings.defaultConfig.showWatermark);
				toggle.onChange(async (value) => {
					this.plugin.settings.defaultConfig.showWatermark = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Default watermark text")
			.addText((text) => {
				text.setPlaceholder("Optional footer caption");
				text.setValue(this.plugin.settings.defaultConfig.watermarkText);
				text.onChange(async (value) => {
					this.plugin.settings.defaultConfig.watermarkText = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl).setName("Saved presets").setHeading();
		const presetsEl = containerEl.createDiv();
		this.renderLegacyPresets(presetsEl);
	}

	private renderLegacyPresets(presetsEl: HTMLElement): void {
		presetsEl.empty();

		if (this.plugin.settings.savedPresets.length === 0) {
			presetsEl.createEl("p", {
				text: "No saved presets yet. Create one inside the studio modal.",
				cls: "setting-item-description",
			});
			return;
		}

		for (const preset of this.plugin.settings.savedPresets) {
			new Setting(presetsEl)
				.setName(preset.name)
				.setDesc(
					`${preset.config.backdropId} · ${preset.config.aspectRatio} · ${preset.config.outputScale}x`,
				)
				.addButton((button) => {
					button.setButtonText("Delete");
					button.buttonEl.addClass("mod-warning");
					button.onClick(async () => {
						this.plugin.settings.savedPresets =
							this.plugin.settings.savedPresets.filter(
								(item) => item.id !== preset.id,
							);
						await this.plugin.saveSettings();
						this.renderLegacyPresets(presetsEl);
					});
				});
		}
	}
}
