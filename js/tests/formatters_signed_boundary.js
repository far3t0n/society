// test-formatters-signed-boundary: fmtSigned — boundary B1-B8.
// Контракт: fmtSigned(n) = (n > 0 ? '+' : '') + fmtTick(n)
// fmtTick: |n % 1| > EPSILON → .toFixed(2); иначе String(Math.floor(n))
// Базовые (core_render v11.30/v11.45, fmt_ui): +1.5→"+1.50", -2→"-2", 0→"0", +2.5→"+2.50", -3→"-3", +1→"+1", 0.7→"+0.70", -0.7→"-0.70"
// Здесь — границы fmtTick, унаследованные fmtSigned: EPS-шум, отриц. шум, IEEE754, большие.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, EPS: () => CONFIG.UI.EPSILON, cfg: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: целые — знак только у >0 (fmtTick → String(floor), без дробей)
check('B1: fmtSigned(1) → "+1" (целое, знак +)', API.fmtSigned(1) === '+1');
check('B1: fmtSigned(100) → "+100"', API.fmtSigned(100) === '+100');
check('B1: fmtSigned(-2) → "-2" (отриц. — знак уже в числе)', API.fmtSigned(-2) === '-2');

// B2: ноль — без знака (n > 0 false → fmtTick(0) → "0")
check('B2: fmtSigned(0) → "0" (без знака)', API.fmtSigned(0) === '0');

// B3: EPS-шум — шум уноса знака: 1e-9 > 0 → '+' + fmtTick(1e-9)='0' → "+0"
check('B3: fmtSigned(1e-9) → "+0" (положительный шум → знак +, fmtTick→0)', API.fmtSigned(API.EPS()) === '+0');
check('B3: fmtSigned(-1e-9) → "-1" (отриц. шум: fmtTick(-eps) → floor(-1e-9) = -1)', API.fmtSigned(-API.EPS()) === '-1');

// B4: дробные — toFixed(2) DECIMALS_TICK, знак сохраняется
check('B4: fmtSigned(2.5) → "+2.50"', API.fmtSigned(2.5) === '+2.50');
check('B4: fmtSigned(-0.4) → "-0.40"', API.fmtSigned(-0.4) === '-0.40');
check('B4: fmtSigned(0.99) → "+0.99"', API.fmtSigned(0.99) === '+0.99');

// B5: IEEE754 — 0.85 float64 < exact 0.85 → toFixed(2) вниз
check('B5: fmtSigned(0.85) → "+0.85" (float64 0.84999... — знак +)', API.fmtSigned(0.85) === '+0.85');
check('B5: fmtSigned(1.005) → "+1.00" (float64 < 1.005 exact)', API.fmtSigned(1.005) === '+1.00');

// B6: большие — 1e6 дробной части нет → целое; знак +
check('B6: fmtSigned(1000000) → "+1000000" (целое, без exp)', API.fmtSigned(1000000) === '+1000000');

// B7: малая дробь под EPS — знак +, число целое ("+0")
check('B7: fmtSigned(EPS/2) → "+0" (frac < EPS → целое 0)', API.fmtSigned(API.EPS() / 2) === '+0');

// B8: 1:1 с fmtTick при n <= 0 (знак добавляется только для n > 0)
check('B8: fmtSigned(-5.1) === fmtTick(-5.1) ("-5.10")', API.fmtSigned(-5.1) === API.fmtTick(-5.1));
check('B8: fmtSigned(0) === fmtTick(0) ("0")', API.fmtSigned(0) === API.fmtTick(0));

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');