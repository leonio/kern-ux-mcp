/**
 * A KERN ramp from one brand colour. KERN fixes each step's contrast, not its
 * lightness: every ramp has the same contrast against white at the same step
 * (docs/figma-and-theming.md, F4). A ramp built to the same contrasts can take
 * any role a KERN ramp takes, at the same steps, and keep KERN's contrasts.
 *
 * The brand colour itself goes in unchanged, at the step whose contrast it
 * has; the other steps keep its hue and follow KERN's chroma curve.
 */
import {
	clampToGamut,
	contrast,
	hexToOklch,
	hueDistance,
	type Oklch,
	oklchToHex,
} from "./color.js";
import { KERN_COLORS } from "./kern-colors.generated.js";

export const KERN_STEPS = [
	"025",
	"050",
	"100",
	"150",
	"200",
	"250",
	"300",
	"350",
	"400",
	"450",
	"500",
	"550",
	"600",
	"650",
	"700",
	"750",
	"800",
	"850",
	"900",
	"950",
] as const;
export type KernStep = (typeof KERN_STEPS)[number];

export const WHITE: Oklch = KERN_COLORS.fixed.white;
export const BLACK: Oklch = KERN_COLORS.fixed.black;

type RampName = keyof typeof KERN_COLORS.ramps;
const RAMP_NAMES = Object.keys(KERN_COLORS.ramps) as RampName[];

/** Ramps with colour: the greys' chroma curve is flat and would flatten ours. */
const CHROMATIC = RAMP_NAMES.filter((name) =>
	KERN_STEPS.some((step) => KERN_COLORS.ramps[name][step][1] > 0.08),
);

/** Per step: KERN's contrast against white, averaged over its ramps. */
export const STEP_CONTRAST: Readonly<Record<KernStep, number>> =
	Object.fromEntries(
		KERN_STEPS.map((step) => [
			step,
			average(
				RAMP_NAMES.map((name) =>
					contrast(KERN_COLORS.ramps[name][step], WHITE),
				),
			),
		]),
	) as Record<KernStep, number>;

/**
 * The KERN ramp whose hue is nearest: its chroma curve is the template, since
 * how much chroma a step can hold depends on the hue (yellow peaks light, blue
 * dark).
 */
export function templateRamp(hue: number): RampName {
	let best = CHROMATIC[0] as RampName;
	let distance = Number.POSITIVE_INFINITY;
	for (const name of CHROMATIC) {
		const d = hueDistance(KERN_COLORS.ramps[name]["500"][2], hue);
		if (d < distance) {
			best = name;
			distance = d;
		}
	}
	return best;
}

export type Ramp = {
	/** The colour it was built from, as given. */
	brand: string;
	/** The step that holds the brand colour unchanged. */
	anchor: KernStep;
	steps: Record<KernStep, Oklch>;
};

/** The step whose KERN contrast against white is nearest the colour's. */
export function nearestStep(color: Oklch): KernStep {
	const own = Math.log(contrast(color, WHITE));
	let best: KernStep = "500";
	let distance = Number.POSITIVE_INFINITY;
	for (const step of KERN_STEPS) {
		const d = Math.abs(Math.log(STEP_CONTRAST[step]) - own);
		if (d < distance) {
			best = step;
			distance = d;
		}
	}
	return best;
}

/**
 * A 20-step ramp around the brand colour. Each step other than the anchor
 * has KERN's contrast against white for that step, to within rounding.
 */
export function buildRamp(hex: string): Ramp {
	const brand = hexToOklch(hex);
	const anchor = nearestStep(brand);
	const [, brandChroma, hue] = brand;
	const template = KERN_COLORS.ramps[templateRamp(hue)];
	// The template's chroma, scaled so its anchor step has the brand's.
	const scale = brandChroma / Math.max(template[anchor][1], 0.01);
	const steps = Object.fromEntries(
		KERN_STEPS.map((step) => [
			step,
			step === anchor
				? brand
				: atContrast(STEP_CONTRAST[step], scale * template[step][1], hue),
		]),
	) as Record<KernStep, Oklch>;
	return { brand: oklchToHex(brand), anchor, steps };
}

/** The colour of the given chroma and hue whose contrast against white is target. */
function atContrast(target: number, chroma: number, hue: number): Oklch {
	let low = 0;
	let high = 1;
	for (let i = 0; i < 40; i++) {
		const mid = (low + high) / 2;
		// Lighter means less contrast against white.
		if (contrast(clampToGamut([mid, chroma, hue]), WHITE) > target) low = mid;
		else high = mid;
	}
	const [l, c, h] = clampToGamut([(low + high) / 2, chroma, hue]);
	return [round(l, 4), round(c, 4), round(h, 2)];
}

function average(values: readonly number[]): number {
	return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function round(n: number, digits: number): number {
	return Number(n.toFixed(digits));
}
