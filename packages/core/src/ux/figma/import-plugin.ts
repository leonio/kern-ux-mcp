/**
 * The KERN Import plugin: a Figma development plugin that builds a screen
 * plan (plan.ts) from the kit's own components in a copy of the KERN 2
 * Design-Kit. It runs the same runtime as plan_figma_design's use_figma
 * script, but finds each component in the file by its name instead of by a
 * key from search_design_system, so it needs no Figma MCP calls and works on
 * the Starter plan. A themed kit copy colours the screen through its
 * variables: nothing here sets a colour.
 */
import { FIGMA_KIT } from "./kit.js";
import type { FigmaPlan } from "./plan.js";
import { FIGMA_RUNTIME } from "./runtime.js";

/** What the plugin takes: a plan and the kit components it places. */
export type FigmaPlanFile = {
	format: "kern-figma-plan";
	kit: { name: string; version: string };
	components: string[];
	plan: FigmaPlan;
};

export function figmaPlanFile(
	plan: FigmaPlan,
	components: readonly string[],
): FigmaPlanFile {
	return {
		format: "kern-figma-plan",
		kit: { ...FIGMA_KIT },
		components: [...components],
		plan,
	};
}

/** The plugin's manifest.json. */
export function importPluginManifest(): string {
	return `${JSON.stringify(
		{
			name: "KERN Import",
			id: "kern-import",
			api: "1.0.0",
			main: "code.js",
			ui: "ui.html",
			editorType: ["figma"],
			documentAccess: "dynamic-page",
			networkAccess: { allowedDomains: ["none"] },
		},
		null,
		2,
	)}\n`;
}

/**
 * The plugin's code.js. It finds the kit's components in the file (local
 * ones on every page, then library ones used on the current page), builds
 * the plan with buildKernScreen and reports back to the UI.
 */
export function importPluginCode(sample: FigmaPlanFile): string {
	return [
		"// KERN Import: builds a kern-figma-plan from the KERN 2 Design-Kit's components in this file. Made by kern-ux.",
		`var SAMPLE = ${JSON.stringify(sample)};`,
		FIGMA_RUNTIME.trim(),
		PLUGIN_SHELL.trim(),
		"",
	].join("\n");
}

const PLUGIN_SHELL = `
// Kit component names in a plan: each instance's component and swap targets.
function planComponents(file) {
  if (file.components && file.components.length) return file.components;
  var names = [];
  function add(name) { if (typeof name === "string" && names.indexOf(name) < 0) names.push(name); }
  function walk(value) {
    if (Array.isArray(value)) { value.forEach(walk); return; }
    if (!value || typeof value !== "object") return;
    Object.keys(value).forEach(function (key) {
      if (key === "component") add(value[key]);
      else if (key === "swaps") Object.keys(value[key]).forEach(function (k) { add(value[key][k]); });
      else walk(value[key]);
    });
  }
  walk(file.plan);
  return names;
}

// The kit's components in this file, by name: a component set, or a component outside a set.
async function findKit(names) {
  var found = {};
  var duplicates = [];
  await figma.loadAllPagesAsync();
  var nodes = figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] });
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    if (node.type === "COMPONENT" && node.parent && node.parent.type === "COMPONENT_SET") continue;
    if (names.indexOf(node.name) < 0) continue;
    if (found[node.name]) { if (duplicates.indexOf(node.name) < 0) duplicates.push(node.name); continue; }
    found[node.name] = node;
  }
  // A file that links the kit as a library: take the components its instances on this page use.
  var missing = names.filter(function (name) { return !found[name]; });
  if (missing.length > 0) {
    var instances = figma.currentPage.findAllWithCriteria({ types: ["INSTANCE"] });
    for (var j = 0; j < instances.length && missing.length > 0; j++) {
      var main = await instances[j].getMainComponentAsync();
      if (!main) continue;
      var owner = main.parent && main.parent.type === "COMPONENT_SET" ? main.parent : main;
      var at = missing.indexOf(owner.name);
      if (at < 0) continue;
      found[owner.name] = owner;
      missing.splice(at, 1);
    }
  }
  return { found: found, duplicates: duplicates };
}

async function importPlan(text) {
  var file;
  try {
    file = JSON.parse(text);
  } catch (error) {
    return { errors: ["That isn't JSON: " + message(error)] };
  }
  if (!file || file.format !== "kern-figma-plan" || !file.plan) {
    return { errors: ["That isn't a kern-figma-plan: paste the plan file the KERN UX server makes."] };
  }
  var names = planComponents(file);
  var kit = await findKit(names);
  var report = await buildKernScreen(file.plan, kit.found);
  kit.duplicates.forEach(function (name) {
    report.warnings.push("The file has more than one component " + name + ": the first was used.");
  });
  report.found = Object.keys(kit.found).length;
  report.wanted = names.length;
  var screen = report.screenId ? await figma.getNodeByIdAsync(report.screenId) : null;
  if (screen) {
    figma.currentPage.selection = [screen];
    figma.viewport.scrollAndZoomIntoView([screen]);
  }
  return report;
}

function message(error) {
  return error && error.message ? error.message : String(error);
}

figma.showUI(__html__, { width: 440, height: 560, title: "KERN Import" });
figma.ui.postMessage({ type: "sample", text: JSON.stringify(SAMPLE, null, 2) });
figma.ui.onmessage = async function (msg) {
  if (!msg || msg.type !== "build") return;
  var report;
  try {
    report = await importPlan(msg.text);
  } catch (error) {
    report = { errors: [message(error)] };
  }
  figma.ui.postMessage({ type: "report", report: report });
  var problems = (report.errors || []).length + (report.missing || []).length;
  figma.notify(problems === 0 ? "KERN Import: " + report.instances + " kit instances placed." : "KERN Import finished with problems: see the plugin window.", { error: problems > 0 });
};
`;

