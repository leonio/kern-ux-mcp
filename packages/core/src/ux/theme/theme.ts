/**
 * A KERN theme from brand colours: a ramp per colour (ramp.ts), KERN's colour
 * roles moved onto them, the contrast checks KERN's roles must pass, and the
 * theme as CSS and as Figma variables. The roles the theme doesn't move keep
 * KERN's values, so the result is KERN with a brand, not a new design system.
 */
import {
	contrast,
	hueDistance,
	type Oklch,
	oklchCss,
	oklchToHex,
} from "./color.js";
import { KERN_COLORS, KERN_COLORS_SOURCE } from "./kern-colors.generated.js";
import {
	BLACK,
	buildRamp,
	KERN_STEPS,
	type KernStep,
	type Ramp,
	WHITE,
} from "./ramp.js";

export type Mode = "light" | "dark";
export const MODES: readonly Mode[] = ["light", "dark"];

export type BrandColor = "primary" | "secondary";

export type ThemeInput = {
	/** The theme's name, such as "Bayern". */
	name: string;
	colors: {
		/** The main brand colour, exact, as #rrggbb. */
		primary: string;
		/** A second brand colour. */
		secondary?: string;
		/** A tint for KERN's greys: text, borders and backgrounds move to its ramp at KERN's steps. */
		neutral?: string;
	};
	/** The ramp of links and buttons. Default: primary. "kern" keeps KERN's dark blue. */
	action?: BrandColor | "kern";
	/** The ramp of the decorative brand colour. Default: primary. */
	brand?: BrandColor;
};

export type ContrastCheck = {
	mode: Mode;
	/** The role in front, such as action-default. */
	foreground: string;
	/** The role behind it. */
	background: string;
	ratio: number;
	min: number;
	ok: boolean;
};

export type Theme = {
	name: string;
	/** The slug in variable names: --kern-color-<slug>-primary-700. */
	slug: string;
	ramps: Partial<Record<BrandColor | "neutral", Ramp>>;
	/** Every colour role, per mode, as the primitive it aliases: "bayern-primary-700", "neutral-950" or "white". */
	roles: Record<Mode, Record<string, string>>;
	/** The roles this theme changes from KERN's. */
	changed: string[];
	checks: ContrastCheck[];
	warnings: string[];
	ok: boolean;
};

type RoleName = keyof typeof KERN_COLORS.roles;
const KERN_ROLES = KERN_COLORS.roles as Record<
	RoleName,
	{ light: string; dark: string }
>;

/** The step KERN gives the action colour, and the steps a brand's action colour may take. */
const ACTION_STEPS: Record<Mode, { kern: KernStep; allowed: KernStep[] }> = {
	light: {
		kern: "700",
		allowed: ["550", "600", "650", "700", "750", "800", "850", "900", "950"],
	},
	dark: { kern: "300", allowed: ["150", "200", "250", "300", "350", "400"] },
};

/** The feedback ramps: a brand colour close to one of them could be read as that meaning. */
const FEEDBACK_RAMPS = {
	danger: "red",
	warning: "orange",
	success: "turquois",
	info: "lightblue",
} as const;

export function slugify(name: string): string {
	const slug = name
		.toLowerCase()
		.replaceAll("ä", "ae")
		.replaceAll("ö", "oe")
		.replaceAll("ü", "ue")
		.replaceAll("ß", "ss")
		.normalize("NFKD")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return slug || "theme";
}

