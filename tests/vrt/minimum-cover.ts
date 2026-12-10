import assert from "node:assert/strict";
import loadHighs from "highs";

export type CoverCandidate = { source: string; features: string[]; cost: number };

/** Solve cardinality first; use estimated capture cost only among equally small covers. */
export async function minimumCover(candidates: CoverCandidate[], universe: string[]) {
	const highs = await loadHighs();
	const covering = universe.map((feature) => candidates.flatMap((item, index) => item.features.includes(feature) ? [index] : []));
	assert.ok(covering.every((items) => items.length), "Some features have no public candidate");
	const constraints = covering.map((items, index) => `f${index}: ${items.map((i) => `x${i}`).join(" + ")} >= 1`);
	const terms = candidates.map((_, i) => `x${i}`).join(" + ");
	const lp = (cost: boolean, count?: number) => [
		"Minimize", "objective: " + candidates.map((item, i) => `${cost ? item.cost : 1} x${i}`).join(" + "),
		"Subject To", ...constraints, ...(count === undefined ? [] : [`cardinality: ${terms} = ${count}`]),
		"Binary", ...candidates.map((_, i) => `x${i}`), "End", "",
	].join("\n");
	const options = { output_flag: false, mip_rel_gap: 0, mip_abs_gap: 0, time_limit: 120, random_seed: 0 };
	const cardinalityModel = lp(false);
	const first = highs.solve(cardinalityModel, options);
	assert.equal(first.Status, "Optimal", "Minimum page count not proven: " + first.Status);
	const minimum = Math.round(first.ObjectiveValue);
	const costModel = lp(true, minimum);
	const second = highs.solve(costModel, options);
	const result = second.Status === "Optimal" ? second : first;
	const selected = candidates.filter((_, i) => result.Columns[`x${i}`].Primal > 0.5);
	assert.equal(selected.length, minimum);
	const covered = new Set(selected.flatMap((item) => item.features));
	assert.ok(universe.every((item) => covered.has(item)), "Invalid solver coverage");
	return { minimum, selected, cardinalityStatus: first.Status, costStatus: second.Status, cardinalityModel, costModel, cardinalitySolution: first, costSolution: second };
}
