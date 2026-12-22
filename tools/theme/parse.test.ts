import { describe, expect, it } from "vitest";

import { KERN_COLORS } from "../../packages/core/src/ux/theme/kern-colors.generated.js";
import { parseKernColors, renderKernColorsModule } from "./parse.js";

const COLORS = `:root {
    /* darkblue */
    --kern-color-darkblue-700: oklch(42.84% 0.1689 265.02);
    --kern-color-neutral-050: oklch(95.00% 0 none);
    --kern-color-black: oklch(0% 0 0);
    --kern-color-white: oklch(100% 0 0);
    --kern-color-brand-colorpalette-1-025: oklch(96.37% 0.0120 286.17);
}`;
const THEME = `@mixin light-colors {
    --kern-color-action-default: var(--kern-color-darkblue-700);
    --kern-color-action-on-default: var(--kern-color-white);
    --kern-color-action-state-opacity-hover: 92%; // INFO: Excluded from Theming
    --kern-color-action-state-indicator-default: var(--kern-color-action-default);
}
@mixin dark-colors {
    --kern-color-action-default: var(--kern-color-neutral-050);
    --kern-color-action-on-default: var(--kern-color-black);
}
// @mixin accent-light-colors {
//     --kern-color-action-default: var(--kern-color-red-700);
// }`;

describe("parseKernColors", () => {
	const colors = parseKernColors(COLORS, THEME);

	it("reads the ramps, skipping KERN's brand placeholders", () => {
		expect(colors.ramps).toEqual({
			darkblue: { "700": [0.4284, 0.1689, 265.02] },
			neutral: { "050": [0.95, 0, 0] },
		});
		expect(colors.fixed).toEqual({ black: [0, 0, 0], white: [1, 0, 0] });
	});

	it("reads the roles that alias a primitive in both modes", () => {
		expect(colors.roles).toEqual({
			"action-default": { light: "darkblue-700", dark: "neutral-050" },
			"action-on-default": { light: "white", dark: "black" },
		});
	});

	it("renders a module with the steps in order", () => {
		const text = renderKernColorsModule(colors, "test 1.0");
		expect(text).toContain('export const KERN_COLORS_SOURCE = "test 1.0";');
		expect(text).toContain('"700": [0.4284, 0.1689, 265.02],');
	});

	it("matches the checked-in data's shape", () => {
		expect(Object.keys(KERN_COLORS.ramps)).toHaveLength(11);
		expect(KERN_COLORS.roles["action-default"]).toEqual({
			light: "darkblue-700",
			dark: "darkblue-300",
		});
	});

	it("fails on SCSS without the mixins", () => {
		expect(() => parseKernColors(COLORS, "")).toThrow(/light-colors/);
	});
});