export function createTheme(input: ThemeInput): Theme {
	const slug = slugify(input.name);
	const ramps: Theme["ramps"] = {};
	ramps.primary = buildRamp(input.colors.primary);
	if (input.colors.secondary)
		ramps.secondary = buildRamp(input.colors.secondary);
	if (input.colors.neutral) ramps.neutral = buildRamp(input.colors.neutral);

	const warnings: string[] = [];
	const rampName = (key: BrandColor | "neutral") => `${slug}-${key}`;
	const pick = (key: BrandColor, what: string): BrandColor => {
		if (ramps[key]) return key;
		warnings.push(
			`${what} is "${key}", but no ${key} colour was given: it uses primary.`,
		);
		return "primary";
	};

	const roles: Theme["roles"] = { light: {}, dark: {} };
	for (const mode of MODES) {
		for (const [role, alias] of Object.entries(KERN_ROLES)) {
			const kern = alias[mode];
			const neutral = kern.match(/^neutral-(\d{3})$/);
			roles[mode][role] =
				ramps.neutral && neutral
					? `${rampName("neutral")}-${neutral[1]}`
					: kern;
		}
	}

	// The decorative brand colour: the brand colour itself where it shows up on
	// the mode's background, KERN's step otherwise. Ornament only: no text on it.
	const brandKey = pick(input.brand ?? "primary", "brand");
	const brandRamp = ramps[brandKey] as Ramp;
	for (const mode of MODES) {
		const background = mode === "light" ? WHITE : BLACK;
		const kernStep = KERN_ROLES["decorative-brand-default"][mode].slice(-3);
		const step =
			contrast(brandRamp.steps[brandRamp.anchor], background) >= 3
				? brandRamp.anchor
				: kernStep;
		roles[mode]["decorative-brand-default"] = `${rampName(brandKey)}-${step}`;
	}

	// The action colour: the brand colour itself where it passes the action
	// checks in that mode, KERN's step of the brand's ramp otherwise.
	const action = input.action ?? "primary";
	if (action !== "kern") {
		const key = pick(action, "action");
		const ramp = ramps[key] as Ramp;
		for (const mode of MODES) {
			const { kern, allowed } = ACTION_STEPS[mode];
			const tryStep = (step: KernStep) => {
				roles[mode]["action-default"] = `${rampName(key)}-${step}`;
				return actionChecks(roles, ramps, slug, mode).every((c) => c.ok);
			};
			// Light: the brand colour itself, else the passing step nearest to it.
			// Dark: KERN mirrors light and dark around 500 (700 and 300), so the
			// mirror of the light step, else the passing step nearest to that.
			const index = (step: KernStep) => KERN_STEPS.indexOf(step);
			const lightStep = roles.light["action-default"]?.slice(-3) as KernStep;
			const target =
				mode === "light"
					? index(ramp.anchor)
					: Math.min(KERN_STEPS.length - 1, 20 - index(lightStep));
			const candidates = [...allowed].sort(
				(a, b) => Math.abs(index(a) - target) - Math.abs(index(b) - target),
			);
			if (!candidates.some(tryStep)) tryStep(kern);
			const used = roles[mode]["action-default"]?.slice(-3);
			if (mode === "light" && used !== ramp.anchor) {
				warnings.push(
					`${mode}: the ${key} colour ${ramp.brand} doesn't pass KERN's contrast for links and buttons, so they use step ${used} of its ramp (${oklchToHex(ramp.steps[used as KernStep])}), the nearest step that does.`,
				);
			}
		}
		const hue = ramp.steps[ramp.anchor][2];
		const chroma = ramp.steps[ramp.anchor][1];
		if (chroma > 0.06) {
			for (const [meaning, kernRamp] of Object.entries(FEEDBACK_RAMPS)) {
				const feedbackHue = KERN_COLORS.ramps[kernRamp]["500"][2];
				if (hueDistance(hue, feedbackHue) < 20) {
					warnings.push(
						`The action colour's hue is close to KERN's ${meaning} colour (${kernRamp}): links and buttons could be read as ${meaning}. KERN's rule that colour never carries meaning alone still applies.`,
					);
				}
			}
			const visitedHue = KERN_COLORS.ramps.violet["500"][2];
			if (hueDistance(hue, visitedHue) < 25) {
				warnings.push(
					"The action colour's hue is close to KERN's visited-link violet: visited and unvisited links look alike.",
				);
			}
		}
	}

	const checks = MODES.flatMap((mode) => allChecks(roles, ramps, slug, mode));
	const changed = Object.keys(KERN_ROLES).filter((role) =>
		MODES.some(
			(mode) => roles[mode][role] !== KERN_ROLES[role as RoleName][mode],
		),
	);
	return {
		name: input.name,
		slug,
		ramps,
		roles,
		changed,
		checks,
		warnings,
		ok: checks.every((c) => c.ok),
	};
}

/** A primitive by name: a KERN ramp step, a theme ramp step, white or black. */
export function resolvePrimitive(
	name: string,
	ramps: Theme["ramps"],
	slug: string,
): Oklch {
	if (name === "white") return WHITE;
	if (name === "black") return BLACK;
	const step = name.slice(-3) as KernStep;
	const ramp = name.slice(0, -4);
	for (const key of ["primary", "secondary", "neutral"] as const) {
		if (ramp === `${slug}-${key}` && ramps[key]) return ramps[key].steps[step];
	}
	const kern = (KERN_COLORS.ramps as Record<string, Record<KernStep, Oklch>>)[
		ramp
	];
	if (!kern) throw new Error(`No such colour: ${name}`);
	return kern[step];
}

