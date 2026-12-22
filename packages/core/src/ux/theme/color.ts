/**
 * Colour maths for themes: OKLCH (KERN's notation) to sRGB and back, the
 * sRGB gamut, and WCAG 2 contrast. OKLab after Björn Ottosson
 * (https://bottosson.github.io/posts/oklab/), sRGB transfer per IEC 61966-2-1.
 */

/** OKLCH with lightness 0 to 1, chroma, hue in degrees. */
export type Oklch = readonly [l: number, c: number, h: number];
/** Linear or gamma-encoded sRGB channels, 0 to 1. */
type Rgb = readonly [r: number, g: number, b: number];

const toLinear = (v: number) =>
	v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const toGamma = (v: number) =>
	v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

function oklchToLinearRgb([l, c, h]: Oklch): Rgb {
	const a = c * Math.cos((h * Math.PI) / 180);
	const b = c * Math.sin((h * Math.PI) / 180);
	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
		-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
		-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
	];
}

function linearRgbToOklch([r, g, b]: Rgb): Oklch {
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	const c = Math.hypot(A, B);
	const h = c < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
	return [L, c, h];
}

const EPSILON = 1e-4;

/** Whether the colour is inside sRGB, with room for rounding. */
export function inGamut(color: Oklch): boolean {
	return oklchToLinearRgb(color).every(
		(v) => v >= -EPSILON && v <= 1 + EPSILON,
	);
}

/** The colour with its chroma lowered until it fits sRGB; lightness and hue stay. */
export function clampToGamut(color: Oklch): Oklch {
	if (inGamut(color)) return color;
	const [l, c, h] = color;
	let low = 0;
	let high = c;
	for (let i = 0; i < 24; i++) {
		const mid = (low + high) / 2;
		if (inGamut([l, mid, h])) low = mid;
		else high = mid;
	}
	return [l, low, h];
}

/** "#rrggbb" or "#rgb" to OKLCH. */
export function hexToOklch(hex: string): Oklch {
	const rgb = parseHex(hex);
	return linearRgbToOklch([
		toLinear(rgb[0]),
		toLinear(rgb[1]),
		toLinear(rgb[2]),
	]);
}

/** OKLCH to sRGB channels 0 to 1, clamped into the gamut first. */
export function oklchToRgb(color: Oklch): Rgb {
	const [r, g, b] = oklchToLinearRgb(clampToGamut(color));
	const channel = (v: number) => Math.min(1, Math.max(0, toGamma(v)));
	return [channel(r), channel(g), channel(b)];
}

export function oklchToHex(color: Oklch): string {
	return `#${oklchToRgb(color)
		.map((v) =>
			Math.round(v * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

export const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function parseHex(hex: string): Rgb {
	if (!HEX_PATTERN.test(hex)) throw new Error(`Not a hex colour: ${hex}`);
	const digits =
		hex.length === 4
			? hex
					.slice(1)
					.split("")
					.map((d) => d + d)
			: [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)];
	return [
		Number.parseInt(digits[0] as string, 16) / 255,
		Number.parseInt(digits[1] as string, 16) / 255,
		Number.parseInt(digits[2] as string, 16) / 255,
	];
}

/** WCAG 2 relative luminance. */
export function luminance(color: Oklch): number {
	const [r, g, b] = oklchToRgb(color).map(toLinear) as unknown as Rgb;
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(a: Oklch, b: Oklch): number {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The CSS notation KERN uses: oklch(42.84% 0.1689 265.02). */
export function oklchCss([l, c, h]: Oklch): string {
	const fixed = (n: number, digits: number) =>
		Number(n.toFixed(digits)).toString();
	return `oklch(${fixed(l * 100, 2)}% ${fixed(c, 4)} ${fixed(h, 2)})`;
}

/** The shortest way round the hue circle, in degrees. */
export function hueDistance(a: number, b: number): number {
	const d = Math.abs(a - b) % 360;
	return d > 180 ? 360 - d : d;
}
