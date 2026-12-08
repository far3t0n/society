// v12.476 (test-stickcons-passthrough-boundary): контракт passthrough pre-computed stickCons (v12.475).
// Gap: equipment_boundary/donutwoodpct_boundary вызывают subfunctions БЕЗ аргумента (live-fallback),
// renderdonut_boundary R1-R12 — renderDonut(cap) без stickCons. 0 прямых тестов:
// (a) pre-computed ИСПОЛЬЗУЕТСЯ (не live), (b) divergence pre-computed vs live (stale-safe),
// (c) passthrough через оркестраторы, (d) woodEl textContent, (e) fallback null/NaN, (f) purity.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, stickConsumption, renderCoreEquipment, renderCoreResources, renderCore, renderDonut, donutWoodPct, invalidateCoreEls, invalidateUiCache, CONFIG: () => CONFIG }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  [got: ' + detail + ']'));
    if (!cond) failures++;
}
function st(people, ww, extra) {
    API.setState(Object.assign({ ...API.DEFAULT(), people, woodWorkers: ww, territoryLevel: 0, yieldLevel: 0 }, extra || {}));
}
function eqOut() {
    return { txt: String(__els['stickTicks'].textContent), width: __els['eq-fill'].style.width, eq0: __els['eq-fill'].classList._set.has('eq-0') };
}

// S1: pre-computed 20 при live=40 (ww=10,p=100) → eq = 20% (использован ARG, не live)
{
    API.invalidateCoreEls();
    st(100, 10);
    check('S1a: live stickConsumption() = 40 (precond)', API.stickConsumption() === 40, API.stickConsumption());
    API.renderCoreEquipment(20);
    const e = eqOut();
    check('S1: renderCoreEquipment(20) → eq=20% (pre-computed, не live 40%)', e.txt === '20%' && e.width === '20%', e.txt + '/' + e.width);
}

// S2: divergence — computeFood при ww=10 (cons=40), затем ww=25 (live=100):
//     render с food.stickConsumption=40 → eq по 40 (stale-safe: значение на момент computeFood)
{
    API.invalidateCoreEls();
    st(100, 10);
    const food = API.computeFood();
    check('S2a: food.stickConsumption = 40 на момент computeFood', food.stickConsumption === 40, food.stickConsumption);
    st(100, 25); // live теперь min(100,100,120)=100
    check('S2b: live stickConsumption() = 100 после смены ww', API.stickConsumption() === 100, API.stickConsumption());
    API.renderCoreEquipment(food.stickConsumption);
    const e = eqOut();
    check('S2: render(pre-computed 40) при live=100 → eq=40% (arg, не live)', e.txt === '40%' && e.width === '40%', e.txt + '/' + e.width);
}

// S3: renderCoreResources(food, false, cons) → #stickTicks по pre-computed
{
    API.invalidateCoreEls();
    st(100, 10);
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false, 30);
    const e = eqOut();
    check('S3: renderCoreResources(...,30) → #stickTicks=30% (passthrough)', e.txt === '30%', e.txt);
}

// S4: renderCore(food, false, d, cons) → #stickTicks по pre-computed (через Resources)
{
    API.invalidateCoreEls();
    st(100, 10, { science: 1 });
    API.renderCore({ produced: 0, consumption: 0, netSurplus: 0 }, false, { people: 0, sci: 0 }, 15);
    const e = eqOut();
    check('S4: renderCore(...,15) → #stickTicks=15% (passthrough через оркестратор)', e.txt === '15%', e.txt);
}

// S5: renderDonut(cap, cons) → donut-wood.textContent = "prod/cons" (pre-computed в знаменателе)
{
    API.invalidateUiCache();
    st(100, 10); // prod=40, live cons=40
    API.renderDonut(120, 25); // pre-computed 25 ≠ live 40
    check('S5: donut-wood = "40/25" (pre-computed cons в знаменателе)', String(__els['donut-wood'].textContent) === '40/25', __els['donut-wood'].textContent);
}

