import { describe, expect, it } from "vitest";

import { invokeTool } from "../../invoke.js";
import { getCatalog } from "../../mcp/catalog.js";
import {
	FakeFigma,
	FakeInstance,
	type FakeNode,
} from "../../test-support/figma.js";
import { TOOL_EXAMPLES } from "../tool-examples.js";
import {
	type FigmaPlanFile,
	figmaPlanFile,
	importPluginCode,
	importPluginManifest,
} from "./import-plugin.js";
import { planFigmaDesign } from "./plan.js";

const { tools } = getCatalog();

async function planFile(): Promise<FigmaPlanFile> {
	const tool = tools.find((t) => t.name === "render_page");
	if (!tool) throw new Error("No render_page");
	const example = TOOL_EXAMPLES.render_page?.[0]?.input ?? {};
	const { html } = (await invokeTool(tool, example)) as { html: string };
	const { plan, components } = planFigmaDesign(html);
	return figmaPlanFile(plan, components);
}

type Report = {
	screenId: string | null;
	instances: number;
	found: number;
	wanted: number;
	missing: string[];
	warnings: string[];
	errors: string[];
};

/**
 * Runs code.js the way Figma runs a plugin, in a fake Figma whose kit is the
 * file's own components, then clicks Build with the given text.
 */
async function runPlugin(
	sample: FigmaPlanFile,
	text?: string,
	options: { without?: string[] } = {},
) {
	const figma = new FakeFigma();
	const kit = [...figma.kit.entries()]
		.filter(([name]) => !options.without?.includes(name))
		.map(([, node]) => node);
	const toUi: Array<{ type: string; text?: string; report?: Report }> = [];
	let onmessage: ((msg: unknown) => Promise<void>) | undefined;
	const notes: string[] = [];
	const plugin = Object.assign(figma, {
		root: {
			findAllWithCriteria: ({ types }: { types: string[] }) =>
				kit.filter((node) => types.includes(node.type)),
		},
		loadAllPagesAsync: async () => {},
		getNodeByIdAsync: async (id: string) => figma.nodes.get(id) ?? null,
		viewport: { scrollAndZoomIntoView: () => {} },
		showUI: () => {},
		notify: (note: string) => notes.push(note),
		ui: {
			postMessage: (msg: { type: string }) => toUi.push(msg),
			set onmessage(handler: (msg: unknown) => Promise<void>) {
				onmessage = handler;
			},
		},
	});
	Object.defineProperty(plugin.currentPage, "selection", {
		value: [],
		writable: true,
	});

	new Function("figma", "__html__", importPluginCode(sample))(plugin, "");
	const shown = toUi.find((m) => m.type === "sample")?.text ?? "";
	await onmessage?.({ type: "build", text: text ?? shown });
	const report = toUi.find((m) => m.type === "report")?.report as Report;
	return { figma, report, notes, shown };
}

describe("the KERN Import plugin", () => {
	it("declares a UI and no network access", () => {
		const manifest = JSON.parse(importPluginManifest());
		expect(manifest).toMatchObject({
			main: "code.js",
			ui: "ui.html",
			networkAccess: { allowedDomains: ["none"] },
		});
	});

	it("builds the sample from the file's own kit components, with no keys", async () => {
		const sample = await planFile();
		const { figma, report, notes, shown } = await runPlugin(sample);

		expect(JSON.parse(shown)).toEqual(sample);
		expect(report.errors).toEqual([]);
		expect(report.missing).toEqual([]);
		expect(report.found).toBe(sample.components.length);
		expect(report.instances).toBeGreaterThan(5);
		const screen = figma.nodes.get(report.screenId ?? "") as FakeNode;
		expect(screen.name).toBe(sample.plan.name);
		expect(
			screen.findAll((node) => node instanceof FakeInstance).length,
		).toBeGreaterThan(5);
		expect(notes[0]).toMatch(/kit instances placed/);
	});

	it("draws a component the file lacks as a placeholder and names it", async () => {
		const sample = await planFile();
		const absent = sample.components[0] ?? "";
		const { report } = await runPlugin(sample, undefined, {
			without: [absent],
		});

		expect(report.missing).toEqual([absent]);
		expect(report.found).toBe(sample.components.length - 1);
	});

	it("refuses text that isn't a plan", async () => {
		const sample = await planFile();
		const { report } = await runPlugin(sample, '{"hello": 1}');

		expect(report.errors[0]).toMatch(/isn't a kern-figma-plan/);
	});

	it("finds the components from the plan when the file lists none", async () => {
		const sample = await planFile();
		const { report } = await runPlugin(
			sample,
			JSON.stringify({ ...sample, components: [] }),
		);

		expect(report.wanted).toBe(sample.components.length);
		expect(report.missing).toEqual([]);
	});
});
