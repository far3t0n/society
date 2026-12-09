// v12.385 (test-computefood-consistency-boundary): computeFood() — инварианты food-объекта C1-C15.
// computeFood (state.js:121) — ЕДИНАЯ точка food-математики. Gap: существующие тесты (computefood_direct F1-F12,
// computefood_capwall, computefood_integration, foodcap_*) проверяют happy-path и отдельные поля,
// но НЕ проверяют cross-field инварианты food-объекта как систему: produced>=0 при всех состояниях,
// consumption==people (CONSUMPTION_PER=1, cap не влияет), produced<=cap ВСЕГДА, produced<=rawLabor (cap-limit),
// cap=terr*(1+yield*STEP) 1:1 с foodCapSlots, eff==getLaborEff() 1:1, monotonicity yield/terr/lit/p/ww,
// produced>=consumption⇔growth-возможен, wall-инвариант p>=cap⇒net<=0, people-limited p<cap без bonus⇒produced=p*eff,
// purity+idempotent на смешанных состояниях, negative/zero edge (p=0 при cap>0), большие значения.
// Код игры НЕ тронут — только тестовое покрытие.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, computeFood, getLaborEff, foodCapSlots, stickBonusLabor }');

const EPS = API.EPS();
const C = API.CONFIG();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function near(a, b) { return Math.abs(a - b) < EPS; }
function setState(overrides) {
    API.setState({ ...API.DEFAULT(), ...overrides });
}

