// test-tickdeltatxt-boundary: tdDeltaTxt() — T1-T15 (v12.265).
// js/tickdelta.js:38 — Δ-текст строки: noTick → '', |d|<=EPS → '—', иначе fmtSigned(d).
// 0 прямых unit-тестов до v12.265 (только транзитивно через tdDeltaRow).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tdDeltaTxt, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, fmtSigned }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();

// T1: noTick=true → '' (даже при d=5)
check('T1: noTick=true → ""', API.tdDeltaTxt(true, 5) === '');

// T2: d=0, noTick=false → '—'
check('T2: d=0 → "—" (zero-бейдж, v12.93)', API.tdDeltaTxt(false, 0) === '—');

// T3: |d|=EPS → '—' (Math.abs(d) > EPS — строго больше)
check('T3: |d|=EPS → "—"', API.tdDeltaTxt(false, EPS) === '—');

// T4: |d| slightly < EPS → '—'
check('T4: |d|<EPS → "—" (0.9×EPS)', API.tdDeltaTxt(false, EPS * 0.9) === '—');

// T5: d=5 → '+5' (fmtSigned: + префикс)
check('T5: d=5 → "+5"', API.tdDeltaTxt(false, 5) === '+5');

// T6: d=-3 → '-3'
check('T6: d=-3 → "-3"', API.tdDeltaTxt(false, -3) === '-3');

// T7: дробный d=2.5 → '+2.50' (fmtTick: DECIMALS_TICK=2)
check('T7: d=2.5 → "+2.50" (fmtTick 2dp)', API.tdDeltaTxt(false, 2.5) === '+2.50');

// T8: дробный d=-0.5 → '-0.50'
check('T8: d=-0.5 → "-0.50"', API.tdDeltaTxt(false, -0.5) === '-0.50');

// T9: d=0.002 (>EPS) → fmtSigned(0.002) — 1:1 с fmtSigned
check('T9: d=0.002 → fmtSigned(0.002) (1:1)', API.tdDeltaTxt(false, 0.002) === API.fmtSigned(0.002));

// T10: порог = CONFIG.UI.EPSILON (единая точка, не хардкод): EPS/2 → '—', 2×EPS → fmtSigned
check('T10: EPS/2 → "—", 2×EPS → fmtSigned(2EPS)',
    API.tdDeltaTxt(false, EPS / 2) === '—' && API.tdDeltaTxt(false, 2 * EPS) === API.fmtSigned(2 * EPS));

// T11: чистая функция — не мутирует state
{
    const before = JSON.stringify(API.state());
    API.tdDeltaTxt(false, 7.5);
    API.tdDeltaTxt(true, -3);
    check('T11: не мутирует state', JSON.stringify(API.state()) === before);
}

// T12: idempotent ×2
check('T12: idempotent ×2', API.tdDeltaTxt(false, 4.2) === API.tdDeltaTxt(false, 4.2));

// T13: d=100 → '+100'
check('T13: d=100 → "+100"', API.tdDeltaTxt(false, 100) === '+100');

// T14: noTick при d=0 → '' (не '—')
check('T14: noTick=true, d=0 → "" (не "—")', API.tdDeltaTxt(true, 0) === '');

// T15: d=-0.001 (>EPS=1e-9) → fmtSigned — формат-контракт fmtTick
check('T15: d=-0.001 → "-0.00" (>EPS, fmtTick)', API.tdDeltaTxt(false, -0.001) === API.fmtSigned(-0.001));

console.log('---');
console.log(failures === 0 ? 'ALL PASS (15)' : 'FAILURES: ' + failures);
process.exit(failures ? 1 : 0);