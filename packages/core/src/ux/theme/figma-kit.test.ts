import { describe, expect, it } from "vitest";

import {
	figmaKitPluginCode,
	figmaKitPluginHowTo,
	figmaKitPluginManifest,
	kitTheme,
} from "./figma-kit.js";
import { createTheme } from "./theme.js";

type Alias = { type: "VARIABLE_ALIAS"; id: string };
type Rgba = { r: number; g: number; b: number; a: number };
type Value = Alias | Rgba;
type Var = {
	id: string;
	name: string;
	remote: boolean;
	resolvedType: string;
	scopes: string[];
	description: string;
	variableCollectionId: string;
	valuesByMode: Record<string, Value>;
	setValueForMode(modeId: string, value: Value): void;
};
type Collection = {
	id: string;
	name: string;
	remote: boolean;
	modes: Array<{ modeId: string; name: string }>;
	variableIds: string[];
	renameMode(modeId: string, name: string): void;
};
type Paint = { type: string; color: Rgba; boundVariables?: { color?: Alias } };
type Node = { name: string; type: string; fills: Paint[]; strokes: Paint[] };

/**
 * A Design-Kit copy as the SH copy showed it on 2026-12-22: no local
 * variables; components bound to the Foundations library, whose 04_Level
 * aliases 03_Theme-Mode, which aliases 01_Fidelity; and a second library
 * collection called 03_Theme-Mode, with an Accent mode.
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
			variableIds: [],
			renameMode(modeId, modeName) {
				const mode = c.modes.find((m) => m.modeId === modeId);
				if (mode) mode.name = modeName;
			},
		};
		collections.push(c);
		return c;
	};
	const makeVar = (name: string, c: Collection, type = "COLOR") => {
		const v: Var = {
			id: id(c.remote ? "rv" : "lv"),
			name,
			remote: c.remote,
			resolvedType: type,
			scopes: ["ALL_SCOPES"],
			description: "",
			variableCollectionId: c.id,
			valuesByMode: {},
			setValueForMode(modeId, value) {
				v.valuesByMode[modeId] = value;
			},
		};
		c.variableIds.push(v.id);
		variables.push(v);
		return v;
	};
	const alias = (v: Var): Alias => ({ type: "VARIABLE_ALIAS", id: v.id });
	const rgb = (r: number, g: number, b: number): Rgba => ({ r, g, b, a: 1 });

	const fidelity = makeCollection("01_Fidelity", ["High", "Low"], true);
	const theme = makeCollection("03_Theme-Mode", ["Light", "Dark"], true);
	const accent = makeCollection(
		"03_Theme-Mode",
		["Light", "Dark", "Accent"],
		true,
	);
	const level = makeCollection(
		"04_Level",
		["Level-0", "Level-1", "Level-2"],
		true,
	);
	const prim = (name: string, value: Rgba) => {
		const v = makeVar(`color/${name}`, fidelity);
		for (const m of fidelity.modes) v.setValueForMode(m.modeId, value);
		return v;
	};
	const db700 = prim("darkblue/700", rgb(0.125, 0.267, 0.667));
	const db800 = prim("darkblue/800", rgb(0.1, 0.2, 0.5));
	const n950 = prim("neutral/950", rgb(0.1, 0.1, 0.15));
	const white = prim("white", rgb(1, 1, 1));
	const role = (c: Collection, name: string, to: Var) => {
		const v = makeVar(`color/${name}`, c);
		for (const m of c.modes) v.setValueForMode(m.modeId, alias(to));
		return v;
	};
	const action = role(theme, "action/default", db700);
	const brand = role(theme, "decorative/brand/default", db800);
	const text = role(theme, "layout/text/default", n950);
	const onDefault = role(theme, "action/on/default", white);
	const accentAction = role(accent, "action/default", db700);
	const contextual = makeVar("color/action/default-contextual", level);
	for (const m of level.modes)
		contextual.setValueForMode(m.modeId, alias(action));

	const node = (name: string, fill: Var, type = "RECTANGLE"): Node => ({
		name,
		type,
		fills: [
			{
				type: "SOLID",
				color: rgb(0, 0, 0),
				boundVariables: { color: alias(fill) },
			},
		],
		strokes: [],
	});
	const pages = [
		{
			name: "Button",
			nodes: [
				node("button-primary", contextual),
				node("label", onDefault, "TEXT"),
			],
		},
		{
			name: "Brand",
			nodes: [
				node("brand bar", brand),
				node("body text", text, "TEXT"),
				node("accent button", accentAction),
				{
					name: "plain",
					type: "RECTANGLE",
					fills: [{ type: "SOLID", color: rgb(1, 0, 0) }],
					strokes: [],
				},
			],
		},
	];
	const figma = {
		mixed: Symbol("mixed"),
		notify: () => {},
		closePlugin: (_message: string) => {},
		loadFontAsync: async () => {},
		root: {
			children: pages.map((p) => ({
				name: p.name,
				loadAsync: async () => {},
				findAll: (f: (n: Node) => boolean) => p.nodes.filter(f),
			})),
		},
		variables: {
			getLocalVariableCollectionsAsync: async () =>
				collections.filter((c) => !c.remote),
			getLocalVariablesAsync: async (type?: string) =>
				variables.filter(
					(v) => !v.remote && (!type || v.resolvedType === type),
				),
			getVariableByIdAsync: async (vid: string) =>
				variables.find((v) => v.id === vid) ?? null,
			getVariableCollectionByIdAsync: async (cid: string) =>
				collections.find((c) => c.id === cid) ?? null,
			createVariableCollection: (name: string) =>
				makeCollection(name, ["Mode 1"], false),
			createVariable: (name: string, c: Collection, type: string) =>
				makeVar(name, c, type),
			createVariableAlias: (v: Var) => alias(v),
			setBoundVariableForPaint: (paint: Paint, _field: string, v: Var) => ({
				...paint,
				boundVariables: { color: alias(v) },
			}),
		},
	};
	return { figma, pages, variables, collections };
}

type Kit = ReturnType<typeof fakeKit>;

/** Runs the plugin's code.js in the fake and waits for it to close. */
async function run(code: string, kit: Kit) {
	let summary = "";
	const logs: string[] = [];
	kit.figma.closePlugin = (message: string) => {
		summary = message;
	};
	new Function("figma", "console", code)(kit.figma, {
		log: (text: string) => logs.push(text),
	});
	for (let i = 0; i < 200 && !summary; i++) {
		await new Promise((resolve) => setTimeout(resolve, 0));
	}
	return {
		summary,
		report: JSON.parse(logs[0] ?? "{}") as {
			collections: number;
			missingRoles: string[];
			errors: string[];
		},
	};
}

