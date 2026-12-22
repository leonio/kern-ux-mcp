/**
 * Themes for the Länder, from their published colours. Each names its source:
 * a brand's colours are never guessed. `pnpm theme:presets` writes each one's
 * CSS and Figma scripts to themes/<slug>/.
 */
import type { ThemeInput } from "./theme.js";

export type ThemePreset = ThemeInput & {
	/** Where the colours come from, and its date. */
	source: string;
	/** The brand's rules that the theme follows, in a sentence each. */
	notes: string[];
};

export const THEME_PRESETS: readonly ThemePreset[] = [
	{
		name: "Schleswig-Holstein",
		colors: {
			// SH Blau: RGB 0/48/100, Pantone 2768c, RAL 5003.
			primary: "#003064",
			// SH Rot: RGB 212/0/75, Pantone 1935c, RAL 3027.
			secondary: "#d4004b",
			// SH Grau: RGB 164/173/182, Pantone 7543c.
			neutral: "#a4adb6",
		},
		action: "primary",
		brand: "secondary",
		source:
			"Marken-Manual.SH, 3.7 Farbsystem, schleswig-holstein.de, last updated 09.09.2024",
		notes: [
			"SH Blau, the primary colour, may be tinted: links and buttons use it exactly in light mode, and its ramp elsewhere.",
			"SH Rot is used only as a 100% solid tone: the decorative brand colour is SH Rot itself, in light and dark, and no other step of its ramp is used.",
			"SH Grau tints KERN's greys at KERN's steps. SH Blau dunkel (0/30/73) is close to step 900 of SH Blau's ramp and isn't used on its own.",
			"Silver is reserved for the Ministerpräsident and the Staatskanzlei and is left out.",
		],
	},
	{
		name: "Hamburg",
		colors: {
			// The blue of hamburg.de's page background.
			primary: "#003063",
			// The red of hamburg.de's banner and coat of arms.
			secondary: "#e10019",
		},
		action: "primary",
		brand: "secondary",
		source:
			"Sampled from a screenshot of hamburg.de on 2026-12-22, not from an official style guide",
		notes: [
			"The colours are taken from the website, not from Hamburg's corporate design manual: replace them if the manual gives other values.",
			"The blue is the action colour: links and buttons use it exactly in light mode, and its ramp elsewhere.",
			"The red is the decorative brand colour. The header logo's red (#e30613) and the wave's blue (#0566b2) are close variants and aren't used.",
		],
	},
];
