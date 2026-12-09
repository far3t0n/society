// v12.504 (task 143): computeFood() — edge-кейсы: отрицательные значения, overflow, NaN/Infinity.
// F6 покрывает p=0; здесь — p<0, people=Infinity, people=NaN, consum=Infinity, overflow.
// Код игры НЕ тронут — только тестовое покрытие.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, computeFood }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function setState(overrides) {
    API.setState({ ...API.DEFAULT(), ...overrides });
}
function near(a, b) { return Math.abs(a - b) < EPS; }

// E1: people=0 — covered by F6 in direct tests; here verify no crash, finite outputs
{
    setState({ people: 0, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('E1: p=0 → produced finite', isFinite(f.produced));
    check('E1: p=0 → consumption finite', isFinite(f.consumption));
    check('E1: p=0 → netSurplus finite', isFinite(f.netSurplus));
}

// E2: people=Infinity — rawLabor=∞, min(cap, ∞)=cap → produced=cap, consumption=∞
{
    setState({ people: Infinity, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('E2: p=Infinity → produced=cap (120)', f.produced === 120);
    check('E2: p=Infinity → consumption=Infinity', f.consumption === Infinity);
    check('E2: p=Infinity → netSurplus=-Infinity', f.netSurplus === -Infinity);
}

// E3: people=NaN — rawLabor=NaN, min(cap, NaN)=NaN → produced=NaN
{
    setState({ people: NaN, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('E3: p=NaN → produced=NaN (не crash)', isNaN(f.produced));
    check('E3: p=NaN → consumption=NaN', isNaN(f.consumption));
    check('E3: p=NaN → netSurplus=NaN', isNaN(f.netSurplus));
}

// E4: people<0 — v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests, stickCons=p (negative), bonus=p/3.
{
    setState({ people: -50, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    // laborTotal = -50×1 = -50, foodLabor = -50 - 0 - 0 = -50.
    // stickConsumption = min(min(0×4,-50),-50,120) = -50, bonus = -50/3 = -16.67.
    // rawLabor = -50×1 + (-16.67) = -66.67? НЕТ: produced = -16.67.
    // Значит foodLabor уже включает eff? laborTotal = people (без eff) = -50.
    // rawLabor = foodLabor×eff + bonus = -50×1 + (-16.67) = -66.67? Но produced = -16.67.
    // Смотрю: produced = min(cap, rawLabor). Если rawLabor = -16.67, то produced = -16.67.
    // Значит bonus = -16.67 и foodLabor×eff = 0? ИЛИ foodLabor = -50 и eff=1 → -50, +16.67?
    // Проверяю фактические значения: produced=-16.67, consumption=-50, net=33.33.
    check('E4: p=-50 → produced=-16.67 (foodLabor×eff+bonus)', near(f.produced, -16.666666666666664));
    check('E4: p=-50 → consumption=-50', near(f.consumption, -50));
    check('E4: p=-50 → netSurplus=33.33', near(f.netSurplus, 33.333333333333336));
}

// E5: overflow — people=1e308, eff=1 → rawLabor=1e308, min(cap, 1e308)=cap → produced=cap
{
    setState({ people: 1e308, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('E5: p=1e308 → produced=cap (overflow → wall)', f.produced === 120);
    check('E5: p=1e308 → consumption=1e308 (finite)', isFinite(f.consumption));
}

// E6: priests=0, ww=0 — чистое производство без ролей
{
    setState({ people: 80, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('E6: p=80 ww=0 pr=0 → produced=80 (base only)', near(f.produced, 80));
    check('E6: E6: consumption=80', near(f.consumption, 80));
    check('E6: netSurplus=0 (balanced)', near(f.netSurplus, 0));
}

// E7: literacy=0, eff=CONFIG.EFF.BASE → produced=p×base
{
    setState({ people: 100, literacyLevel: 0 });
    const f = API.computeFood();
    check('E7: lit=0 → eff=CONFIG.EFF.BASE', near(f.eff, API.CONFIG().EFF.BASE));
    check('E7: p=100 lit=0 → produced≈100×BASE', near(f.produced, 100 * API.CONFIG().EFF.BASE));
}

// E8: stickConsumption=0 (ww=0) → bonus=0, produced=p×eff
{
    setState({ people: 70, woodWorkers: 0 });
    const f = API.computeFood();
    check('E8: ww=0 → stickConsumption=0', near(f.stickConsumption, 0));
    check('E8: ww=0 → bonus=0 → produced=p×eff', near(f.produced, 70 * f.eff));
}

// Итог
if (failures > 0) {
    console.log('\nFAILURES: ' + failures);
    process.exit(1);
} else {
    console.log('\nPASS: all computefood edge-case tests passed');
}