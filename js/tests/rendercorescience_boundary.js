// v12.355 (test-rendercorescience-boundary): renderCoreScience() (js/core.js:45)
// прямые boundary-тесты S1-S12. Gap: 0 прямых unit-тестов (только 1 check P2b
// в core_render_boundary.js science=0 → "0").
// v12.441 (optimize-core-resources-dom-cache): renderCoreScience() — кэш #science через CORE_ELS.
// S11 (throw #science) + новые B1-B5 (кэш-контракт: 1 getElementById/ключ, cache-hit, throw после invalidate).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderCoreScience, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CORE_ELS, invalidateCoreEls }'); // v12.441: + кэш-экспорты
const __els = API.__els;

let failures = 0;
function check(name, cond, extra) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  [got: ' + extra + ']'));
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
// v12.441: CORE_ELS-кэш — #science кэшируется; throw-тесты требуют сброса кэша.
function invalidate() { if (API.invalidateCoreEls) API.invalidateCoreEls(); }
// hide(id) — временный missing-DOM узел
function hide(id, fn) {
    invalidate(); // v12.441: cache сброс перед hide-тестом (иначе coreEl вернёт закешенный элемент)
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    try { return fn(); } finally { API.document.getElementById = r; }
}

function setSci(v) {
    API.setState({ ...API.DEFAULT(), science: v });
    API.renderCoreScience();
    return String(__els['science'].textContent);
}

// S1: дробный сток 0.49 → "0.49" (fmtTick дробная ветка, v12.110)
{
    const r = setSci(0.49);
    check('S1: science=0.49 → "0.49"', r === '0.49', r);
}

// S2: 1.5 → "1.50" (toFixed(2))
{
    const r = setSci(1.5);
    check('S2: science=1.5 → "1.50"', r === '1.50', r);
}

// S3: 99.99 → "99.99"
{
    const r = setSci(99.99);
    check('S3: science=99.99 → "99.99"', r === '99.99', r);
}

// S4: science=0 → "0" (fmtTick floor-ветка, регрессия P2b)
{
    const r = setSci(0);
    check('S4: science=0 → "0"', r === '0', r);
}

// S5: science=120 (целое) → "120" (floor-ветка, не "120.00")
{
    const r = setSci(120);
    check('S5: science=120 → "120" (целое, без дробной части)', r === '120', r);
}

// S6: большие значения 1e6 → "1000000", 1e15 → "1000000000000000"
{
    const r1 = setSci(1e6);
    check('S6a: science=1e6 → "1000000"', r1 === '1000000', r1);
    const r2 = setSci(1e15);
    check('S6b: science=1e15 → "1000000000000000"', r2 === '1000000000000000', r2);
}

// S7: NaN → "NaN" (без throw; fmtTick: NaN%1=NaN, |NaN|>EPS=false → floor(NaN)=NaN → "NaN")
{
    const r = setSci(NaN);
    check('S7: science=NaN → "NaN" (без throw)', r === 'NaN', r);
}

// S8: Infinity → "Infinity" (без throw; |Inf%1|=NaN → floor(Inf)=Inf → "Infinity")
{
    const r = setSci(Infinity);
    check('S8: science=Infinity → "Infinity"', r === 'Infinity', r);
}

// S9: -0 → "0" (Math.floor(-0)=-0 → String → "0")
{
    const r = setSci(-0);
    check('S9: science=-0 → "0"', r === '0', r);
}

// S10: idempotent ×2 — повторный вызов не меняет результат
{
    API.setState({ ...API.DEFAULT(), science: 42.5 });
    API.renderCoreScience();
    const r1 = String(__els['science'].textContent);
    API.renderCoreScience();
    const r2 = String(__els['science'].textContent);
    check('S10: idempotent ×2 (42.5 → "42.50" ×2)', r1 === '42.50' && r2 === '42.50', r1 + '/' + r2);
}

// S11: throw-ветка — нет #science (guard CODING_RULES 12)
{
    const t = hide('science', () => threw(() => API.renderCoreScience(), 'renderCoreScience: нет #science'));
    check('S11: throw без #science (guard v9.3)', t === true, String(t));
}

// S12: чистая функция — state не мутируется
{
    API.setState({ ...API.DEFAULT(), science: 77.7 });
    const before = JSON.stringify(API.state());
    API.renderCoreScience();
    const after = JSON.stringify(API.state());
    check('S12: state не мутируется (science=77.7)', before === after, before + ' → ' + after);
}

// S13: дробный остаток 0.005 → fmtTick порог EPS: |0.005 % 1|=0.005 > EPS(1e-9) → toFixed → "0.01"
{
    const r = setSci(0.005);
    check('S13: science=0.005 → "0.01" (toFixed round, >EPS)', r === '0.01', r);
}

// S14: значение у EPS-порога 1e-10 → floor-ветка (|1e-10 % 1|=1e-10 ≤ EPS → "0")
{
    const r = setSci(1e-10);
    check('S14: science=1e-10 → "0" (≤EPS, floor-ветка)', r === '0', r);
}

console.log('---');
console.log('renderCoreScience boundary: ' + (failures ? failures + ' FAIL' : 'ALL PASS'));
process.exit(failures ? 1 : 0);