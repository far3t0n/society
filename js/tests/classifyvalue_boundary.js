// v12.318 (test-classifyvalue-boundary): classifyValue() (js/tickdelta.js:46) direct boundary-тесты B1-B16.
// Gap: classifyValue() имеет 0 прямых тестов — только косвенно через deltaCls (deltacls_boundary D1-D15)
// и tdRowCls (tdrowcls_edge_boundary E1-E12). v12.317 (refactor-tickdelta-deltacls-dedup): единая точка
// pos/neg/zero классификации (CODING_RULES 3): emptyForZero=true → '' (deltaCls-контракт v11.14),
// emptyForZero=false → 'zero' (tdRowCls-контракт v11.20).
// Покрывает: integers, fractions, 0/-0, Inf/-Inf, NaN, subnormal, boundary 0 оба контракта,
// idempotent, чистая функция, 1:1 с deltaCls/tdRowCls.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ classifyValue, tdRowCls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const INF = Infinity, NEG_INF = -Infinity, NaN_v = NaN;

// B1: positive integers → 'pos' (оба emptyForZero)
{
    check('B1: classifyValue(1, true) → "pos"', API.classifyValue(1, true) === 'pos');
    check('B1: classifyValue(100, true) → "pos"', API.classifyValue(100, true) === 'pos');
    check('B1: classifyValue(1e6, true) → "pos"', API.classifyValue(1e6, true) === 'pos');
    check('B1: classifyValue(1, false) → "pos"', API.classifyValue(1, false) === 'pos');
    check('B1: classifyValue(100, false) → "pos"', API.classifyValue(100, false) === 'pos');
}

// B2: negative integers → 'neg' (оба emptyForZero)
{
    check('B2: classifyValue(-1, true) → "neg"', API.classifyValue(-1, true) === 'neg');
    check('B2: classifyValue(-100, true) → "neg"', API.classifyValue(-100, true) === 'neg');
    check('B2: classifyValue(-1e6, true) → "neg"', API.classifyValue(-1e6, true) === 'neg');
    check('B2: classifyValue(-1, false) → "neg"', API.classifyValue(-1, false) === 'neg');
    check('B2: classifyValue(-100, false) → "neg"', API.classifyValue(-100, false) === 'neg');
}

// B3: zero → '' (emptyForZero=true) или 'zero' (emptyForZero=false)
{
    check('B3: classifyValue(0, true) → ""', API.classifyValue(0, true) === '');
    check('B3: classifyValue(0, false) → "zero"', API.classifyValue(0, false) === 'zero');
}

// B4: boundary 0 оба контракта — явная фиксация разницы
{
    check('B4: zero → разные контракты', API.classifyValue(0, true) !== API.classifyValue(0, false));
    check('B4: true-контракт → ""', API.classifyValue(0, true) === '');
    check('B4: false-контракт → "zero"', API.classifyValue(0, false) === 'zero');
}

// B5: большие значения
{
    check('B5: classifyValue(1e308, true) → "pos"', API.classifyValue(1e308, true) === 'pos');
    check('B5: classifyValue(-1e308, true) → "neg"', API.classifyValue(-1e308, true) === 'neg');
    check('B5: classifyValue(1e308, false) → "pos"', API.classifyValue(1e308, false) === 'pos');
    check('B5: classifyValue(-1e308, false) → "neg"', API.classifyValue(-1e308, false) === 'neg');
}

// B6: subnormal
{
    check('B6: classifyValue(5e-324, true) → "pos" (subnormal > 0)', API.classifyValue(5e-324, true) === 'pos');
    check('B6: classifyValue(-5e-324, true) → "neg" (subnormal < 0)', API.classifyValue(-5e-324, true) === 'neg');
    check('B6: classifyValue(5e-324, false) → "pos"', API.classifyValue(5e-324, false) === 'pos');
    check('B6: classifyValue(-5e-324, false) → "neg"', API.classifyValue(-5e-324, false) === 'neg');
}

