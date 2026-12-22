import { z } from "zod";

import type { ToolDef } from "../tool-builders/shared.js";
import { figmaThemePlan, figmaThemeScript } from "./figma.js";
import { figmaKitPluginCode, figmaKitPluginManifest } from "./figma-kit.js";
import { createTheme, MODES, rampHex, themeCss } from "./theme.js";

/** Checked in the handler: a pattern per colour would cost the listing 120 characters. */
const hex = z.string();

const inputSchema = z.object({
	name: z.string().min(1).max(60),
	primary: hex.describe("#rrggbb"),
	secondary: hex.optional(),
	neutral: hex.optional(),
	action: z.enum(["primary", "secondary", "kern"]).optional(),
	figma: z.enum(["add", "replace"]).optional(),
});

const check = z.object({
	mode: z.enum(["light", "dark"]),
	foreground: z.string(),
	background: z.string(),
	ratio: z.number(),
	min: z.number(),
});

const outputSchema = z.object({
	name: z.string(),
	ok: z.boolean().describe("Every contrast check passed, in light and dark."),
	ramps: z
		.record(z.string(), z.record(z.string(), z.string()))
		.describe(
			"Each brand colour's 20-step ramp as hex; the brand colour is unchanged at its anchor.",
		),
	anchors: z.record(z.string(), z.string()),
	roles: z
		.object({
			light: z.record(z.string(), z.string()),
			dark: z.record(z.string(), z.string()),
		})
		.describe("The colour roles the theme changes, with the colour each uses."),
	checks: z.object({ passed: z.number(), failed: z.array(check) }),
	warnings: z.array(z.string()),
	css: z.string().describe("Load after kern.css."),
	figma: z.object({
		script: z
			.string()
			.describe(
				"Code for Figma's use_figma, to run in the team's copy of the KERN 2 Foundations.",
			),
		kitPlugin: z
			.object({ manifest: z.string(), code: z.string() })
			.describe(
				"A Figma development plugin (manifest.json and code.js) for a copy of the KERN 2 Design-Kit, on any plan: makes the kit's library colours local, rebinds every page, sets the theme in light mode.",
			),
		modes: z.object({ light: z.string(), dark: z.string() }),
		steps: z.array(z.string()),
	}),
});

type Output = z.infer<typeof outputSchema>;

/**
 * create_theme: a KERN theme from a brand's exact colours, such as a
 * Bundesland's, checked against KERN's contrast rules in light and dark, as
 * CSS and as a script that puts it into Figma's KERN 2 Foundations.
 */
export function buildCreateThemeTool(): ToolDef {
	return {
		name: "create_theme",
		title: "Create a KERN Theme",
		description:
			"KERN UX: Brand colours (e.g. a Bundesland's) as a contrast-checked KERN theme: CSS and a use_figma script. figma: replace if the plan lacks modes.",
		inputSchema,
		outputSchema,
		handler: async (args: z.input<typeof inputSchema>): Promise<Output> => {
			for (const key of ["primary", "secondary", "neutral"] as const) {
				const value = args[key];
				if (value !== undefined && !/^#[0-9a-fA-F]{6}$/.test(value)) {
					throw new Error(
						`${key} must be a hex colour such as #0080c8, not ${JSON.stringify(value)}.`,
					);
				}
			}
			const theme = createTheme({
				name: args.name,
				colors: {
					primary: args.primary,
					secondary: args.secondary,
					neutral: args.neutral,
				},
				action: args.action,
			});
			const how = args.figma ?? "add";
			const plan = figmaThemePlan(theme, how);
			const roles = { light: {}, dark: {} } as Output["roles"];
			for (const mode of MODES) {
				for (const role of theme.changed) {
					roles[mode][role] = theme.roles[mode][role] as string;
				}
			}
			const failed = theme.checks
				.filter((c) => !c.ok)
				.map(({ ok: _ok, ...c }) => c);
			return {
				name: theme.name,
				ok: theme.ok,
				ramps: rampHex(theme),
				anchors: Object.fromEntries(
					Object.entries(theme.ramps).map(([key, ramp]) => [
						`${theme.slug}-${key}`,
						ramp.anchor,
					]),
				),
				roles,
				checks: { passed: theme.checks.length - failed.length, failed },
				warnings: theme.warnings,
				css: themeCss(theme),
				figma: {
					script: figmaThemeScript(plan),
					kitPlugin: {
						manifest: figmaKitPluginManifest(theme),
						code: figmaKitPluginCode(theme),
					},
					modes: plan.modes,
					steps: figmaThemeSteps(how, plan.modes),
				},
			};
		},
	};
}

export function figmaThemeSteps(
	how: "add" | "replace",
	modes: { light: string; dark: string },
): string[] {
	return [
		'The designer duplicates "KERN 2 Foundations (Community)" and "KERN 2 Design-Kit (Community)" into their team (Figma\'s MCP server can\'t copy files), and gives you the Foundations copy\'s link.',
		"Load Figma's figma-use skill, then run the script with use_figma in the Foundations copy. It creates the theme's colours in 01_Fidelity and points the changed roles of 03_Theme-Mode at them.",
		how === "add"
			? `It returns a report. If errors says Figma refused a new mode, the plan has no modes: call create_theme again with figma: "replace". Otherwise the modes ${modes.light} and ${modes.dark} sit next to KERN's Dachmarke modes.`
			: "It returns a report: Dachmarke-Light and Dachmarke-Dark now hold the theme in this copy.",
		"On a Figma plan that can't publish libraries (Starter), skip the Foundations: save kitPlugin's manifest.json and code.js to a folder for the designer, who imports it in the Figma desktop app (Plugins → Development → Import plugin from manifest) and runs it in their copy of the Design-Kit. It makes the colours local to that file and themes every page, in light mode; another theme's plugin in the same copy only changes the colours.",
		"Report missing (role variables the copy doesn't have) and errors to the designer. Then the designer publishes the Foundations copy, points the kit copy at it as its library, and publishes the kit.",
		how === "add"
			? `In a work file that links both copies, the designer sets 03_Theme-Mode to ${modes.light} or ${modes.dark} on a page or frame: the kit's components follow.`
			: "Every work file that links both copies shows the theme once it accepts the library update.",
	];
}
