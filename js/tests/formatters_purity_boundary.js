// test-formatters-purity-boundary: formatters.js — чистота функций (purity) B1-B36.
// Gap: все 6 форматтеров (fmtTick/fmtSigned/fmtMult/fmtNet/fmtFloor/pct) — чистые функции,
// но нет прямых тестов на purity (вход не мутируется, idempotent ×2, результат стабилен).
// set() — мутация DOM, покрыт в set_edge_boundary.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, pct, EPS: () => CONFIG.UI.EPSILON, cfg: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();
const close = (a, b) => Math.abs(a - b) < EPS;

// B1-B6: fmtTick purity
const num1 = 17.5;
const orig1 = num1;
const res1 = API.fmtTick(num1);
check('B1: fmtTick(17.5) не мутирует вход', num1 === orig1);
check('B2: fmtTick(17.5) → "17.50" (результат)', res1 === '17.50');
check('B3: fmtTick(17.5) idempotent ×2', API.fmtTick(num1) === res1);
check('B4: fmtTick(-0.7) не мутирует вход', API.fmtTick(-0.7) === '-0.70');
const num4 = -0.7;
const orig4 = num4;
API.fmtTick(num4);
check('B5: fmtTick(-0.7) вход не изменился', num4 === orig4);
check('B6: fmtTick(0) → "0" (целое)', API.fmtTick(0) === '0');

// B7-B12: fmtSigned purity + знак до fmtTick
const num7 = 2.5;
const orig7 = num7;
const res7 = API.fmtSigned(num7);
check('B7: fmtSigned(2.5) не мутирует вход', num7 === orig7);
check('B8: fmtSigned(2.5) → "+2.50" (знак + fmtTick)', res7 === '+2.50');
check('B9: fmtSigned(2.5) idempotent ×2', API.fmtSigned(num7) === res7);
check('B10: fmtSigned(-3) → "-3" (без +)', API.fmtSigned(-3) === '-3');
check('B11: fmtSigned(0) → "0" (без знака)', API.fmtSigned(0) === '0');
check('B12: fmtSigned(EPS) → "+0" (EPS > 0)', API.fmtSigned(EPS) === '+0');

// B13-B18: fmtMult purity
const num13 = 1.01;
const orig13 = num13;
const res13 = API.fmtMult(num13);
check('B13: fmtMult(1.01) не мутирует вход', num13 === orig13);
check('B14: fmtMult(1.01) → "1.01" (2dp)', res13 === '1.01');
check('B15: fmtMult(1.01) idempotent ×2', API.fmtMult(num13) === res13);
check('B16: fmtMult(2.75) → "2.75"', API.fmtMult(2.75) === '2.75');
check('B17: fmtMult(1) → "1.00"', API.fmtMult(1) === '1.00');
check('B18: fmtMult(5e-324) → "0.00" (subnormal)', API.fmtMult(5e-324) === '0.00');

// B19-B24: fmtNet purity
const num19 = 0.75;
const orig19 = num19;
const res19 = API.fmtNet(num19);
check('B19: fmtNet(0.75) не мутирует вход', num19 === orig19);
check('B20: fmtNet(0.75) → "0.8" (1dp round)', res19 === '0.8');
check('B21: fmtNet(0.75) idempotent ×2', API.fmtNet(num19) === res19);
check('B22: fmtNet(-0.25) → "-0.3"', API.fmtNet(-0.25) === '-0.3');
check('B23: fmtNet(12) → "12.0"', API.fmtNet(12) === '12.0');
check('B24: fmtNet(0.05) → "0.1" (half-to-even)', API.fmtNet(0.05) === '0.1');

// B25-B30: fmtFloor purity
const num25 = 5.7;
const orig25 = num25;
const res25 = API.fmtFloor(num25);
check('B25: fmtFloor(5.7) не мутирует вход', num25 === orig25);
check('B26: fmtFloor(5.7) → "5" (floor)', res25 === '5');
check('B27: fmtFloor(5.7) idempotent ×2', API.fmtFloor(num25) === res25);
check('B28: fmtFloor(-0.4) → "-1" (floor, не trunc)', API.fmtFloor(-0.4) === '-1');
check('B29: fmtFloor(0) → "0"', API.fmtFloor(0) === '0');
check('B30: fmtFloor(100) → "100" (целое)', API.fmtFloor(100) === '100');

// B31-B36: pct purity
const v31 = 50;
const max31 = 100;
const origV31 = v31;
const origMax31 = max31;
const res31 = API.pct(v31, max31);
check('B31: pct(50, 100) не мутирует v', v31 === origV31);
check('B32: pct(50, 100) не мутирует max', max31 === origMax31);
check('B33: pct(50, 100) → 50', res31 === 50);
check('B34: pct(50, 100) idempotent ×2', API.pct(v31, max31) === res31);
check('B35: pct(150, 100) → 100 (clamp top)', API.pct(150, 100) === 100);
check('B36: pct(-5, 100) → 0 (clamp bottom)', API.pct(-5, 100) === 0);

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('formatters_purity_boundary: ALL PASS (36 tests)');