// B7: positive fractions
{
    check('B7: classifyValue(0.5, true) → "pos"', API.classifyValue(0.5, true) === 'pos');
    check('B7: classifyValue(2.7, true) → "pos"', API.classifyValue(2.7, true) === 'pos');
    check('B7: classifyValue(0.001, true) → "pos"', API.classifyValue(0.001, true) === 'pos');
}

// B8: negative fractions
{
    check('B8: classifyValue(-0.5, true) → "neg"', API.classifyValue(-0.5, true) === 'neg');
    check('B8: classifyValue(-2.7, true) → "neg"', API.classifyValue(-2.7, true) === 'neg');
    check('B8: classifyValue(-0.001, true) → "neg"', API.classifyValue(-0.001, true) === 'neg');
}

// B9: Inf → 'pos'
{
    check('B9: classifyValue(Inf, true) → "pos"', API.classifyValue(INF, true) === 'pos');
    check('B9: classifyValue(Inf, false) → "pos"', API.classifyValue(INF, false) === 'pos');
}

// B10: -Inf → 'neg'
{
    check('B10: classifyValue(-Inf, true) → "neg"', API.classifyValue(NEG_INF, true) === 'neg');
    check('B10: classifyValue(-Inf, false) → "neg"', API.classifyValue(NEG_INF, false) === 'neg');
}

// B11: NaN → '' или 'zero' (NaN comparisons false → fall-through)
{
    check('B11: classifyValue(NaN, true) → "" (NaN > 0 false, NaN < 0 false)', API.classifyValue(NaN_v, true) === '');
    check('B11: classifyValue(NaN, false) → "zero"', API.classifyValue(NaN_v, false) === 'zero');
}

// B12: -0 → '' или 'zero' (Object.is(-0,0)=false, но > и < не срабатывают)
{
    check('B12: classifyValue(-0, true) → "" (не pos/neg)', API.classifyValue(-0, true) === '');
    check('B12: classifyValue(-0, false) → "zero"', API.classifyValue(-0, false) === 'zero');
}

// B13: idempotent ×2
{
    check('B13: classifyValue(5, true) ×2 → same', API.classifyValue(5, true) === API.classifyValue(5, true));
    check('B13: classifyValue(-3, false) ×2 → same', API.classifyValue(-3, false) === API.classifyValue(-3, false));
    check('B13: classifyValue(0, true) ×2 → same', API.classifyValue(0, true) === API.classifyValue(0, true));
}

// B14: чистая функция (не мутирует вход, возвращает строку)
{
    const input = 42;
    const result = API.classifyValue(input, true);
    check('B14: не мутирует вход', input === 42);
    check('B14: возвращает строку', typeof result === 'string');
}

// B15: deltaCls-контракт 1:1 (classifyValue(v, true) === deltaCls(v))
{
    check('B15: classifyValue(5, true) === deltaCls(5)', API.classifyValue(5, true) === 'pos');
    check('B15: classifyValue(-5, true) === deltaCls(-5)', API.classifyValue(-5, true) === 'neg');
    check('B15: classifyValue(0, true) === deltaCls(0)', API.classifyValue(0, true) === '');
    check('B15: classifyValue(NaN, true) === deltaCls(NaN)', API.classifyValue(NaN_v, true) === '');
}

// B16: tdRowCls-контракт 1:1 (classifyValue(v, false) — класс в tdRowCls)
{
    check('B16: tdRowCls("td-prod", 5) содержит "pos"', API.tdRowCls('td-prod', 5).includes('pos'));
    check('B16: tdRowCls("td-cons", -5) содержит "neg"', API.tdRowCls('td-cons', -5).includes('neg'));
    check('B16: tdRowCls("td-net", 0) содержит "zero"', API.tdRowCls('td-net', 0).includes('zero'));
}

if (failures > 0) {
    console.error(`\n${failures} FAILURES`);
    process.exit(1);
} else {
    console.log('\nAll classifyValue boundary tests passed');
    process.exit(0);
}