import { describe, expect, it } from "vitest";

import {
	clampToGamut,
	contrast,
	hexToOklch,
	hueDistance,
	inGamut,
	oklchCss,
	oklchToHex,
} from "./color.js";
import { KERN_COLORS } from "./kern-colors.generated.js";

describe("colour maths", () => {
	it("round-trips hex through OKLCH", () => {
		for (const hex of ["#000000", "#ffffff", "#2044aa", "#e30613", "#ffed00"]) {
			expect(oklchToHex(hexToOklch(hex))).toBe(hex);
		}
		expect(oklchToHex(hexToOklch("#fff"))).toBe("#ffffff");
	});

	it("matches KERN's own sRGB for darkblue-700", () => {
		// docs/figma-and-theming.md, F9: Figma's color/darkblue/700 is #2044aa.
		expect(oklchToHex(KERN_COLORS.ramps.darkblue["700"])).toBe("#2044aa");
	});

	it("computes WCAG contrast", () => {
		expect(contrast(hexToOklch("#000000"), hexToOklch("#ffffff"))).toBeCloseTo(
			21,
			5,
		);
		expect(contrast(hexToOklch("#777777"), hexToOklch("#ffffff"))).toBeCloseTo(
			4.48,
			2,
		);
	});

	it("lowers chroma into the sRGB gamut, keeping lightness and hue", () => {
		const wild = [0.6, 0.4, 30] as const;
		expect(inGamut(wild)).toBe(false);
		const [l, c, h] = clampToGamut(wild);
		expect([l, h]).toEqual([0.6, 30]);
		expect(c).toBeLessThan(0.4);
		expect(inGamut([l, c, h])).toBe(true);
	});

	it("writes KERN's notation and measures hue distance", () => {
		expect(oklchCss([0.4284, 0.1689, 265.02])).toBe(
			"oklch(42.84% 0.1689 265.02)",
		);
		expect(hueDistance(350, 10)).toBe(20);
	});

	it("rejects what isn't a hex colour", () => {
		expect(() => hexToOklch("blue")).toThrow(/Not a hex colour/);
	});
});
