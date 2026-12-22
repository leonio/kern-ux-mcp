/**
 * Writes themes/<slug>/ for every preset in THEME_PRESETS: the theme's CSS, the
 * Figma plugin for a Design-Kit copy, the use_figma script for a Foundations
 * copy, and a README with the ramps, the roles and the contrast checks.
 *
 *   pnpm theme:presets
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
	figmaThemePlan,
	figmaThemeScript,
} from "../../packages/core/src/ux/theme/figma.js";
import {
	figmaKitPluginCode,
	figmaKitPluginHowTo,
	figmaKitPluginManifest,
} from "../../packages/core/src/ux/theme/figma-kit.js";
import { THEME_PRESETS } from "../../packages/core/src/ux/theme/presets.js";
import {
	createTheme,
	themeCss,
} from "../../packages/core/src/ux/theme/theme.js";
import { presetReadme } from "./readme.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** Every preset's files, by path from the repo's root. */
export function presetFiles(): Map<string, string> {
	const out = new Map<string, string>();
	for (const preset of THEME_PRESETS) {
		const theme = createTheme(preset);
		const dir = `themes/${theme.slug}`;
		out.set(`${dir}/theme.css`, themeCss(theme));
		out.set(`${dir}/figma-plugin/manifest.json`, figmaKitPluginManifest(theme));
		out.set(`${dir}/figma-plugin/code.js`, figmaKitPluginCode(theme));
		out.set(`${dir}/figma-plugin/HOW-TO-RUN.md`, figmaKitPluginHowTo(theme));
		out.set(
			`${dir}/figma-foundations.js`,
			`${figmaThemeScript(figmaThemePlan(theme, "replace"))}\n`,
		);
		out.set(`${dir}/README.md`, presetReadme(preset, theme));
	}
	return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	for (const [file, text] of presetFiles()) {
		await fs.mkdir(path.dirname(path.join(ROOT, file)), { recursive: true });
		await fs.writeFile(path.join(ROOT, file), text, "utf8");
	}
	console.log(`Wrote ${THEME_PRESETS.length} presets to themes/.`);
}
