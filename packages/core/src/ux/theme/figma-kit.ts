/**
 * A theme in a copy of the KERN 2 Design-Kit, on any Figma plan.
 *
 * The kit has no variables of its own: its components bind the colour
 * variables of the KERN 2 Foundations library (docs/figma-and-theming.md, F8
 * and F9). A copy of the kit can't change a library's values, and a Starter
 * plan can neither publish a Foundations copy nor give a local collection more
 * than one mode. So this script makes the colours the kit uses local, then
 * themes those:
 *
 * 1. Localize: every colour a component's fill or stroke binds is followed
 *    through its aliases (04_Level to 03_Theme-Mode to 01_Fidelity) in the
 *    modes that node resolves, and recreated as a local variable in a
 *    one-mode collection of the same name. Each mode becomes a group: the
 *    library's color/action/default in Dachmarke-Light is the local
 *    Dachmarke-Light/color/action/default. The fills and strokes are rebound
 *    to the local variables.
 * 2. Theme: the theme's ramps become local primitives, High/color/<ramp>/<step>.
 *    Every local alias to a step of a remapped KERN ramp (darkblue for the
 *    action colour, neutral for the greys) moves to the same step of the
 *    theme's ramp, which has KERN's contrast at every step. Then the roles the
 *    theme sets exactly, such as the action colour at the brand's own step, are
 *    set on the light and dark role variables.
 *
 * Run it again with another theme and only step 2 has work to do: a Land is
 * new values for the same local variables. Plain ES2017 for Figma's plugin
 * sandbox; tested against a fake of the Plugin API (figma-kit.test.ts).
 */

import { figmaThemePlan } from "./figma.js";
import { MODES, type Theme } from "./theme.js";

export type KitThemePlan = {
	name: string;
	primitives: ReturnType<typeof figmaThemePlan>["primitives"];
	/** KERN ramp to the theme's ramp that replaces it, step for step. */
	remap: Record<string, string>;
	/** Per mode: role to the primitive it aliases, as in CSS names (action-default: bayern-primary-550). */
	roles: { light: Record<string, string>; dark: Record<string, string> };
	/** The modes of 03_Theme-Mode that hold light and dark. */
	themeModes: { light: string; dark: string };
	/** The mode of 01_Fidelity that holds colours. */
	fidelity: string;
};

export function kitThemePlan(theme: Theme): KitThemePlan {
	const plan = figmaThemePlan(theme, "replace");
	const remap: Record<string, string> = {};
	if (theme.roles.light["action-default"]?.startsWith(`${theme.slug}-`)) {
		remap.darkblue = theme.roles.light["action-default"].slice(0, -4);
	}
	if (theme.ramps.neutral) remap.neutral = `${theme.slug}-neutral`;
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
		primitives: plan.primitives,
		remap,
		roles,
		themeModes: { light: "Dachmarke-Light", dark: "Dachmarke-Dark" },
		fidelity: "High",
	};
}

