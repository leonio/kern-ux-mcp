/**
 * Writes figma/kern-import/, the KERN Import development plugin, with a sample
 * screen; or, given a render_page input file, prints that screen's plan for
 * the plugin to stdout.
 *
 *   pnpm figma:import-plugin
 *   pnpm figma:plan screen.json > screen.plan.json
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { invokeTool } from "../../packages/core/src/invoke.js";
import { getCatalog } from "../../packages/core/src/mcp/catalog.js";
import {
	type FigmaPlanFile,
	figmaPlanFile,
	importPluginCode,
	importPluginHowTo,
	importPluginManifest,
	importPluginUi,
} from "../../packages/core/src/ux/figma/import-plugin.js";
import { planFigmaDesign } from "../../packages/core/src/ux/figma/plan.js";
import { SAMPLE_SCREEN } from "./sample-screen.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DIR = "figma/kern-import";

/** A render_page input as a plan file for the plugin. */
export async function planFromPage(
	input: Record<string, unknown>,
	device?: "desktop" | "mobile",
): Promise<FigmaPlanFile> {
	const tool = getCatalog().tools.find((t) => t.name === "render_page");
	if (!tool) throw new Error("No render_page tool.");
	const result = (await invokeTool(tool, input)) as { html?: string };
	if (!result.html) {
		throw new Error(`render_page refused the input: ${JSON.stringify(result)}`);
	}
	const { plan, components, unmapped } = planFigmaDesign(result.html, {
		device,
	});
	if (unmapped.length > 0) {
		console.error(
			`No kit component, drawn as placeholders: ${unmapped.join(", ")}`,
		);
	}
	return figmaPlanFile(plan, components);
}

/** The plugin's files, by path from the repo's root. */
export async function importPluginFiles(): Promise<Map<string, string>> {
	const sample = await planFromPage(SAMPLE_SCREEN);
	return new Map([
		[`${DIR}/manifest.json`, importPluginManifest()],
		[`${DIR}/code.js`, importPluginCode(sample)],
		[`${DIR}/ui.html`, importPluginUi()],
		[`${DIR}/HOW-TO-RUN.md`, importPluginHowTo(sample.plan.name)],
		[`${DIR}/sample.plan.json`, `${JSON.stringify(sample, null, 2)}\n`],
	]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [flag, file] = process.argv.slice(2);
	if (flag === "--plan") {
		if (!file)
			throw new Error("Usage: pnpm figma:plan <render_page input.json>");
		const input = JSON.parse(await fs.readFile(file, "utf8"));
		console.log(JSON.stringify(await planFromPage(input), null, 2));
	} else {
		for (const [name, text] of await importPluginFiles()) {
			await fs.mkdir(path.dirname(path.join(ROOT, name)), { recursive: true });
			await fs.writeFile(path.join(ROOT, name), text, "utf8");
		}
		console.log(`Wrote ${DIR}/.`);
	}
}
