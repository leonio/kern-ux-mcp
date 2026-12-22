import { describe, expect, it } from "vitest";

import { contrast, oklchToHex } from "./color.js";
import { KERN_COLORS } from "./kern-colors.generated.js";
import {
	buildRamp,
	KERN_STEPS,
	nearestStep,
	STEP_CONTRAST,
	templateRamp,
	WHITE,
} from "./ramp.js";

describe("brand ramps", () => {
	it("rebuilds KERN's dark blue from its 700 step", () => {
		const kern = KERN_COLORS.ramps.darkblue;
		const ramp = buildRamp(oklchToHex(kern["700"]));
		expect(ramp.anchor).toBe("700");
		for (const step of KERN_STEPS) {
			expect(ramp.steps[step][0], step).toBeCloseTo(kern[step][0], 1);
			expect(ramp.steps[step][1], step).toBeCloseTo(kern[step][1], 2);
		}
	});

	it("keeps the brand colour unchanged at its anchor", () => {
		for (const hex of ["#0080c8", "#e30613", "#ffed00", "#009a3d", "#000000"]) {
			const ramp = buildRamp(hex);
			expect(oklchToHex(ramp.steps[ramp.anchor])).toBe(hex);
		}
	});

	it("gives every other step KERN's contrast against white", () => {
		const ramp = buildRamp("#e30613");
		for (const step of KERN_STEPS) {
			if (step === ramp.anchor) continue;
			const ratio = contrast(ramp.steps[step], WHITE);
			expect(ratio / STEP_CONTRAST[step], step).toBeCloseTo(1, 1);
		}
	});

	it("puts a colour at the step whose contrast it has", () => {
		expect(nearestStep(KERN_COLORS.ramps.red["600"])).toBe("600");
		expect(nearestStep(WHITE)).toBe("025");
	});

	it("takes the chroma curve from the KERN ramp of the nearest hue", () => {
		expect(templateRamp(265)).toBe("darkblue");
		expect(templateRamp(KERN_COLORS.ramps.yellow["500"][2])).toBe("yellow");
	});
});
