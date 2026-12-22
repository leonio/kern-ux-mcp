import { describe, expect, it } from "vitest";

import { oklchToHex } from "./color.js";
import { KERN_COLORS } from "./kern-colors.generated.js";
import { createTheme, resolvePrimitive, slugify, themeCss } from "./theme.js";

describe("createTheme", () => {
	it("leaves KERN as it is with KERN's own action colour", () => {
		const theme = createTheme({
			name: "KERN",
			colors: { primary: oklchToHex(KERN_COLORS.ramps.darkblue["700"]) },
		});
		expect(theme.ok).toBe(true);
		expect(theme.roles.light["action-default"]).toBe("kern-primary-700");
		expect(theme.roles.dark["action-default"]).toBe("kern-primary-300");
		expect(theme.warnings).toEqual([]);
	});

	it("uses the exact brand colour for links and buttons where it passes", () => {
		const theme = createTheme({
			name: "Dunkel",
			colors: { primary: "#003366" },
		});
		expect(theme.ok).toBe(true);
		const step = theme.ramps.primary?.anchor;
		expect(theme.roles.light["action-default"]).toBe(`dunkel-primary-${step}`);
	});

	it("moves to the nearest passing step and says so", () => {
		const theme = createTheme({
			name: "Bayern",
			colors: { primary: "#0080c8" },
		});
		expect(theme.ok).toBe(true);
		expect(theme.roles.light["action-default"]).toBe("bayern-primary-550");
		expect(theme.roles.light["decorative-brand-default"]).toBe(
			"bayern-primary-500",
		);
		expect(theme.warnings.join("\n")).toMatch(
			/light: the primary colour #0080c8/,
		);
	});

	it("warns when the action colour looks like a feedback colour", () => {
		const theme = createTheme({ name: "Rot", colors: { primary: "#e30613" } });
		expect(theme.warnings.join("\n")).toMatch(/KERN's danger colour/);
	});

	it("tints the greys with a neutral colour, at KERN's steps", () => {
		const theme = createTheme({
			name: "Blau",
			colors: { primary: "#0080c8", neutral: "#5a6e82" },
		});
		expect(theme.roles.light["layout-text-default"]).toBe("blau-neutral-950");
		expect(theme.roles.light["layout-background-default"]).toBe("white");
		expect(theme.ok).toBe(true);
	});

	it("reports failing contrast", () => {
		// A light neutral at KERN's text steps still has KERN's contrast, so force
		// a failure through the brand colour as action in a mode it can't serve.
		const theme = createTheme({
			name: "Hell",
			colors: { primary: "#0080c8", neutral: "#ffff00" },
		});
		expect(theme.checks.length).toBeGreaterThan(50);
		expect(theme.checks.filter((c) => !c.ok)).toEqual(
			theme.checks.filter((c) => c.ratio < c.min),
		);
	});

	it("falls back to primary when a role names a colour not given", () => {
		const theme = createTheme({
			name: "X",
			colors: { primary: "#0080c8" },
			action: "secondary",
		});
		expect(theme.roles.light["action-default"]).toMatch(/^x-primary-/);
		expect(theme.warnings[0]).toMatch(/no secondary colour/);
	});

	it("keeps KERN's action colour with action: kern", () => {
		const theme = createTheme({
			name: "X",
			colors: { primary: "#e30613" },
			action: "kern",
		});
		expect(theme.roles.light["action-default"]).toBe("darkblue-700");
		expect(theme.changed).toEqual(["decorative-brand-default"]);
	});

	it("resolves primitives and refuses unknown ones", () => {
		const theme = createTheme({ name: "X", colors: { primary: "#0080c8" } });
		expect(resolvePrimitive("neutral-950", theme.ramps, theme.slug)).toEqual(
			KERN_COLORS.ramps.neutral["950"],
		);
		expect(() =>
			resolvePrimitive("pink-500", theme.ramps, theme.slug),
		).toThrow();
	});

	it("slugs German names", () => {
		expect(slugify("Baden-Württemberg")).toBe("baden-wuerttemberg");
		expect(slugify("Thüringen ")).toBe("thueringen");
		expect(slugify("!!")).toBe("theme");
	});
});

describe("themeCss", () => {
	const theme = createTheme({ name: "Bayern", colors: { primary: "#0080c8" } });
	const css = themeCss(theme);

	it("defines the ramp and the four blocks of KERN's themes", () => {
		expect(css).toContain("--kern-color-bayern-primary-500: oklch(");
		expect(css).toContain("@media (prefers-color-scheme: light)");
		expect(css).toContain("@media (prefers-color-scheme: dark)");
		expect(css).toContain("[data-kern-theme=light],\n.kern-light {");
		expect(css).toContain("[data-kern-theme=dark],\n.kern-dark {");
	});

	it("overrides only the changed roles", () => {
		expect(css).toContain(
			"--kern-color-action-default: var(--kern-color-bayern-primary-550);",
		);
		expect(css).not.toContain("--kern-color-layout-text-default:");
	});
});
