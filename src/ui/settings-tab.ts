import { PluginSettingTab, Setting, type App } from "obsidian";
import { BUILTIN_BACKDROPS } from "../presets";
import type ShotFramePlugin from "../main";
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

		if (this.plugin.settings.savedPresets.length === 0) {
			containerEl.createEl("p", {
				text: "No saved presets yet. Create one inside the studio modal.",
				cls: "setting-item-description",
			});
			return;
		}

		for (const preset of this.plugin.settings.savedPresets) {
			new Setting(containerEl)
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
						this.display();
					});
				});
		}
	}
}
