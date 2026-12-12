import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sim = require("../script.js");

const { PRESETS, INQUIRY_TASKS, calculateModel } = sim;

function assertFiniteObject(obj, label) {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "number") {
      assert.ok(Number.isFinite(v), `${label}.${k} must be finite, got ${v}`);
    }
  }
}

// 1. Optimal preset QC & efficiency
const optRes = calculateModel(PRESETS.optimal);
assertFiniteObject(optRes, "optimal");
assert.equal(optRes.overallStatus, "approved", `Expected optimal to be approved, got ${optRes.overallStatus}`);
assert.equal(optRes.passCount, 5, `Expected 5/5 pass for optimal, got ${optRes.passCount}`);
assert.ok(optRes.processEfficiency >= 75, `Expected optimal efficiency >= 75%, got ${optRes.processEfficiency}`);

// 2. All 5 presets sanity & expected verdict
const expectedVerdicts = {
  optimal: "approved",
  aggregated: "rejected",
  acidic_iep: "rejected",
  thermal_ox: "rejected",
  overdose_visc: "rejected"
};

for (const [key, preset] of Object.entries(PRESETS)) {
  const res = calculateModel(preset);
  assertFiniteObject(res, `preset:${key}`);
  assert.equal(
    res.overallStatus,
    expectedVerdicts[key],
    `Preset ${key}: expected ${expectedVerdicts[key]}, got ${res.overallStatus} (pass=${res.passCount}, fail=${res.failCount})`
  );
  console.log(
    `[PRESET] ${key}: status=${res.overallStatus} (${res.passCount}/5), D_eff=${res.effectiveDispersion.toFixed(1)}%, |ζ|=${res.effectiveZetaAbs.toFixed(1)}mV, intact=${res.intactPct.toFixed(1)}%, eff=${res.processEfficiency.toFixed(1)}%, visc=${Math.round(res.viscosity)}cP`
  );
}

// 3. Monotonicity & physical laws
const lowD = calculateModel({ ...PRESETS.optimal, dispersion: 25 });
const highD = calculateModel({ ...PRESETS.optimal, dispersion: 95 });
assert.ok(highD.surfaceArea > lowD.surfaceArea, "Higher dispersion must increase A_eff");
assert.ok(highD.rateConstant > lowD.rateConstant, "Higher dispersion must increase k");
assert.ok(highD.processEfficiency > lowD.processEfficiency, "Higher dispersion must increase efficiency");

const lowPh = calculateModel({ ...PRESETS.optimal, ph: 3.1, surfactant: 0.3 });
const midPh = calculateModel({ ...PRESETS.optimal, ph: 5.5, surfactant: 0.3 });
assert.ok(midPh.effectiveZetaAbs > lowPh.effectiveZetaAbs, "pH 5.5 must have higher |ζ| than near-IEP pH 3.1");
assert.ok(midPh.effectiveDispersion > lowPh.effectiveDispersion, "pH 5.5 must retain higher dispersion than pH 3.1");

const fresh = calculateModel({ ...PRESETS.optimal, storageDays: 0, oxygen: 10 });
const aged = calculateModel({ ...PRESETS.optimal, storageDays: 120, oxygen: 90, temperature: 50 });
assert.ok(aged.oxidationPct > fresh.oxidationPct, "Aged/high-O2/warm condition must oxidize more");

// 4. Bell-shaped temperature trade-off curve (peak between 25°C and 55°C at 45d)
let bestTemp = 10;
let bestEff = -1;
for (let t = 10; t <= 80; t += 5) {
  const res = calculateModel({ ...PRESETS.optimal, temperature: t, storageDays: 45, oxygen: 35 });
  assertFiniteObject(res, `temp:${t}`);
  if (res.processEfficiency > bestEff) {
    bestEff = res.processEfficiency;
    bestTemp = t;
  }
}
assert.ok(bestTemp >= 25 && bestTemp <= 55, `Expected temperature optimum between 25~55°C, got ${bestTemp}°C`);
console.log(`[TEMP SWEEP] optimum at T=${bestTemp}°C (${bestEff.toFixed(1)}%)`);

// 5. Extreme boundary safety
const extremes = [
  { ...PRESETS.optimal, dispersion: 0, particleSize: 500, surfactant: 0, deltaEa: 0, temperature: 10, storageDays: 180, oxygen: 100 },
  { ...PRESETS.optimal, dispersion: 100, concentration: 5.0, particleSize: 40, ph: 9.0, surfactant: 5.0, deltaEa: 28, temperature: 80, storageDays: 0, oxygen: 0 }
];
extremes.forEach((ex, i) => assertFiniteObject(calculateModel(ex), `extreme:${i}`));

// 6. 2022 Curriculum 10 inquiry tasks validation
assert.equal(INQUIRY_TASKS.length, 10, "Must contain exactly 10 inquiry tasks");
const subjects = new Set(INQUIRY_TASKS.map((t) => t.subject));
for (const reqSub of ["화학", "물질과 에너지", "화학 반응의 세계"]) {
  assert.ok(subjects.has(reqSub), `Missing curriculum subject: ${reqSub}`);
}
INQUIRY_TASKS.forEach((task) => {
  const merged = { ...PRESETS.optimal, ...task.patch };
  const res = calculateModel(merged);
  assertFiniteObject(res, `inquiry:${task.id}`);
});

console.log("ALL VERIFICATION CHECKS PASSED (presets, physics monotonicity, temperature bell-curve, extremes, 10 curriculum inquiries).");
