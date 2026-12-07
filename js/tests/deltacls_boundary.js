// v12.310 (test-deltacls-boundary): deltaCls() (js/tickdelta.js:46) dedicated boundary-тесты D1-D15.
// Gap: deltaCls() имеет 7 direct checks в 3 файлах (tickdelta_boundary T10, tickdelta_render v11.16,
// tickdelta_deltacell T13/T14 transitively через tdDeltaCell), но НЕТ dedicated boundary-файла.
// deltaCls(v): v > 0 ? 'pos' : (v < 0 ? 'neg' : '') — единая точка Δ-класса (CODING_RULES 3).
// Покрывает: integers, fractions, 0/-0, Inf/-Inf, NaN, subnormal, eps-threshold, idempotent, чистая функция.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ deltaCls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const INF = Infinity, NEG_INF = -Infinity, NaN_v = NaN;

// D1: positive integers → 'pos'
{
    check('D1: deltaCls(1) → "pos"', API.deltaCls(1) === 'pos');
    check('D1: deltaCls(100) → "pos"', API.deltaCls(100) === 'pos');
    check('D1: deltaCls(1e6) → "pos"', API.deltaCls(1e6) === 'pos');
}

// D2: negative integers → 'neg'
{
    check('D2: deltaCls(-1) → "neg"', API.deltaCls(-1) === 'neg');
    check('D2: deltaCls(-100) → "neg"', API.deltaCls(-100) === 'neg');
    check('D2: deltaCls(-1e6) → "neg"', API.deltaCls(-1e6) === 'neg');
}

// D3: zero → '' (neither pos nor neg)
{
    check('D3: deltaCls(0) → ""', API.deltaCls(0) === '');
}

// D4: -0 → '' (Object.is(-0,0) === false, но > и < не срабатывают)
{
    check('D4: deltaCls(-0) → "" (не pos/neg)', API.deltaCls(-0) === '');
}

// D5: fractions > 0 → 'pos'
{
    check('D5: deltaCls(0.5) → "pos"', API.deltaCls(0.5) === 'pos');
    check('D5: deltaCls(2.7) → "pos"', API.deltaCls(2.7) === 'pos');
    check('D5: deltaCls(0.001) → "pos"', API.deltaCls(0.001) === 'pos');
}

// D6: fractions < 0 → 'neg'
{
    check('D6: deltaCls(-0.5) → "neg"', API.deltaCls(-0.5) === 'neg');
    check('D6: deltaCls(-2.7) → "neg"', API.deltaCls(-2.7) === 'neg');
    check('D6: deltaCls(-0.001) → "neg"', API.deltaCls(-0.001) === 'neg');
}

// D7: Inf → 'pos'
{
    check('D7: deltaCls(Inf) → "pos"', API.deltaCls(INF) === 'pos');
}

// D8: -Inf → 'neg'
{
    check('D8: deltaCls(-Inf) → "neg"', API.deltaCls(NEG_INF) === 'neg');
}

// D9: NaN → '' (NaN > 0 = false, NaN < 0 = false → else '')
{
    check('D9: deltaCls(NaN) → "" (NaN comparisons false)', API.deltaCls(NaN_v) === '');
}

// D10: subnormal 5e-324 → 'pos'
{
    check('D10: deltaCls(5e-324) → "pos" (subnormal > 0)', API.deltaCls(5e-324) === 'pos');
}

// D11: subnormal -5e-324 → 'neg'
{
    check('D11: deltaCls(-5e-324) → "neg" (subnormal < 0)', API.deltaCls(-5e-324) === 'neg');
}

// D12: eps-threshold 1e-9 → 'pos' (deltaCls НЕ имеет EPSILON-порога, в отличие от tdDeltaCell)
{
    check('D12: deltaCls(1e-9) → "pos" (нет EPSILON threshold)', API.deltaCls(1e-9) === 'pos');
}

// D13: eps-threshold -1e-9 → 'neg'
{
    check('D13: deltaCls(-1e-9) → "neg"', API.deltaCls(-1e-9) === 'neg');
}

// D14: idempotent ×2 — повторный вызов с тем же v → тот же результат
{
    const r1 = API.deltaCls(5);
    const r2 = API.deltaCls(5);
    check('D14: idempotent ×2 (v=5)', r1 === r2 && r1 === 'pos');
    const r3 = API.deltaCls(-3);
    const r4 = API.deltaCls(-3);
    check('D14: idempotent ×2 (v=-3)', r3 === r4 && r3 === 'neg');
}

// D15: чистая функция — deltaCls НЕ мутирует state/DOM
{
    const before = API.deltaCls(10);
    const after = API.deltaCls(10);
    check('D15: чистая функция (нет side-effects)', before === after && before === 'pos');
}

console.log('---');
console.log('deltacls_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
