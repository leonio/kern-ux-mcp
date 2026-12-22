/**
 * A theme in a copy of the KERN 2 Design-Kit, on any Figma plan: the THEME
 * block and the files of the development plugin that applies it
 * (figma-plugin.runtime.ts). The kit binds the KERN 2 Foundations library's
 * colours, which a Starter plan can neither publish from a copy nor give a
 * second mode, so the plugin makes them local to the kit copy first.
 */
import { oklchToRgb } from "./color.js";
import { FIGMA_PLUGIN_RUNTIME } from "./figma-plugin.runtime.js";
import { KERN_STEPS } from "./ramp.js";
import type { Theme } from "./theme.js";

export type KitTheme = {
	name: string;
	/** The theme's ramps as 01_Fidelity primitives: color/<ramp>/<step>, sRGB 0 to 1. */
	primitives: Array<{ name: string; rgb: { r: number; g: number; b: number } }>;
	/** KERN ramp to the theme's ramp that replaces it, step for step. */
	remap: Record<string, string>;
	/** Light mode: role (CSS name without --kern-color-) to the primitive it aliases. */
	roles: Record<string, string>;
};

export function kitTheme(theme: Theme): KitTheme {
	const round = (v: number) => Math.round(v * 10000) / 10000;
	const primitives = Object.entries(theme.ramps).flatMap(([key, ramp]) =>
		KERN_STEPS.map((step) => {
			const [r, g, b] = oklchToRgb(ramp.steps[step]);
			return {
				name: `color/${theme.slug}-${key}/${step}`,
				rgb: { r: round(r), g: round(g), b: round(b) },
			};
		}),
	);
	const remap: Record<string, string> = {};
	const action = theme.roles.light["action-default"];
	if (action?.startsWith(`${theme.slug}-`))
		remap.darkblue = action.slice(0, -4);
	if (theme.ramps.neutral) remap.neutral = `${theme.slug}-neutral`;
	const roles: Record<string, string> = {};
	for (const role of theme.changed) {
		roles[role] = theme.roles.light[role] as string;
	}
	return { name: theme.name, primitives, remap, roles };
}

/** The plugin's code.js: the theme, then the runtime. */
export function figmaKitPluginCode(theme: Theme): string {
	return [
		"(async () => {",
		"try {",
		`const THEME = ${JSON.stringify(kitTheme(theme))};`,
		FIGMA_PLUGIN_RUNTIME.trimEnd(),
		"",
	].join("\n");
}

/** The plugin's manifest.json. */
export function figmaKitPluginManifest(theme: Theme): string {
	return `${JSON.stringify(
		{
			name: `KERN Bundesland theme (${theme.name})`,
			id: `kern-bundesland-theme-${theme.slug}`,
			api: "1.0.0",
			main: "code.js",
			editorType: ["figma"],
			documentAccess: "dynamic-page",
			networkAccess: { allowedDomains: ["none"] },
		},
		null,
		2,
	)}\n`;
}

/** How a designer runs it, for the plugin's folder. */
export function figmaKitPluginHowTo(theme: Theme): string {
	return [
		`# Run the KERN ${theme.name} theme in Figma`,
		"",
		"Needs the Figma desktop app (development plugins can't be imported in the browser). Works on the free Starter plan.",
		"",
		"1. Download this folder (manifest.json and code.js).",
		"2. Open your copy of the KERN 2 Design-Kit in the Figma desktop app.",
		"3. Menu: Plugins → Development → Import plugin from manifest…, and pick manifest.json.",
		`4. Run it: Plugins → Development → KERN Bundesland theme (${theme.name}).`,
		`5. Wait for the message at the bottom ("${theme.name}: … colours rebound on … pages, … roles set"). It can take a minute on a big kit.`,
		"",
		"What it does:",
		"",
		"- Makes the KERN library colours local in the file, one mode each (Light, Level-0, High fidelity), if that isn't done yet.",
		"- Rebinds every fill and stroke on every page to those local colours.",
		`- Adds ${theme.name}'s ramps to 01_Fidelity, points KERN's blue and grey ramps at them, and sets the light-mode roles.`,
		"",
		"Running it again is safe, and so is running another Land's plugin in the same copy: only the colours change. Save a version first (File → Save to version history) so you can go back.",
		"",
	].join("\n");
}
