import { describe, expect, it } from "vitest";

import {
	FIGMA_KIT_RUNTIME,
	figmaKitScript,
	kitThemePlan,
} from "./figma-kit.js";
import { createTheme } from "./theme.js";

type Alias = { type: "VARIABLE_ALIAS"; id: string };
type Rgba = { r: number; g: number; b: number; a: number };
type Value = Alias | Rgba;
type Var = {
	id: string;
	name: string;
	remote: boolean;
	variableCollectionId: string;
	valuesByMode: Record<string, Value>;
	setValueForMode(modeId: string, value: Value): void;
};
type Collection = {
	id: string;
	name: string;
	remote: boolean;
	modes: Array<{ modeId: string; name: string }>;
	defaultModeId: string;
};
type Paint = { type: string; color: Rgba; boundVariables?: { color?: Alias } };
type Node = {
	name: string;
	type: string;
	fills: Paint[];
	strokes: Paint[];
	resolvedVariableModes: Record<string, string>;
};

/**
 * A Design-Kit copy as F8 and F9 describe it: no local variables, components
 * bound to the Foundations library's 04_Level, aliasing 03_Theme-Mode,
 * aliasing 01_Fidelity.
 */
function fakeKit() {
	let next = 0;
	const id = (p: string) => `${p}${++next}`;
	const variables: Var[] = [];
	const collections: Collection[] = [];
	const makeCollection = (name: string, modes: string[], remote: boolean) => {
		const c: Collection = {
			id: id(remote ? "rc" : "lc"),
			name,
			remote,
			modes: modes.map((m) => ({ modeId: id("m"), name: m })),
			defaultModeId: "",
		};
		c.defaultModeId = c.modes[0]?.modeId as string;
		collections.push(c);
		return c;
	};
	const makeVar = (name: string, c: Collection) => {
		const v: Var = {
			id: id(c.remote ? "rv" : "lv"),
			name,
			remote: c.remote,
			variableCollectionId: c.id,
			valuesByMode: {},
			setValueForMode(modeId, value) {
				v.valuesByMode[modeId] = value;
			},
		};
		variables.push(v);
		return v;
	};
	const alias = (v: Var): Alias => ({ type: "VARIABLE_ALIAS", id: v.id });
	const mode = (c: Collection, name: string) =>
		c.modes.find((m) => m.name === name)?.modeId as string;

	const fidelity = makeCollection("01_Fidelity", ["High", "Low"], true);
	const themeMode = makeCollection(
		"03_Theme-Mode",
		["Dachmarke-Light", "Dachmarke-Dark"],
		true,
	);
	const level = makeCollection(
		"04_Level",
		["Level-0", "Level-1", "Level-2"],
		true,
	);
	const rgb = (r: number, g: number, b: number): Rgba => ({ r, g, b, a: 1 });
	const prim = (name: string, high: Rgba) => {
		const v = makeVar(`color/${name}`, fidelity);
		v.setValueForMode(mode(fidelity, "High"), high);
		v.setValueForMode(mode(fidelity, "Low"), rgb(0.5, 0.5, 0.5));
		return v;
	};
	const db700 = prim("darkblue/700", rgb(0.125, 0.267, 0.667));
	const db300 = prim("darkblue/300", rgb(0.6, 0.7, 0.9));
	const db800 = prim("darkblue/800", rgb(0.1, 0.2, 0.5));
	const white = prim("white", rgb(1, 1, 1));
	const role = (name: string, light: Var, dark: Var) => {
		const v = makeVar(`color/${name}`, themeMode);
		v.setValueForMode(mode(themeMode, "Dachmarke-Light"), alias(light));
		v.setValueForMode(mode(themeMode, "Dachmarke-Dark"), alias(dark));
		return v;
	};
	const action = role("action/default", db700, db300);
	const brand = role("decorative/brand/default", db800, db300);
	const onDefault = role("action/on/default", white, white);
	const contextual = makeVar("color/action/default-contextual", level);
	for (const m of level.modes)
		contextual.setValueForMode(m.modeId, alias(action));

	const node = (
		name: string,
		fill: Var,
		extra: Record<string, string> = {},
	): Node => ({
		name,
		type: "RECTANGLE",
		fills: [
			{
				type: "SOLID",
				color: rgb(0, 0, 0),
				boundVariables: { color: alias(fill) },
			},
		],
		strokes: [],
		resolvedVariableModes: {
			[level.id]: mode(level, "Level-0"),
			[themeMode.id]: mode(themeMode, "Dachmarke-Light"),
			[fidelity.id]: mode(fidelity, "High"),
			...extra,
		},
	});
	const nodes: Node[] = [
		node("button-primary", contextual),
		node("button-primary in Level-1", contextual, {
			[level.id]: mode(level, "Level-1"),
		}),
		node("button-primary dark", contextual, {
			[themeMode.id]: mode(themeMode, "Dachmarke-Dark"),
		}),
		node("brand bar", brand),
		node("label", onDefault),
		{
			name: "plain",
			type: "RECTANGLE",
			fills: [{ type: "SOLID", color: rgb(1, 0, 0) }],
			strokes: [],
			resolvedVariableModes: {},
		},
	];

	const figma = {
		root: { findAll: (f: (n: Node) => boolean) => nodes.filter(f) },
		loadAllPagesAsync: async () => {},
		variables: {
			getLocalVariableCollectionsAsync: async () =>
				collections.filter((c) => !c.remote),
			getLocalVariablesAsync: async () => variables.filter((v) => !v.remote),
			getVariableByIdAsync: async (vid: string) =>
				variables.find((v) => v.id === vid) ?? null,
			getVariableCollectionByIdAsync: async (cid: string) =>
				collections.find((c) => c.id === cid) ?? null,
			createVariableCollection: (name: string) =>
				makeCollection(name, ["Mode 1"], false),
			createVariable: (name: string, c: Collection) => makeVar(name, c),
			createVariableAlias: (v: Var) => alias(v),
			setBoundVariableForPaint: (paint: Paint, _field: string, v: Var) => ({
				...paint,
				boundVariables: { color: alias(v) },
			}),
		},
	};
	return { figma, nodes, variables, collections };
}

