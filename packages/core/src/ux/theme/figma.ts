/**
 * A theme in Figma. The KERN 2 Foundations hold KERN's colours as variables,
 * layer for layer as in CSS (docs/figma-and-theming.md, F9): primitives
 * color/<ramp>/<step> in 01_Fidelity (modes High and Low), the colour roles in
 * 03_Theme-Mode (modes Dachmarke-Light and Dachmarke-Dark), aliasing the
 * primitives. The kit's components bind only those, through 04_Level.
 *
 * So a theme is: the theme's ramps as new primitives, and the changed roles
 * aliased to them. The script runs with Figma's use_figma in the team's copy
 * of the Foundations, where the variables are local, and every file that
 * links that copy follows once it's published.
 *
 * Two ways to place the roles:
 * - "add": two new modes of 03_Theme-Mode, "<name>-Light" and "<name>-Dark",
 *   copied from Dachmarke's and then changed. KERN stays available next to the
 *   theme, and a designer picks the mode per page or frame. Needs a Figma plan
 *   with modes (Professional or higher).
 * - "replace": Dachmarke-Light and Dachmarke-Dark themselves are changed. Works
 *   on any plan; the copy is then the theme and no longer KERN's look.
 */
import { oklchToRgb } from "./color.js";
import { KERN_STEPS } from "./ramp.js";
import { MODES, type Theme } from "./theme.js";

export type FigmaThemeMode = "add" | "replace";

export const FIGMA_COLLECTIONS = {
	primitives: "01_Fidelity",
	roles: "03_Theme-Mode",
	/** The modes of 03_Theme-Mode a theme starts from. */
	kern: { light: "Dachmarke-Light", dark: "Dachmarke-Dark" },
	/** The mode of 01_Fidelity that holds the colours; Low holds the wireframe greys. */
	fidelity: { high: "High", low: "Low" },
} as const;

export type FigmaThemePlan = {
	name: string;
	how: FigmaThemeMode;
	/** New primitives: name, and the colour for High and for Low fidelity, sRGB 0 to 1. */
	primitives: Array<{
		name: string;
		high: { r: number; g: number; b: number };
		low: { r: number; g: number; b: number };
	}>;
	/** Per mode: role variable (CSS name without --kern-color-) to the primitive (CSS name without --kern-color-) it aliases. */
	roles: { light: Record<string, string>; dark: Record<string, string> };
	modes: { light: string; dark: string };
};

/** Figma's name for a primitive: color/<ramp>/<step>. */
export function figmaPrimitiveName(primitive: string): string {
	const step = primitive.match(/^(.*)-(\d{3})$/);
	return step ? `color/${step[1]}/${step[2]}` : `color/${primitive}`;
}

export function figmaThemePlan(
	theme: Theme,
	how: FigmaThemeMode,
): FigmaThemePlan {
	const rgb = (color: Parameters<typeof oklchToRgb>[0]) => {
		const [r, g, b] = oklchToRgb(color);
		const round = (v: number) => Math.round(v * 10000) / 10000;
		return { r: round(r), g: round(g), b: round(b) };
	};
	const primitives = Object.entries(theme.ramps).flatMap(([key, ramp]) =>
		KERN_STEPS.map((step) => {
			// Low fidelity is greyscale: the same lightness without chroma.
			const [l] = ramp.steps[step];
			return {
				name: figmaPrimitiveName(`${theme.slug}-${key}-${step}`),
				high: rgb(ramp.steps[step]),
				low: rgb([l, 0, 0]),
			};
		}),
	);
	const roles = {
		light: {} as Record<string, string>,
		dark: {} as Record<string, string>,
	};
	for (const mode of MODES) {
		for (const role of theme.changed) {
			roles[mode][role] = theme.roles[mode][role] as string;
		}
	}
	return {
		name: theme.name,
		how,
		primitives,
		roles,
		modes:
			how === "add"
				? { light: `${theme.name}-Light`, dark: `${theme.name}-Dark` }
				: { ...FIGMA_COLLECTIONS.kern },
	};
}

/**
 * The script's runtime: plain ES2017 for Figma's plugin sandbox. Variables are
 * matched by name with "/" and "-" alike and emoji and spaces dropped, since
 * the Foundations write color/action/default for --kern-color-action-default.
 */