/** The plugin's ui.html: the plan to build, and what happened. */
export function importPluginUi(): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  body { font: 12px/1.4 Inter, system-ui, sans-serif; margin: 0; padding: 12px; color: #1e1e1e; }
  textarea { width: 100%; box-sizing: border-box; height: 300px; font: 11px/1.3 ui-monospace, monospace; }
  button { margin: 8px 0; padding: 6px 12px; font: inherit; background: #0d99ff; color: #fff; border: 0; border-radius: 6px; cursor: pointer; }
  button:disabled { opacity: .5; }
  pre { white-space: pre-wrap; background: #f5f5f5; padding: 8px; border-radius: 6px; max-height: 150px; overflow: auto; margin: 0; }
  .bad { color: #b00020; }
</style>
</head>
<body>
<p>Paste a KERN screen plan, or build the sample. Each screen is built from this file's KERN 2 Design-Kit components, and a screen of the same name is replaced.</p>
<textarea id="plan" spellcheck="false"></textarea>
<button id="build">Build screen</button>
<pre id="report">Nothing built yet.</pre>
<script>
  var plan = document.getElementById("plan");
  var button = document.getElementById("build");
  var out = document.getElementById("report");
  button.onclick = function () {
    button.disabled = true;
    out.className = "";
    out.textContent = "Building…";
    parent.postMessage({ pluginMessage: { type: "build", text: plan.value } }, "*");
  };
  onmessage = function (event) {
    var msg = event.data.pluginMessage;
    if (!msg) return;
    if (msg.type === "sample" && !plan.value) plan.value = msg.text;
    if (msg.type === "report") {
      button.disabled = false;
      var r = msg.report;
      var lines = [];
      if (r.instances !== undefined) lines.push(r.instances + " kit instances placed; " + r.found + " of " + r.wanted + " kit components found in this file.");
      if (r.missing && r.missing.length) lines.push("Not in this file (drawn as red boxes): " + r.missing.join(", "));
      (r.errors || []).forEach(function (e) { lines.push("Error: " + e); });
      (r.warnings || []).forEach(function (w) { lines.push("Note: " + w); });
      out.className = (r.errors || []).length || (r.missing || []).length ? "bad" : "";
      out.textContent = lines.join("\\n");
    }
  };
</script>
</body>
</html>
`;
}

/** How a designer runs it, for the plugin's folder. */
export function importPluginHowTo(sampleName: string): string {
	return [
		"# Run KERN Import in Figma",
		"",
		"Builds a KERN screen from the KERN 2 Design-Kit's own components. Needs the Figma desktop app (development plugins can't be imported in the browser). Works on the free Starter plan and makes no Figma MCP calls.",
		"",
		"1. Download this folder (manifest.json, code.js and ui.html).",
		"2. Open your themed copy of the KERN 2 Design-Kit in the Figma desktop app, and go to an empty page (or make one).",
		"3. Menu: Plugins → Development → Import plugin from manifest…, and pick manifest.json.",
		"4. Run it: Plugins → Development → KERN Import.",
		`5. The window holds a sample screen, "${sampleName}". Click Build screen.`,
		"6. Read the report under the button, and look at the screen it selects.",
		"",
		"What to expect:",
		"",
		"- The screen is made of instances of the kit's components, so it takes the copy's theme colours with it. Run the Bundesland theme plugin first if the copy isn't themed yet.",
		`- Content inside cards, fieldsets and grid columns is built on a second frame, "${sampleName} / slots", and swapped into the instances, as the kit's slots work.`,
		"- A component the file doesn't have is drawn as a red dashed box, and the report names it.",
		"- Running it again replaces the screen of the same name.",
		"",
		"To build another screen, paste its plan (a kern-figma-plan JSON file) into the window instead of the sample.",
		"",
	].join("\n");
}
