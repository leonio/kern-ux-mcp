import { describe, expect, it } from "vitest";

import { buildCreateThemeTool } from "./tool.js";

// biome-ignore lint/suspicious/noExplicitAny: the handler returns the tool's output, checked against its schema below
type Out = Record<string, any>;

const tool = buildCreateThemeTool();

describe("create_theme", () => {
	it("returns ramps, changed roles, checks, CSS and the Figma script", async () => {
		const out = (await tool.handler({
			name: "Bayern",
			primary: "#0080c8",
		})) as Out;
		expect(out.ok).toBe(true);
		expect(out.ramps["bayern-primary"]["500"]).toBe("#0080c8");
		expect(out.anchors).toEqual({ "bayern-primary": "500" });
		expect(out.roles.light["action-default"]).toBe("bayern-primary-550");
		expect(out.checks.failed).toEqual([]);
		expect(out.checks.passed).toBeGreaterThan(50);
		expect(out.css).toContain("--kern-color-action-default");
		expect(out.figma.script).toContain("applyKernTheme(PLAN, COLLECTIONS)");
		expect(out.figma.kitPlugin.code).toMatch(
			/^\(async \(\) => \{\ntry \{\nconst THEME = /,
		);
		expect(JSON.parse(out.figma.kitPlugin.manifest).main).toBe("code.js");
		expect(out.figma.modes).toEqual({
			light: "Bayern-Light",
			dark: "Bayern-Dark",
		});
		expect(out.figma.steps.join("\n")).toMatch(/figma: "replace"/);
		expect(tool.outputSchema?.parse(out)).toBeTruthy();
	});

	it("replaces KERN's modes when asked", async () => {
		const out = (await tool.handler({
			name: "X",
			primary: "#0080c8",
			figma: "replace",
		})) as Out;
		expect(out.figma.modes).toEqual({
			light: "Dachmarke-Light",
			dark: "Dachmarke-Dark",
		});
	});

	it("rejects a colour that isn't #rrggbb", async () => {
		await expect(tool.handler({ name: "X", primary: "blue" })).rejects.toThrow(
			/primary must be a hex colour/,
		);
		await expect(
			tool.handler({ name: "X", primary: "#0080c8", neutral: "#abc" }),
		).rejects.toThrow(/neutral/);
	});
});