/** What a node's fill resolves to, through local aliases: the name at the end. */
function resolve(kit: Kit, n: Node | undefined): string {
	let v = kit.variables.find(
		(x) => x.id === n?.fills[0]?.boundVariables?.color?.id,
	);
	for (let i = 0; i < 10 && v; i++) {
		if (v.remote) return `remote ${v.name}`;
		const value = Object.values(v.valuesByMode)[0];
		if (!value || !("type" in value)) return v.name;
		v = kit.variables.find((x) => x.id === (value as Alias).id);
	}
	return "unresolved";
}

const sh = createTheme({
	name: "Schleswig-Holstein",
	colors: { primary: "#003064", secondary: "#d4004b", neutral: "#a4adb6" },
	brand: "secondary",
});

describe("the Design-Kit plugin", () => {
	it("carries the theme: ramps, the remap and the light roles", () => {
		const t = kitTheme(sh);
		expect(t.primitives).toHaveLength(60);
		expect(t.remap).toEqual({
			darkblue: "schleswig-holstein-primary",
			neutral: "schleswig-holstein-neutral",
		});
		expect(t.roles["action-default"]).toBe("schleswig-holstein-primary-850");
		expect(t.roles["decorative-brand-default"]).toBe(
			"schleswig-holstein-secondary-550",
		);
	});

	it("makes the library colours local, rebinds every page and sets the theme", async () => {
		const kit = fakeKit();
		const { summary, report } = await run(figmaKitPluginCode(sh), kit);
		expect(report.errors).toEqual([]);
		expect(summary).toMatch(
			/^Schleswig-Holstein: 5 colours rebound on 2 pages/,
		);
		const local = kit.collections.filter((c) => !c.remote);
		expect(local.map((c) => c.name).sort()).toEqual([
			"01_Fidelity",
			"03_Theme-Mode",
			"03_Theme-Mode Accent",
			"04_Level",
		]);
		expect(local.every((c) => c.modes.length === 1)).toBe(true);
		const [button, label] = kit.pages[0]?.nodes ?? [];
		const [brandBar, body, accentButton, plain] = kit.pages[1]?.nodes ?? [];
		// SH Blau, exact, for buttons, through 04_Level and 03_Theme-Mode.
		expect(resolve(kit, button)).toBe("color/schleswig-holstein-primary/850");
		// SH Rot, solid, as the brand colour.
		expect(resolve(kit, brandBar)).toBe(
			"color/schleswig-holstein-secondary/550",
		);
		// KERN's greys move to SH Grau's ramp at the same step.
		expect(resolve(kit, body)).toBe("color/schleswig-holstein-neutral/950");
		// The Accent collection's roles are set too.
		expect(resolve(kit, accentButton)).toBe(
			"color/schleswig-holstein-primary/850",
		);
		expect(resolve(kit, label)).toBe("color/white");
		expect(plain?.fills[0]?.boundVariables).toBeUndefined();
	});

	it("takes another theme in the same copy, changing only colours", async () => {
		const kit = fakeKit();
		await run(figmaKitPluginCode(sh), kit);
		const count = kit.variables.length;
		const other = createTheme({
			name: "Schleswig-Holstein",
			colors: { primary: "#0080c8" },
		});
		const { report } = await run(figmaKitPluginCode(other), kit);
		expect(report.errors).toEqual([]);
		expect(report.collections).toBe(0);
		expect(kit.variables.length).toBe(count);
		expect(resolve(kit, kit.pages[0]?.nodes[0])).toBe(
			"color/schleswig-holstein-primary/550",
		);
	});

	it("names the plugin after the Land", () => {
		const manifest = JSON.parse(figmaKitPluginManifest(sh));
		expect(manifest.id).toBe("kern-bundesland-theme-schleswig-holstein");
		expect(manifest.networkAccess).toEqual({ allowedDomains: ["none"] });
		expect(figmaKitPluginHowTo(sh)).toContain("Import plugin from manifest");
	});
});
