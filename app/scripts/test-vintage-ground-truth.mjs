import assert from "node:assert/strict";
import { buildVintageTraces } from "../src/utils/vintageGroundTruth.js";

const dates = ["2026-09-12", "2026-09-19", "2026-09-26"];
const source = {
  ground_truth_vintages: {
    hosp: {
      "2026-10-10": { as_of: "2026-10-06", changes: [1, null, 2, 8] },
      "2026-09-26": { as_of: "2026-09-22", changes: [0, 4, 1, 0] },
      "2026-10-03": { as_of: "2026-09-29", changes: [0, 9] },
    },
  },
  pendingVintages: {
    dates: dates.slice(1),
    ground_truth_vintages: {
      hosp: { "2026-10-17": { as_of: "2026-10-13", changes: [0, 6] } },
    },
  },
};
const options = {
  dates,
  observed: { line: { color: "black" }, marker: { size: 4 } },
  target: "hosp",
  selectedDates: ["2026-10-17", "2026-10-10", "2026-09-26", "2026-09-19"],
  transformY: Math.sqrt,
};
assert.deepEqual(buildVintageTraces(options), []);
assert.deepEqual(buildVintageTraces({ ...options, source: {} }), []);
const traces = buildVintageTraces({ ...options, source });
assert.equal(traces.length, 3);
assert.deepEqual(traces[0].y, [2, 0]);
assert.deepEqual(traces[1].customdata, [9, null, 8]);
assert.deepEqual(traces[1].y, [3, null, Math.sqrt(8)]);
assert.deepEqual(traces[2].x, ["2026-09-19"]);
assert.deepEqual(traces[2].customdata, [6]);
assert.match(traces[1].name, /2026-10-10.*2026-10-06/);
assert.equal(new Set(traces.map((trace) => trace.line.color)).size, 3);
