import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { THEME_PRESETS } from "../../packages/core/src/ux/theme/presets.js";
import { createTheme } from "../../packages/core/src/ux/theme/theme.js";
import { presetFiles } from "./presets.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

describe("theme presets", () => {
	it.each(THEME_PRESETS.map((p) => [p.name, p] as const))(
		"%s names its source and passes every check",
		(_name, preset) => {
			expect(preset.source).toMatch(/\d{4}/);
			const theme = createTheme(preset);
			expect(theme.checks.filter((c) => !c.ok)).toEqual([]);
		},
	);

	it("keeps SH Rot a solid tone and SH Blau the action colour", () => {
		const sh = createTheme(
			THEME_PRESETS.find((p) => p.name === "Schleswig-Holstein") as never,
		);
		expect(sh.roles.light["decorative-brand-default"]).toBe(
			"schleswig-holstein-secondary-550",
		);
		expect(sh.ramps.secondary?.anchor).toBe("550");
		expect(sh.roles.dark["decorative-brand-default"]).toBe(
			"schleswig-holstein-secondary-550",
		);
		expect(sh.roles.light["action-default"]).toBe(
			`schleswig-holstein-primary-${sh.ramps.primary?.anchor}`,
		);
	});

	it("has its files in themes/ as pnpm theme:presets writes them", async () => {
		for (const [file, text] of presetFiles()) {
			const onDisk = await fs
				.readFile(path.join(ROOT, file), "utf8")
				.catch(() => "");
			expect(onDisk, `${file} is stale: run pnpm theme:presets`).toBe(text);
		}
	});
});