// C1: produced >= 0 при ВСЕХ состояниях (нет отрицательного производства)
{
    const cases = [
        { people: 0 }, { people: 100 }, { people: 1000 },
        { people: 100, woodWorkers: 0 }, { people: 50, woodWorkers: 50 },
        { people: 200, territoryLevel: 9, yieldLevel: 13 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        if (API.computeFood().produced < 0) allOk = false;
    }
    check('C1: produced >= 0 во всех 6 состояниях', allOk);
}

// C2: consumption === people × CONSUMPTION_PER ВСЕГДА (cap/terr/yield/lit/ww НЕ влияют)
{
    const cases = [
        { people: 100 }, { people: 0 }, { people: 100.5 },
        { people: 100, territoryLevel: 9, yieldLevel: 13 },
        { people: 100, literacyLevel: 10 },
        { people: 100, woodWorkers: 1000 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        const f = API.computeFood();
        if (!near(f.consumption, c.people * C.FOOD.CONSUMPTION_PER)) allOk = false;
    }
    check('C2: consumption = people×CONSUMPTION_PER во всех 6 состояниях (cap не влияет)', allOk);
}

// C3: produced <= cap ВСЕГДА (B15/B26: cap ограничивает ВЕСЬ harvest, включая bonus)
{
    const cases = [
        { people: 200, woodWorkers: 100 }, { people: 100, woodWorkers: 1000 },
        { people: 1000000, woodWorkers: 500000 },
        { people: 100, literacyLevel: 10, woodWorkers: 1000 },
        { people: 500, territoryLevel: 0, yieldLevel: 0 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        const f = API.computeFood();
        if (f.produced > f.cap + EPS) allOk = false;
    }
    check('C3: produced <= cap во всех 5 состояниях (нет пробоя cap)', allOk);
}

// C4: produced === min(cap, rawLabor) ТОЧНО (cap-limited ⇔ people-limited, B15)
// v12.680 (task 179 fix): rawLabor = foodLabor() × eff + stickBonus.
// laborTotal = people × eff, foodLabor = laborTotal - ww - priests.
{
    setState({ people: 30, woodWorkers: 5, priests: 0 });
    const f = API.computeFood();
    const laborTotal = 30 * f.eff; // 30 × 1 = 30
    const foodLabor = laborTotal - 5 - 0; // 25
    const rawLabor = foodLabor * f.eff + API.stickBonusLabor(); // 25 + bonus
    check('C4: produced = min(cap, rawLabor) — people-limited (raw < cap)', near(f.produced, Math.min(f.cap, rawLabor)));
    setState({ people: 500, woodWorkers: 100, priests: 0 });
    const f2 = API.computeFood();
    const laborTotal2 = 500 * f2.eff;
    const foodLabor2 = laborTotal2 - 100 - 0;
    const rawLabor2 = foodLabor2 * f2.eff + API.stickBonusLabor();
    check('C4: produced = min(cap, rawLabor) — cap-limited (raw > cap)', near(f2.produced, f2.cap) && rawLabor2 > f2.cap);
}

// C5: cap === foodCapSlots() 1:1 (единая точка, v0.22 — нет дубля формулы)
{
    const cases = [
        { territoryLevel: 0, yieldLevel: 0 }, { territoryLevel: 9, yieldLevel: 13 },
        { territoryLevel: 5, yieldLevel: 0 }, { territoryLevel: 0, yieldLevel: 10 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        if (!near(API.computeFood().cap, API.foodCapSlots())) allOk = false;
    }
    check('C5: cap === foodCapSlots() во всех 4 состояниях', allOk);
}

// C6: eff === getLaborEff() 1:1 (lit-формула, M не влияет на food-math)
{
    const cases = [
        { literacyLevel: 0 }, { literacyLevel: 10 }, { literacyLevel: 100 },
        { literacyLevel: 5, prestige: 3 } // prestige НЕ влияет на eff
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        if (!near(API.computeFood().eff, API.getLaborEff())) allOk = false;
    }
    check('C6: eff === getLaborEff() во всех 4 состояниях (prestige не влияет)', allOk);
}

// C7: monotonicity yield: produced↑ при yield↑ (terr/ww/p фикс, cap↑ → produced↑ пока people-limited не сломался)
{
    setState({ people: 100, woodWorkers: 0, yieldLevel: 0, territoryLevel: 2 });
    const y0 = API.computeFood().cap;
    setState({ people: 100, woodWorkers: 0, yieldLevel: 5, territoryLevel: 2 });
    const y5 = API.computeFood().cap;
    check('C7: yield 0→5 → cap↑ (terr2 фикс)', y5 > y0 + EPS);
}

// C8: monotonicity terr: produced↑ при terr↑ (cap↑ пока people-limited)
{
    setState({ people: 100, woodWorkers: 50, yieldLevel: 0, territoryLevel: 0 });
    const p0 = API.computeFood().produced;
    setState({ people: 100, woodWorkers: 50, yieldLevel: 0, territoryLevel: 5 });
    const p5 = API.computeFood().produced;
    check('C8: terr 0→5 → produced не убавился (cap↑ при ww-фикс)', p5 >= p0 - EPS);
}

// C9: monotonicity lit: produced↑ при lit↑ (eff↑ → rawLabor↑ → produced↑ пока cap не wall)
// v12.680 (task 179 fix): laborTotal = people × eff, foodLabor = laborTotal - ww - priests.
{
    setState({ people: 50, woodWorkers: 0, priests: 0, literacyLevel: 0 });
    const l0 = API.computeFood().produced;
    setState({ people: 50, woodWorkers: 0, priests: 0, literacyLevel: 10 });
    const l10 = API.computeFood().produced;
    // lit=0: foodLabor = 50×1 = 50, produced = 50.
    // lit=10: laborTotal = 50×1.1 = 55, foodLabor = 55, produced = 55×1.1 = 60.5.
    check('C9: lit 0→10 → produced↑ (50→60.5, eff-буст)', near(l0, 50) && near(l10, 60.5));
}

// C10: monotonicity p: produced↑ при p↑ (cap не активен)
{
    setState({ people: 20, woodWorkers: 0 });
    const p20 = API.computeFood().produced;
    setState({ people: 60, woodWorkers: 0 });
    const p60 = API.computeFood().produced;
    check('C10: p 20→60 → produced↑ (people-limited)', p60 > p20);
}

// C11: monotonicity ww: bonus↑ при ww↑ (p<cap: produced↑)
// v12.680 (task 179 fix): laborTotal = people × eff, foodLabor = laborTotal - ww - priests.
{
    setState({ people: 100, woodWorkers: 0, priests: 0 });
    const w0 = API.computeFood().produced;
    setState({ people: 100, woodWorkers: 5, priests: 0 });
    const w5 = API.computeFood().produced;
    // ww=0: foodLabor = 100×1 = 100, produced = 100.
    // ww=5: laborTotal = 100×1 = 100, foodLabor = 100-5 = 95, produced = 95 + bonus(6.67) = 101.67.
    check('C11: ww 0→5 → produced↑ (bonus пробивает)', near(w0, 100) && near(w5, 95 + 20 / 3));
}

// C12: produced >= consumption ⇔ netSurplus >= 0 (тождество, growth-возможен)
{
    const cases = [
        { people: 100, woodWorkers: 0 }, { people: 50, woodWorkers: 0 },
        { people: 200, woodWorkers: 0 }, { people: 0, woodWorkers: 0 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        const f = API.computeFood();
        const posNet = f.produced >= f.consumption - EPS;
        const posSurplus = f.netSurplus >= -EPS;
        if (posNet !== posSurplus) allOk = false;
    }
    check('C12: produced>=consumption ⇔ netSurplus>=0 во всех 4 состояниях', allOk);
}

// C13: wall-инвариант: p >= cap → netSurplus <= 0 (рост невозможен при wall)
{
    const cases = [
        { people: 120, woodWorkers: 0 }, { people: 200, woodWorkers: 50 },
        { people: 120, woodWorkers: 5, territoryLevel: 0, yieldLevel: 0 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        const f = API.computeFood();
        if (c.people >= f.cap - EPS && f.netSurplus > EPS) allOk = false;
    }
    check('C13: p>=cap → netSurplus<=0 (wall: нет роста) во всех 3 состояниях', allOk);
}

// C14: people-limited: ww=0 → produced = foodLabor×eff ТОЧНО (нет hidden bonus при ww=0)
// v12.680 (task 179 fix): laborTotal = people × eff, foodLabor = laborTotal - ww - priests.
{
    const cases = [
        { people: 50, woodWorkers: 0, priests: 0, literacyLevel: 0 },
        { people: 100, woodWorkers: 0, priests: 0, literacyLevel: 5 },
        { people: 10.5, woodWorkers: 0, priests: 0, literacyLevel: 0 }
    ];
    let allOk = true;
    for (const c of cases) {
        setState(c);
        const f = API.computeFood();
        // laborTotal = people × eff, foodLabor = laborTotal - 0 - 0 = laborTotal.
        // produced = foodLabor × eff = (people × eff) × eff = people × eff².
        if (!near(f.produced, c.people * f.eff * f.eff)) allOk = false;
    }
    check('C14: ww=0 → produced = people×eff² ТОЧНО во всех 3 состояниях', allOk);
}

// C15: purity+idempotent на смешанных состояниях: ×2 идентичны, state не мутирован
{
    setState({ people: 137, woodWorkers: 23, priests: 11, literacyLevel: 4, territoryLevel: 2, yieldLevel: 6 });
    const f1 = API.computeFood();
    const sBefore = JSON.stringify(API.state());
    const f2 = API.computeFood();
    const sAfter = JSON.stringify(API.state());
    check('C15: ×2 идентичны (produced/consumption/net/cap/eff)',
        near(f1.produced, f2.produced) && near(f1.consumption, f2.consumption) &&
        near(f1.netSurplus, f2.netSurplus) && near(f1.cap, f2.cap) && near(f1.eff, f2.eff));
    check('C15: state не мутирован', sBefore === sAfter);
}

// Итог
if (failures > 0) {
    console.log('\nFAILURES: ' + failures);
    process.exit(1);
} else {
    console.log('\nPASS: all computefood consistency boundary tests passed');
}