export const FIGMA_KIT_RUNTIME = `
async function themeKernKit(plan) {
  var report = { nodes: 0, rebound: 0, localized: 0, remapped: 0, roles: 0, primitives: 0, textRanges: 0, skipped: [], missingRoles: [], errors: [] };
  function key(name) { return String(name).toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\\//g, "-"); }
  function message(error) { return error && error.message ? error.message : String(error); }
  function skip(text) { if (report.skipped.indexOf(text) < 0 && report.skipped.length < 50) report.skipped.push(text); }

  // Local one-mode collections by name, created on demand.
  var localCollections = {};
  var existing = await figma.variables.getLocalVariableCollectionsAsync();
  for (var i = 0; i < existing.length; i++) localCollections[existing[i].name] = existing[i];
  function localCollection(name) {
    if (!localCollections[name]) localCollections[name] = figma.variables.createVariableCollection(name);
    return localCollections[name];
  }
  // Local variables by collection and name.
  var localVariables = {};
  var locals = await figma.variables.getLocalVariablesAsync("COLOR");
  for (var j = 0; j < locals.length; j++) localVariables[locals[j].variableCollectionId + ":" + locals[j].name] = locals[j];
  function localVariable(collection, name) {
    var id = collection.id + ":" + name;
    if (!localVariables[id]) localVariables[id] = figma.variables.createVariable(name, collection, "COLOR");
    return localVariables[id];
  }

  var remoteCache = {};
  async function variable(id) {
    if (!remoteCache[id]) remoteCache[id] = await figma.variables.getVariableByIdAsync(id);
    return remoteCache[id];
  }
  var collectionCache = {};
  async function collectionOf(v) {
    var id = v.variableCollectionId;
    if (!collectionCache[id]) collectionCache[id] = await figma.variables.getVariableCollectionByIdAsync(id);
    return collectionCache[id];
  }
  function modeName(collection, modeId) {
    for (var i = 0; i < collection.modes.length; i++) if (collection.modes[i].modeId === modeId) return collection.modes[i].name;
    return null;
  }

  // The local copy of a library variable, in the modes the node resolves.
  var made = {};
  async function localize(v, modes) {
    if (!v.remote) return v;
    var collection = await collectionOf(v);
    var modeId = (modes && modes[collection.id]) || collection.defaultModeId;
    var name = collection.modes.length > 1 ? modeName(collection, modeId) + "/" + v.name : v.name;
    var target = localCollection(collection.name);
    var signature = v.id + "|" + modeId;
    var value = v.valuesByMode[modeId];
    var aliasTarget = null;
    if (value && value.type === "VARIABLE_ALIAS") {
      aliasTarget = await localize(await variable(value.id), modes);
      signature += ">" + aliasTarget.id;
    }
    var local = localVariable(target, name);
    // Same name, different context further down (a dark frame inside a light one): keep both.
    for (var copy = 2; made[local.id] && made[local.id] !== signature; copy++) {
      local = localVariable(target, name + " (" + copy + ")");
    }
    if (!made[local.id]) {
      local.setValueForMode(target.modes[0].modeId, aliasTarget ? figma.variables.createVariableAlias(aliasTarget) : value);
      made[local.id] = signature;
      report.localized++;
    }
    return local;
  }

  async function rebindPaints(node, paints) {
    var changed = false;
    var out = [];
    for (var i = 0; i < paints.length; i++) {
      var paint = paints[i];
      var bound = paint.boundVariables && paint.boundVariables.color;
      if (paint.type === "SOLID" && bound) {
        var v = await variable(bound.id);
        if (v && v.remote) {
          var local = await localize(v, node.resolvedVariableModes);
          paint = figma.variables.setBoundVariableForPaint(paint, "color", local);
          changed = true;
          report.rebound++;
        }
      } else if (paint.type && paint.type.indexOf("GRADIENT") === 0 && paint.gradientStops && paint.gradientStops.some(function (s) { return s.boundVariables && s.boundVariables.color; })) {
        skip(node.name + ": a gradient bound to variables");
      }
      out.push(paint);
    }
    return changed ? out : null;
  }

  // 1. Localize and rebind.
  if (!plan.themeOnly) {
    await figma.loadAllPagesAsync();
    var nodes = figma.root.findAll(function () { return true; });
    for (var n = 0; n < nodes.length; n++) {
      var node = nodes[n];
      report.nodes++;
      try {
        if ("fills" in node) {
          if (Array.isArray(node.fills)) {
            var fills = await rebindPaints(node, node.fills);
            if (fills) node.fills = fills;
          } else if (node.type === "TEXT" && node.getStyledTextSegments) {
            var segments = node.getStyledTextSegments(["fills"]);
            for (var s = 0; s < segments.length; s++) {
              var segmentFills = await rebindPaints(node, segments[s].fills);
              if (segmentFills) { node.setRangeFills(segments[s].start, segments[s].end, segmentFills); report.textRanges++; }
            }
          }
        }
        if ("strokes" in node && Array.isArray(node.strokes)) {
          var strokes = await rebindPaints(node, node.strokes);
          if (strokes) node.strokes = strokes;
        }
        if (node.fillStyleId && typeof node.fillStyleId === "string" && node.fillStyleId.indexOf("S:") === 0) skip(node.name + ": a library fill style");
      } catch (error) {
        if (report.errors.length < 20) report.errors.push(node.name + ": " + message(error));
      }
    }
  }

  // 2. Theme: the ramps as local primitives.
  var fidelity = localCollection("01_Fidelity");
  var primitiveByKey = {};
  var all = await figma.variables.getLocalVariablesAsync("COLOR");
  for (var a = 0; a < all.length; a++) if (all[a].variableCollectionId === fidelity.id) primitiveByKey[key(all[a].name)] = all[a];
  for (var p = 0; p < plan.primitives.length; p++) {
    var prim = plan.primitives[p];
    var primName = plan.fidelity + "/" + prim.name;
    var pv = primitiveByKey[key(primName)] || localVariable(fidelity, primName);
    pv.setValueForMode(fidelity.modes[0].modeId, { r: prim.high.r, g: prim.high.g, b: prim.high.b, a: 1 });
    primitiveByKey[key(primName)] = pv;
    report.primitives++;
  }
  function primitive(cssName) {
    var m = cssName.match(/^(.*)-(\\d{3})$/);
    var name = m ? "color/" + m[1] + "/" + m[2] : "color/" + cssName;
    return primitiveByKey[key(plan.fidelity + "/" + name)] || primitiveByKey[key(name)] || null;
  }

  // Every local alias to a remapped KERN ramp moves to the theme's ramp.
  all = await figma.variables.getLocalVariablesAsync("COLOR");
  var byId = {};
  for (var b = 0; b < all.length; b++) byId[all[b].id] = all[b];
  for (var c = 0; c < all.length; c++) {
    var lv = all[c];
    if (lv.variableCollectionId === fidelity.id) continue;
    for (var modeId in lv.valuesByMode) {
      var value = lv.valuesByMode[modeId];
      if (!value || value.type !== "VARIABLE_ALIAS" || !byId[value.id]) continue;
      var m2 = byId[value.id].name.match(/(?:^|\\/)color\\/([a-z0-9-]+)\\/(\\d{3})$/);
      if (!m2 || !plan.remap[m2[1]]) continue;
      var to = primitive(plan.remap[m2[1]] + "-" + m2[2]);
      if (to) { lv.setValueForMode(modeId, figma.variables.createVariableAlias(to)); report.remapped++; }
    }
  }

  // The roles the theme sets exactly, in the light and dark role variables.
  var themeMode = localCollections["03_Theme-Mode"];
  var modes = ["light", "dark"];
  var found = {};
  if (themeMode) {
    for (var d = 0; d < all.length; d++) {
      var rv = all[d];
      if (rv.variableCollectionId !== themeMode.id) continue;
      for (var mm = 0; mm < modes.length; mm++) {
        var prefix = plan.themeModes[modes[mm]] + "/";
        if (rv.name.indexOf(prefix) !== 0) continue;
        var roleKey = key(rv.name.slice(prefix.length));
        var roles = plan.roles[modes[mm]];
        for (var role in roles) {
          if (key("color/" + role) !== roleKey) continue;
          var target = primitive(roles[role]);
          found[modes[mm] + ":" + role] = true;
          if (target) { rv.setValueForMode(themeMode.modes[0].modeId, figma.variables.createVariableAlias(target)); report.roles++; }
          else report.errors.push("No primitive " + roles[role] + " for " + role + ".");
        }
      }
    }
  }

  // Roles the kit's components never use in a mode aren't local, so there's nothing to set.
  for (var x = 0; x < modes.length; x++) {
    for (var r in plan.roles[modes[x]]) if (!found[modes[x] + ":" + r]) report.missingRoles.push(plan.themeModes[modes[x]] + "/color/" + r.replace(/-/g, "/"));
  }
  return report;
}
`;

/** The use_figma code that themes a Design-Kit copy; run it in that copy. */
export function figmaKitScript(
	plan: KitThemePlan,
	options: { themeOnly?: boolean } = {},
): string {
	const runtime = FIGMA_KIT_RUNTIME.split("\n")
		.map((line) => line.trim())
		.filter((line) => line !== "" && !line.startsWith("//"))
		.join("\n");
	return [
		`// Themes this copy of the KERN 2 Design-Kit as "${plan.name.replaceAll("\n", " ")}", made by kern-ux's create_theme. Its first run makes the kit's library colours local and rebinds every component to them; later runs only change the colours.`,
		`const PLAN = ${JSON.stringify({ ...plan, themeOnly: options.themeOnly === true })};`,
		runtime,
		"return await themeKernKit(PLAN);",
	].join("\n");
}