// S6: donutWoodPct(fp, cons) по pre-computed: p=100, fp=50, cons=20 → min(50, 20)=20
{
    st(100, 10);
    const wp = API.donutWoodPct(50, 20);
    check('S6: donutWoodPct(50,20) → 20 (pre-computed)', Math.abs(wp - 20) < 1e-9, wp);
}

// S7: divergence donut — cons=40 pre-computed vs live=100 → woodPct по 40
{
    st(100, 25); // live cons=100
    const wp = API.donutWoodPct(50, 40);
    check('S7: donutWoodPct(50,40) при live=100 → 40 (arg, не live 50)', Math.abs(wp - 40) < 1e-9, wp);
}

// S8: fallback undefined → live stickConsumption() (контракт v12.475)
{
    API.invalidateCoreEls();
    st(100, 10); // live cons=40
    API.renderCoreEquipment(undefined);
    const e = eqOut();
    check('S8: renderCoreEquipment(undefined) → live 40% (fallback)', e.txt === '40%', e.txt);
}

// S9: fallback null → live (guard строгий === undefined, null НЕ под fallback → eq=NaN%? НЕТ:
//     null !== undefined → stickCons остаётся null → eq = null/max(1,p) = 0 → eqPct=0. ФАКТ-контракт.)
{
    API.invalidateCoreEls();
    st(100, 10);
    API.renderCoreEquipment(null);
    const e = eqOut();
    check('S9: renderCoreEquipment(null) → eq=0% (null не под строгим ===undefined, null/math=0)', e.txt === '0%' && e.eq0, e.txt);
}

// S10: NaN → НЕ fallback (NaN !== undefined) → NaN width (ФАКТ: guard только undefined)
{
    API.invalidateCoreEls();
    st(100, 10);
    API.renderCoreEquipment(NaN);
    const e = eqOut();
    check('S10: renderCoreEquipment(NaN) → width "NaN%" (нет NaN-guard, факт)', e.width === 'NaN%', e.width);
}

// S11: idempotent ×2 — одинаковый результат при повторе
{
    API.invalidateCoreEls();
    st(100, 10);
    API.renderCoreEquipment(20);
    const a = eqOut();
    API.renderCoreEquipment(20);
    const b = eqOut();
    check('S11: idempotent ×2', a.txt === b.txt && a.width === b.width && a.txt === '20%', a.txt + '/' + b.txt);
}

// S12: purity — render/donut не мутируют state
{
    st(100, 10);
    const before = JSON.stringify(API.state());
    API.renderCoreEquipment(20);
    API.donutWoodPct(50, 20);
    API.invalidateUiCache();
    API.renderDonut(120, 25);
    check('S12: purity — state не мутирован', JSON.stringify(API.state()) === before, JSON.stringify(API.state()));
}

// S13: computeFood().stickConsumption === stickConsumption() (значение = live на момент вызова)
{
    st(100, 10);
    const f = API.computeFood();
    check('S13: food.stickConsumption === live (единый computed value)', f.stickConsumption === API.stickConsumption(), f.stickConsumption);
}

// S14: pre-computed 0 → eq 0% + eq-0 класс
{
    API.invalidateCoreEls();
    st(100, 10);
    API.renderCoreEquipment(0);
    const e = eqOut();
    check('S14: renderCoreEquipment(0) → 0% + eq-0', e.txt === '0%' && e.eq0, e.txt);
}

// S15: большие значения — cons=1000, p=100 → eqPct=100 (pct clamp, не throw)
{
    API.invalidateCoreEls();
    st(100, 10);
    let out = null, threw = false;
    try { API.renderCoreEquipment(1000); out = eqOut(); } catch (e) { threw = true; }
    check('S15: renderCoreEquipment(1000) → 100% (clamp, не throw)', !threw && out.txt === '100%', threw ? 'threw' : out.txt);
}

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('stickcons_passthrough_boundary: ALL PASS');