type Report = {
	rebound: number;
	localized: number;
	remapped: number;
	roles: number;
	primitives: number;
	missingRoles: string[];
	errors: string[];
};

async function run(script: string, figma: unknown): Promise<Report> {
	return (await new Function(
		"figma",
		`return (async () => {\n${script}\n})();`,
	)(figma)) as Report;
}

/** What a node's fill resolves to, through local aliases, as the variable name at the end. */
function resolve(kit: ReturnType<typeof fakeKit>, n: Node): string {
	let v = kit.variables.find(
		(x) => x.id === n.fills[0]?.boundVariables?.color?.id,
	);
	for (let i = 0; i < 10 && v; i++) {
		const value = Object.values(v.valuesByMode)[0];
		if (!value || !("type" in value)) return v.name;
		v = kit.variables.find((x) => x.id === (value as Alias).id);
	}
	return "unresolved";
}

const theme = createTheme({ name: "Bayern", colors: { primary: "#0080c8" } });

describe("theming a Design-Kit copy", () => {
	it("plans a remap of KERN's dark blue onto the theme's ramp", () => {
		const plan = kitThemePlan(theme);
		expect(plan.remap).toEqual({ darkblue: "bayern-primary" });
		expect(plan.roles.light["action-default"]).toBe("bayern-primary-550");
		expect(plan.primitives).toHaveLength(20);
	});

	it("rebinds every component to local variables, per mode, and themes them", async () => {
		const kit = fakeKit();
		const report = await run(figmaKitScript(kitThemePlan(theme)), kit.figma);
		expect(report.errors).toEqual([]);
		expect(report.rebound).toBe(5);
		expect(
			kit.variables
				.filter((v) => !v.remote)
				.every((v) => Object.keys(v.valuesByMode).length === 1),
		).toBe(true);
		const [button, inLevel1, dark, brandBar, label] = kit.nodes as Node[];
		// The action colour at the brand's nearest passing step, in light and dark.
		expect(resolve(kit, button as Node)).toBe("High/color/bayern-primary/550");
		expect(resolve(kit, inLevel1 as Node)).toBe(
			"High/color/bayern-primary/550",
		);
		expect(resolve(kit, dark as Node)).toMatch(
			/^High\/color\/bayern-primary\/\d{3}$/,
		);
		// The brand colour, exact, where KERN had its dark blue.
		expect(resolve(kit, brandBar as Node)).toBe(
			"High/color/bayern-primary/500",
		);
		// What the theme doesn't touch stays KERN's.
		expect(resolve(kit, label as Node)).toBe("High/color/white");
		// Each library mode is a group of its own.
		const names = kit.variables.filter((v) => !v.remote).map((v) => v.name);
		expect(names).toContain("Level-1/color/action/default-contextual");
		expect(names).toContain("Dachmarke-Dark/color/action/default");
	});

	it("takes the next Land with only new values", async () => {
		const kit = fakeKit();
		await run(figmaKitScript(kitThemePlan(theme)), kit.figma);
		const count = kit.variables.length;
		const rot = createTheme({ name: "Bayern", colors: { primary: "#e30613" } });
		const report = await run(
			figmaKitScript(kitThemePlan(rot), { themeOnly: true }),
			kit.figma,
		);
		expect(report.errors).toEqual([]);
		expect(report.rebound).toBe(0);
		expect(kit.variables.length).toBe(count);
		expect(resolve(kit, kit.nodes[0] as Node)).toMatch(
			/^High\/color\/bayern-primary\/\d{3}$/,
		);
		const primitive = kit.variables.find(
			(v) => v.name === "High/color/bayern-primary/550",
		);
		expect(Object.values(primitive?.valuesByMode ?? {})[0]).toMatchObject({
			r: expect.any(Number),
		});
	});

	it("is plain ES2017 without template literals", () => {
		expect(FIGMA_KIT_RUNTIME).not.toContain("`");
		expect(FIGMA_KIT_RUNTIME).not.toMatch(/=>/);
	});
});
