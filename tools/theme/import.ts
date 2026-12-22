/**
 * Writes packages/core/src/ux/theme/kern-colors.generated.ts from KERN's SCSS:
 * the colour ramps with their OKLCH values (primitives/_colors.scss) and the
 * colour roles with the primitive each aliases in light and dark (_theme.scss).
 * Pass the root of an unpacked @kern-ux/native package:
 *
 *   npm pack @kern-ux/native@2.8.2 && tar xzf kern-ux-native-2.8.2.tgz
 *   pnpm theme:import ./package
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseKernColors, renderKernColorsModule } from "./parse.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = "packages/core/src/ux/theme/kern-colors.generated.ts";

const pkg = process.argv[2];
if (!pkg) {
	console.error("Usage: pnpm theme:import <unpacked @kern-ux/native>");
	process.exit(1);
}
const tokens = path.join(pkg, "src/scss/core/tokens");
const manifest = JSON.parse(
	await fs.readFile(path.join(pkg, "package.json"), "utf8"),
) as { name: string; version: string };
const colors = parseKernColors(
	await fs.readFile(path.join(tokens, "primitives/_colors.scss"), "utf8"),
	await fs.readFile(path.join(tokens, "_theme.scss"), "utf8"),
);
await fs.writeFile(
	path.join(ROOT, OUT),
	renderKernColorsModule(colors, `${manifest.name} ${manifest.version}`),
	"utf8",
);
console.log(
	`Wrote ${OUT}: ${Object.keys(colors.ramps).length} ramps, ${Object.keys(colors.roles).length} roles.`,
);
