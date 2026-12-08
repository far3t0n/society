// v12.474 (test-coretick-boundary): renderCoreTick() (js/core.js:96) — 0 прямых unit-тестов
// изолированно (только transitively через renderCoreMeta в rendercoremeta_boundary.js M1-M5
// и 1 check в core_render.js v11.23 tick=42). Gap: noTick-ветка, fmtTick дробный,
// idempotent, throw-guard, cache-контракт #tick.
// T1-T8: базовый рендер + noTick + дробный tick + throw + idempotent + cache.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderCoreTick, CORE_ELS, invalidateCoreEls, CONFIG: () => CONFIG }');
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
function invalidate() { if (API.invalidateCoreEls) API.invalidateCoreEls(); }
function hide(id, fn) {
    invalidate();
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    try { return fn(); } finally { API.document.getElementById = r; }
}

function setTick(v) {
    API.setState({ ...API.DEFAULT(), tick: v });
    API.renderCoreTick(false);
    return String(__els['tick'].textContent);
}

// T1: tick=7 → "7" (целый, fmtTick integer-ветка)
{
    const r = setTick(7);
    check('T1: tick=7 → "7"', r === '7', r);
}

// T2: noTick=true → className 'st-delta' (base без бейджа), textContent — номер тика (fmtTick)
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.renderCoreTick(true);
    check('T2: noTick=true → className "st-delta" (base, no badge)', __els['tick'].className === 'st-delta', __els['tick'].className);
    check('T2: noTick=true → textContent = fmtTick(5) = "5"', String(__els['tick'].textContent) === '5', __els['tick'].textContent);
}

// T3: дробный tick=0.5 → "0.50" (fmtTick fractional-ветка)
{
    const r = setTick(0.5);
    check('T3: tick=0.5 → "0.50"', r === '0.50', r);
}

// T4: tick=123 → "123" (трёхзначный)
{
    const r = setTick(123);
    check('T4: tick=123 → "123"', r === '123', r);
}

// T5: throw при missing #tick (coreEl guard, CODING_RULES 12)
{
    invalidate();
    const r = threw(() => hide('tick', () => API.renderCoreTick(false)), 'renderCoreTick: нет #tick');
    check('T5: throw при missing #tick', r);
}

// T6: idempotent ×2 (два вызова без мутации state/DOM)
{
    API.setState({ ...API.DEFAULT(), tick: 42 });
    API.renderCoreTick(false);
    const txt1 = String(__els['tick'].textContent);
    API.renderCoreTick(false);
    const txt2 = String(__els['tick'].textContent);
    check('T6: idempotent ×2 — textContent стабилен', txt1 === txt2 && txt1 === '42', txt1 + '/' + txt2);
}

// T7: state.tick !== DOM после setState — refresh работает (DOM обновляется при следующем вызове)
{
    API.setState({ ...API.DEFAULT(), tick: 10 });
    API.renderCoreTick(false);
    check('T7a: tick=10 → "10"', String(__els['tick'].textContent) === '10', __els['tick'].textContent);
    API.setState({ ...API.DEFAULT(), tick: 20 });
    // DOM ещё старый (рендер не вызван)
    check('T7b: DOM stale до renderCoreTick', String(__els['tick'].textContent) === '10', __els['tick'].textContent);
    API.renderCoreTick(false);
    check('T7c: DOM refreshed после renderCoreTick', String(__els['tick'].textContent) === '20', __els['tick'].textContent);
}

// T8: cache-контракт — #tick кэшируется в CORE_ELS (v12.441 optimize-core-resources-dom-cache)
{
    invalidate();
    API.setState({ ...API.DEFAULT(), tick: 99 });
    API.renderCoreTick(false);
    check('T8a: CORE_ELS.tick exists после renderCoreTick', 'tick' in API.CORE_ELS);
    const el1 = API.CORE_ELS.tick;
    API.renderCoreTick(false);
    check('T8b: cache hit — тот же DOM-узел', API.CORE_ELS.tick === el1);
    check('T8c: tick=99 → "99"', String(__els['tick'].textContent) === '99', __els['tick'].textContent);
}

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('coretick_boundary: ALL PASS');