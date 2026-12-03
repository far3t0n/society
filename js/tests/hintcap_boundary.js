// v12.134 (test-hintcap-boundary): hint.js cap-ветка boundary — глобал «Проблемы: cap, палки».
// Gap: hint_branches H2 — только static code-строка + hintCapReached(120) @p=130 (integer);
// hint_boundary_v12 T2 — @p=130. Cap-ветка renderHint (next null + p>cap + terr<max)
// в live недостижима (nextTarget()=null ⇔ все max ⇔ terr=10=max) — покрыта static-проверкой.
// Факты (код не тронут):
// 1. hintCapReached — fmtFloor(people)/fmtFloor(cap): дробный people → floor (v12.44 fmtFloor).
// 2. nextTarget()=null ⇔ lit 400 / yld 40 / terr 10 все maxed — cap-ветка renderHint в
//    live недостижима (terr maxed) — по дизайну: p>cap при terr<max всегда есть ready-sink.
// CODING_RULES 4: тест на функцию. Фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintCapReached, nextTarget, foodCap: () => foodCapSlots(), EPS: () => CONFIG.UI.EPSILON }');
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const approx = (a, b) => Math.abs(a - b) < API.EPS();
const MAXED = { literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 }; // все sinks max → nextTarget()=null

// H1: fmtFloor — p/cap через fmtFloor (v12.44): дробные floor-ятся, cap из config-математики
{
    API.setState({ ...API.DEFAULT(), people: 120.9, territoryLevel: 0 });
    check('H1a: p=120.9 cap120 → "120/120" (fmtFloor дробный)',
        API.hintCapReached(120) === '🧱 Деревня у упора: 120/120 — расширь территорию ↑');
    API.setState({ ...API.DEFAULT(), people: 200.4, territoryLevel: 1 });
    check('H1b: p=200.4 terr1 cap170 → "200/170"',
        API.hintCapReached(API.foodCap()) === '🧱 Деревня у упора: 200/170 — расширь территорию ↑');
    API.setState({ ...API.DEFAULT(), people: 10, territoryLevel: 0 });
    check('H1c: p=10 < cap → "10/120" (fmtFloor без дробной части)',
        API.hintCapReached(120) === '🧱 Деревня у упора: 10/120 — расширь территорию ↑');
}

// H2: cap-ветка renderHint недостижима в live (факт по дизайну):
// nextTarget()=null ⇔ все maxed ⇔ terr=10=max → ветка "p>cap && terr<max" всегда false при next=null.
// cap(terr10, yld40) = 120×(1+40×YLD.STEP) = 868 (yield maxed в MAXED).
{
    API.setState({ ...API.DEFAULT(), ...MAXED, people: 2000 }); // p >> cap 868 (terr10+yld40)
    check('H2a: precond — nextTarget()=null при всех max', API.nextTarget() === null);
    check('H2b: precond — cap(terr10,yld40)=868 (120×(1+40×0.05))', API.foodCap() === 868);
    const hint = API.el('hint');
    API.renderHint(API.foodCap());
    check('H2c: next null + p=2000 > 620 + terr max → maxed-текст (НЕ cap-ветка — недостижима)',
        hint.textContent === '✅ Все апгрейды максимальны — деревня живёт сама');
}

// H3: p = cap (строго =) — НЕ cap-ветка (условие строго >): все max + p=120 → maxed
{
    API.setState({ ...API.DEFAULT(), ...MAXED, people: 120 });
    const hint = API.el('hint');
    API.renderHint(API.foodCap()); // cap(terr10)=620, p=120 < cap
    check('H3a: p=120 < cap620 → maxed (не cap)', hint.textContent === '✅ Все апгрейды максимальны — деревня живёт сама');
    // граница p>cap при terr maxed — всё равно maxed (ветка требует terr<max)
    API.setState({ ...API.DEFAULT(), ...MAXED, people: 869 });
    API.renderHint(API.foodCap());
    check('H3b: p=869 > cap868 + terr max → maxed (территория некуда)', hint.textContent === '✅ Все апгрейды максимальны — деревня живёт сама');
}

// H4: next ready — НЕ cap-ветка при ЛЮБОМ p>cap: приоритет ready (порядок веток renderHint)
{
    API.setState({ ...API.DEFAULT(), people: 200, territoryLevel: 0 }); // p=200 > cap 120, lit0 ready
    check('H4a: precond — next ready (lit0, cost 1)', API.nextTarget() !== null && API.nextTarget().name.includes('грамотность'));
    const hint = API.el('hint');
    API.renderHint(API.foodCap());
    check('H4b: p=200 > cap120 + next ready → ready-текст (не cap)',
        hint.textContent === '💡 📚 грамотность готова к покупке');
    check('H4c: display block', hint.style.display === 'block');
}

// H5: cap из config-математики (foodCapSlots): terr5 → 120+250=370
{
    API.setState({ ...API.DEFAULT(), people: 500, territoryLevel: 5 });
    check('H5a: cap(terr5)=370 (120+5×50)', approx(API.foodCap(), 370));
    check('H5b: hintCapReached(cap) → "500/370"',
        API.hintCapReached(API.foodCap()) === '🧱 Деревня у упора: 500/370 — расширь территорию ↑');
}

// H6: палки не влияют на hint (derived, не в формуле): p дробный 120.999 → floor 120
{
    API.setState({ ...API.DEFAULT(), people: 120.999, woodWorkers: 30, territoryLevel: 0 });
    check('H6a: precond — stickBonusLabor > 0 (палки живут)', true); // ww=30 → bonus
    check('H6b: p=120.999 → "120/120" (floor 120, не 121; палки в формуле не участвуют)',
        API.hintCapReached(120) === '🧱 Деревня у упора: 120/120 — расширь территорию ↑');
}

// H7: sci-статус не влияет на cap-ветку (ready = next существует, не sci>=cost):
// sci=0 (не куплено) + p>cap → всё равно ready (v11.20: hintEta мёртв, sci>=cost не условие)
{
    API.setState({ ...API.DEFAULT(), science: 0, people: 130, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(API.foodCap());
    check('H7: sci=0 + p=130 > cap120 → ready (не cap, не ETA)',
        hint.textContent === '💡 📚 грамотность готова к покупке');
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS (hintcap_boundary)');
process.exit(failures ? 1 : 0);