export const FIGMA_THEME_RUNTIME = `
async function applyKernTheme(plan, collections) {
  var report = { collection: null, modes: {}, created: 0, updated: 0, aliased: 0, missing: [], errors: [] };
  function key(name) { return String(name).toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\\//g, "-"); }
  var all = await figma.variables.getLocalVariableCollectionsAsync();
  function collection(name) {
    for (var i = 0; i < all.length; i++) if (key(all[i].name) === key(name)) return all[i];
    return null;
  }
  var fidelity = collection(collections.primitives);
  var themeMode = collection(collections.roles);
  if (!fidelity || !themeMode) {
    report.errors.push("This file has no local collections " + collections.primitives + " and " + collections.roles + ": run the script in the team's copy of the KERN 2 Foundations.");
    return report;
  }
  report.collection = themeMode.name;
  var variables = await figma.variables.getLocalVariablesAsync("COLOR");
  var byKey = {};
  for (var i = 0; i < variables.length; i++) {
    var v = variables[i];
    if (v.variableCollectionId === fidelity.id || v.variableCollectionId === themeMode.id) byKey[v.variableCollectionId + ":" + key(v.name)] = v;
  }
  function modeId(col, name) {
    for (var i = 0; i < col.modes.length; i++) if (key(col.modes[i].name) === key(name)) return col.modes[i].modeId;
    return null;
  }
  var high = modeId(fidelity, collections.fidelity.high) || fidelity.defaultModeId;
  var low = modeId(fidelity, collections.fidelity.low);

  // The theme's primitives in 01_Fidelity, created or updated.
  for (var p = 0; p < plan.primitives.length; p++) {
    var prim = plan.primitives[p];
    var existing = byKey[fidelity.id + ":" + key(prim.name)];
    var variable = existing || figma.variables.createVariable(prim.name, fidelity, "COLOR");
    if (existing) report.updated++; else report.created++;
    variable.setValueForMode(high, { r: prim.high.r, g: prim.high.g, b: prim.high.b, a: 1 });
    if (low) variable.setValueForMode(low, { r: prim.low.r, g: prim.low.g, b: prim.low.b, a: 1 });
    byKey[fidelity.id + ":" + key(prim.name)] = variable;
  }

  // The modes of 03_Theme-Mode the roles go in.
  var roleVariables = variables.filter(function (v) { return v.variableCollectionId === themeMode.id; });
  var modes = ["light", "dark"];
  for (var m = 0; m < modes.length; m++) {
    var mode = modes[m];
    var id = modeId(themeMode, plan.modes[mode]);
    if (!id && plan.how === "add") {
      var source = modeId(themeMode, collections.kern[mode]);
      if (!source) { report.errors.push("03_Theme-Mode has no mode " + collections.kern[mode] + " to copy."); continue; }
      try {
        id = themeMode.addMode(plan.modes[mode]);
      } catch (error) {
        report.errors.push("Figma refused a new mode (" + (error && error.message ? error.message : error) + "). Modes need a Professional plan or higher; run the theme again with how: replace.");
        continue;
      }
      for (var r = 0; r < roleVariables.length; r++) {
        var value = roleVariables[r].valuesByMode[source];
        if (value !== undefined) roleVariables[r].setValueForMode(id, value);
      }
    }
    if (!id) { report.errors.push("03_Theme-Mode has no mode " + plan.modes[mode] + "."); continue; }
    report.modes[mode] = plan.modes[mode];
    var roles = plan.roles[mode];
    for (var role in roles) {
      var target = byKey[themeMode.id + ":" + key("color/" + role)];
      var primitive = byKey[fidelity.id + ":" + key("color/" + roles[role])];
      if (!target) { if (report.missing.indexOf("color/" + role) < 0) report.missing.push("color/" + role); continue; }
      if (!primitive) { report.errors.push("No primitive " + roles[role] + " for " + role + "."); continue; }
      target.setValueForMode(id, figma.variables.createVariableAlias(primitive));
      report.aliased++;
    }
  }
  return report;
}
`;

/** The use_figma code that applies the plan, to run in the Foundations copy. */
export function figmaThemeScript(plan: FigmaThemePlan): string {
	const runtime = FIGMA_THEME_RUNTIME.split("\n")
		.map((line) => line.trim())
		.filter((line) => line !== "" && !line.startsWith("//"))
		.join("\n");
	return [
		`// Applies the KERN theme "${plan.name.replaceAll("\n", " ")}" (how: ${plan.how}), made by kern-ux's create_theme. Run it in the team's copy of the KERN 2 Foundations.`,
		`const PLAN = ${JSON.stringify(plan)};`,
		`const COLLECTIONS = ${JSON.stringify(FIGMA_COLLECTIONS)};`,
		runtime,
		"return await applyKernTheme(PLAN, COLLECTIONS);",
	].join("\n");
}