const BACKGROUNDS = [
	"layout-background-default",
	"layout-background-default-surface",
	"layout-background-level-1",
	"layout-background-level-1-surface",
	"layout-background-level-2",
	"layout-background-level-2-surface",
] as const;

type Pair = readonly [foreground: string, background: string, min: number];

function actionPairs(): Pair[] {
	return [
		...BACKGROUNDS.map((bg) => ["action-default", bg, 4.5] as const),
		["action-on-default", "action-default", 4.5],
	];
}

/** KERN's contrast rules for its roles: text 4.5:1, borders and focus 3:1. */
function pairs(): Pair[] {
	return [
		...BACKGROUNDS.flatMap((bg) => [
			["layout-text-default", bg, 4.5] as const,
			["layout-text-muted", bg, 4.5] as const,
			["action-visited", bg, 4.5] as const,
			["action-focus-default", bg, 3] as const,
		]),
		...actionPairs(),
		["layout-text-inverse", "layout-background-inverted", 4.5],
		["form-input-border", "form-input-background", 3],
		["form-input-border", "layout-background-default", 3],
		["layout-text-default", "form-input-background", 4.5],
		...(["danger", "info", "success", "warning", "default"] as const).map(
			(f) => [`feedback-${f}`, `feedback-${f}-background`, 4.5] as const,
		),
	];
}

function check(
	roles: Theme["roles"],
	ramps: Theme["ramps"],
	slug: string,
	mode: Mode,
	[foreground, background, min]: Pair,
): ContrastCheck {
	const color = (role: string) =>
		resolvePrimitive(roles[mode][role] as string, ramps, slug);
	const ratio = contrast(color(foreground), color(background));
	return {
		mode,
		foreground,
		background,
		ratio: Math.floor(ratio * 100) / 100,
		min,
		ok: ratio >= min,
	};
}

function actionChecks(
	roles: Theme["roles"],
	ramps: Theme["ramps"],
	slug: string,
	mode: Mode,
): ContrastCheck[] {
	return actionPairs().map((p) => check(roles, ramps, slug, mode, p));
}

function allChecks(
	roles: Theme["roles"],
	ramps: Theme["ramps"],
	slug: string,
	mode: Mode,
): ContrastCheck[] {
	return pairs().map((p) => check(roles, ramps, slug, mode, p));
}

/** The theme's ramps as hex, for people: { "bayern-primary": { "025": "#…" } }. */
export function rampHex(
	theme: Theme,
): Record<string, Record<KernStep, string>> {
	return Object.fromEntries(
		Object.entries(theme.ramps).map(([key, ramp]) => [
			`${theme.slug}-${key}`,
			Object.fromEntries(
				KERN_STEPS.map((step) => [step, oklchToHex(ramp.steps[step])]),
			) as Record<KernStep, string>,
		]),
	);
}

/**
 * The theme as CSS to load after kern.css: its ramps on :root, then the four
 * blocks KERN's themes use (light and dark by system setting, by
 * data-kern-theme and by .kern-light/.kern-dark), with only the changed roles.
 */
export function themeCss(theme: Theme): string {
	const primitives = Object.entries(theme.ramps).flatMap(([key, ramp]) => [
		`  /* ${theme.slug}-${key}: from ${ramp.brand}, unchanged at ${ramp.anchor} */`,
		...KERN_STEPS.map(
			(step) =>
				`  --kern-color-${theme.slug}-${key}-${step}: ${oklchCss(ramp.steps[step])};`,
		),
	]);
	const block = (selector: string, mode: Mode, indent: string) =>
		[
			`${indent}${selector} {`,
			...theme.changed.map(
				(role) =>
					`${indent}  --kern-color-${role}: var(--kern-color-${theme.roles[mode][role]});`,
			),
			`${indent}}`,
		].join("\n");
	return [
		`/* KERN theme "${theme.name.replaceAll("*/", "")}", made by kern-ux's create_theme from ${KERN_COLORS_SOURCE}. Load it after kern.css. */`,
		":root {",
		...primitives,
		"}",
		"@media (prefers-color-scheme: light) {",
		block(":root", "light", "  "),
		"}",
		"@media (prefers-color-scheme: dark) {",
		block(":root", "dark", "  "),
		"}",
		block("[data-kern-theme=light],\n.kern-light", "light", ""),
		block("[data-kern-theme=dark],\n.kern-dark", "dark", ""),
		"",
	].join("\n");
}
