import { describe, expect, it } from "vitest";

import {
	FIGMA_COLLECTIONS,
	FIGMA_THEME_RUNTIME,
	figmaPrimitiveName,
	figmaThemePlan,
	figmaThemeScript,
} from "./figma.js";
import { createTheme } from "./theme.js";

type Value = unknown;
type FakeVariable = {
	id: string;
	name: string;
	variableCollectionId: string;
	valuesByMode: Record<string, Value>;
	setValueForMode(modeId: string, value: Value): void;
};
type FakeCollection = {
	id: string;
	name: string;
	modes: Array<{ modeId: string; name: string }>;
	defaultModeId: string;
	addMode(name: string): string;
};

/** A Foundations copy as F9 describes it, with a few of its variables. */
function fakeFoundations(options: { modes?: boolean } = {}) {
	let next = 0;
	const id = (prefix: string) => `${prefix}${++next}`;
	const variables: FakeVariable[] = [];
	const collection = (name: string, modes: string[]): FakeCollection => {
		const c: FakeCollection = {
			id: id("c"),
			name,
			modes: modes.map((m) => ({ modeId: id("m"), name: m })),
			defaultModeId: "",
			addMode(modeName: string) {
				if (options.modes === false) throw new Error("Limited to 1 mode");
				const modeId = id("m");
				c.modes.push({ modeId, name: modeName });
				return modeId;
			},
		};
		c.defaultModeId = c.modes[0]?.modeId as string;
		return c;
	};
	const fidelity = collection("01_Fidelity", ["High", "Low"]);
	const theme = collection("03_Theme-Mode", [
		"Dachmarke-Light",
		"Dachmarke-Dark",
	]);
	const variable = (name: string, c: FakeCollection): FakeVariable => {
		const v: FakeVariable = {
			id: id("v"),
			name,
			variableCollectionId: c.id,
			valuesByMode: {},
			setValueForMode(modeId, value) {
				v.valuesByMode[modeId] = value;
			},
		};
		variables.push(v);
		return v;
	};
	const darkblue = variable("color/darkblue/700", fidelity);
	const neutral = variable("color/neutral/700", fidelity);
	for (const role of [
		"action/default",
		"decorative/brand/default",
		"layout/text/default",
	]) {
		const v = variable(`color/${role}`, theme);
		for (const mode of theme.modes) {
			v.setValueForMode(mode.modeId, {
				type: "VARIABLE_ALIAS",
				id: role === "action/default" ? darkblue.id : neutral.id,
			});
		}
	}
	const figma = {
		variables: {
			getLocalVariableCollectionsAsync: async () => [fidelity, theme],
			getLocalVariablesAsync: async () => variables,
			createVariable: (name: string, c: FakeCollection) => variable(name, c),
			createVariableAlias: (v: FakeVariable) => ({
				type: "VARIABLE_ALIAS",
				id: v.id,
			}),
		},
	};
	return { figma, fidelity, theme, variables };
}

async function run(script: string, figma: unknown) {
	const body = `return (async () => {\n${script}\n})();`;
	return (await new Function("figma", body)(figma)) as {
		created: number;
		aliased: number;
		modes: Record<string, string>;
		missing: string[];
		errors: string[];
	};
}

const theme = createTheme({ name: "Bayern", colors: { primary: "#0080c8" } });

describe("figma theme", () => {
	it("names primitives as the Foundations do", () => {
		expect(figmaPrimitiveName("bayern-primary-700")).toBe(
			"color/bayern-primary/700",
		);
		expect(figmaPrimitiveName("white")).toBe("color/white");
	});

	it("plans the ramps, greyscale for low fidelity, and the changed roles", () => {
		const plan = figmaThemePlan(theme, "add");
		expect(plan.primitives).toHaveLength(20);
		const low = plan.primitives[0]?.low;
		expect(low?.r).toBeCloseTo(low?.g ?? -1, 2);
		expect(plan.roles.light["action-default"]).toBe("bayern-primary-550");
		expect(plan.modes).toEqual({ light: "Bayern-Light", dark: "Bayern-Dark" });
		expect(figmaThemePlan(theme, "replace").modes).toEqual(
			FIGMA_COLLECTIONS.kern,
		);
	});

	it("adds the theme's modes and aliases the roles to its primitives", async () => {
		const file = fakeFoundations();
		const report = await run(
			figmaThemeScript(figmaThemePlan(theme, "add")),
			file.figma,
		);
		expect(report.errors).toEqual([]);
		expect(report.created).toBe(20);
		expect(report.modes).toEqual({
			light: "Bayern-Light",
			dark: "Bayern-Dark",
		});
		expect(file.theme.modes.map((m) => m.name)).toContain("Bayern-Dark");
		const action = file.variables.find(
			(v) => v.name === "color/action/default",
		);
		const light = file.theme.modes.find((m) => m.name === "Bayern-Light")
			?.modeId as string;
		const target = file.variables.find(
			(v) => v.name === "color/bayern-primary/550",
		);
		expect(action?.valuesByMode[light]).toEqual({
			type: "VARIABLE_ALIAS",
			id: target?.id,
		});
		// Copied from Dachmarke, untouched by the theme.
		const text = file.variables.find(
			(v) => v.name === "color/layout/text/default",
		);
		expect(text?.valuesByMode[light]).toBeDefined();
		// Dachmarke keeps KERN's dark blue.
		const kernLight = file.theme.modes[0]?.modeId as string;
		const darkblue = file.variables.find(
			(v) => v.name === "color/darkblue/700",
		);
		expect(action?.valuesByMode[kernLight]).toEqual({
			type: "VARIABLE_ALIAS",
			id: darkblue?.id,
		});
	});

	it("says to replace when the plan has no modes", async () => {
		const file = fakeFoundations({ modes: false });
		const report = await run(
			figmaThemeScript(figmaThemePlan(theme, "add")),
			file.figma,
		);
		expect(report.errors.join("\n")).toMatch(/how: replace/);
	});

	it("replaces Dachmarke's modes, and runs again without duplicates", async () => {
		const file = fakeFoundations({ modes: false });
		const script = figmaThemeScript(figmaThemePlan(theme, "replace"));
		await run(script, file.figma);
		const again = await run(script, file.figma);
		expect(again.errors).toEqual([]);
		expect(again.created).toBe(0);
		expect(
			file.variables.filter((v) => v.name === "color/bayern-primary/550"),
		).toHaveLength(1);
		const action = file.variables.find(
			(v) => v.name === "color/action/default",
		);
		const target = file.variables.find(
			(v) => v.name === "color/bayern-primary/550",
		);
		expect(action?.valuesByMode[file.theme.modes[0]?.modeId as string]).toEqual(
			{
				type: "VARIABLE_ALIAS",
				id: target?.id,
			},
		);
	});

	it("refuses a file without the Foundations' collections", async () => {
		const report = await run(figmaThemeScript(figmaThemePlan(theme, "add")), {
			variables: { getLocalVariableCollectionsAsync: async () => [] },
		});
		expect(report.errors[0]).toMatch(/KERN 2 Foundations/);
	});

	it("is plain ES2017 without template literals", () => {
		expect(FIGMA_THEME_RUNTIME).not.toContain("`");
		expect(FIGMA_THEME_RUNTIME).not.toMatch(/=>/);
	});
});
