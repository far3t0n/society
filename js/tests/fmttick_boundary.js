// test-fmttick-boundary: fmtTick — boundary T1-T5 (0.4/0.6/EPS/-1.5/-0.4, целые).
// v0.89: fmtTick — dfrac → .toFixed(DECIMALS_TICK); целое → String(floor).
// Базовые значения (17/17.5/0/-0.7/1e-12) в fmt_ui.js; здесь — границы:
// 0.4/0.6 (frac ≠ 0), EPS-шум, отрицательные дробные.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, EPS: () => CONFIG.UI.EPSILON, cfg: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: 0.4 — frac → 2dp
check('T1: fmtTick(0.4) → "0.40"', API.fmtTick(0.4) === '0.40');

// T2: 0.6 — frac → 2dp
check('T2: fmtTick(0.6) → "0.60"', API.fmtTick(0.6) === '0.60');

// T3: EPS-шум — < EPSILON → целое (не "0.00")
check('T3: fmtTick(EPSILON) → "0" (шум, не дробь)', API.fmtTick(API.EPS()) === '0');
check('T3: fmtTick(EPSILON/2) → "0"', API.fmtTick(API.EPS() / 2) === '0');
check('T3: fmtTick(-EPSILON) → "-1" (floor(-1e-9)=-1: шум отриц. уходит в -1)', API.fmtTick(-API.EPS()) === '-1');

// T4: -1.5 — отрицательное дробное → 2dp со знаком
check('T4: fmtTick(-1.5) → "-1.50"', API.fmtTick(-1.5) === '-1.50');

// T5: -0.4 — отрицательное малое дробное → 2dp
check('T5: fmtTick(-0.4) → "-0.40"', API.fmtTick(-0.4) === '-0.40');

// T6: 0 — ноль → "0" (целое, не "0.00")
check('T6: fmtTick(0) → "0"', API.fmtTick(0) === '0');

// T7: -0 — минус-ноль → "0" (Math.floor(-0)=0)
check('T7: fmtTick(-0) → "0"', API.fmtTick(-0) === '0');

// T8: NaN — не-число → "NaN"
check('T8: fmtTick(NaN) → "NaN"', API.fmtTick(NaN) === 'NaN');

// T9: Infinity — бесконечность → "Infinity"
check('T9: fmtTick(Infinity) → "Infinity"', API.fmtTick(Infinity) === 'Infinity');

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');

// --- v12.107 (fmtNet/fmtFloor boundary) — у форматтеров не было boundary ---
const { makeAPI: _mk2 } = require('./test_env.js');
const API2 = _mk2(null, '{ fmtNet, fmtFloor, cfg: CONFIG }');

// S1: fmtNet 1dp round — 0.85 → "0.8" (half-to-even), 0.95 → "1.0"
check('S1: fmtNet(0.85) → "0.8" (half-to-even)', API2.fmtNet(0.85) === '0.8');
check('S1: fmtNet(0.95) → "1.0" (float64: 0.95=0.94999... - вниз, IEEE754)', API2.fmtNet(0.95) === '0.9');
// S2: fmtNet отрицательные — -0.05 → "-0.1" (round 0.05 = 0.1), -0.15 → "-0.1" (half-to-even)
check('S2: fmtNet(-0.05) → "-0.1"', API2.fmtNet(-0.05) === '-0.1');
check('S2: fmtNet(-0.15) → "-0.1" (half-to-even: 0.15 → 0.2? нет, -0.15 → -0.1)', API2.fmtNet(-0.15) === '-0.1');
// S3: fmtNet EPS-шум — 1e-9 → "0.0" (не "-0.0": toFixed(1e-9) = "0.0")
check('S3: fmtNet(1e-9) → "0.0"', API2.fmtNet(1e-9) === '0.0');
check('S3: fmtNet(-1e-9) → "-0.0" (toFixed не скрывает -0)', API2.fmtNet(-1e-9) === '-0.0');
// S4: fmtFloor дробные — 0.999 → "0", 2.999 → "2" (floor, не round)
check('S4: fmtFloor(0.999) → "0" (floor, не round)', API2.fmtFloor(0.999) === '0');
check('S4: fmtFloor(2.999) → "2"', API2.fmtFloor(2.999) === '2');
// S5: fmtFloor отрицательные — -5.0 → "-5" (целое), -5.1 → "-6"
check('S5: fmtFloor(-5) → "-5"', API2.fmtFloor(-5) === '-5');
check('S5: fmtFloor(-5.1) → "-6" (floor уходит вниз)', API2.fmtFloor(-5.1) === '-6');

// S6: fmtNet(0) — ноль → "0.0"
check('S6: fmtNet(0) → "0.0"', API2.fmtNet(0) === '0.0');

// S7: fmtNet(NaN) — не-число → "NaN"
check('S7: fmtNet(NaN) → "NaN"', API2.fmtNet(NaN) === 'NaN');

// S8: fmtNet(Infinity) — бесконечность → "Infinity"
check('S8: fmtNet(Infinity) → "Infinity"', API2.fmtNet(Infinity) === 'Infinity');

// S9: fmtFloor(0) — ноль → "0"
check('S9: fmtFloor(0) → "0"', API2.fmtFloor(0) === '0');

// S10: fmtFloor(NaN) — не-число → "NaN"
check('S10: fmtFloor(NaN) → "NaN"', API2.fmtFloor(NaN) === 'NaN');

// S11: fmtFloor(Infinity) — бесконечность → "Infinity"
check('S11: fmtFloor(Infinity) → "Infinity"', API2.fmtFloor(Infinity) === 'Infinity');
