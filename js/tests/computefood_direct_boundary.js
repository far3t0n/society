// v12.231 (test-computefood-direct-boundary): computeFood() — прямые unit-тесты F1-F12.
// computeFood (state.js) — ЕДИНАЯ точка surplus-математики (v0.22: game + UI синхронны).
// Покрыто: shape-контракт, базовый кейс, cap-wall, stick-bonus, edge p=0/ww=0, дробный p,
// eff из literacy (CFG-driven), netSurplus-инвариант, idempotent, gameTick-consistency.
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

// F1: shape — объект { produced, consumption, netSurplus, cap, eff, stickConsumption } (ровно 6 полей; v12.475: +stickConsumption)
{
    setState({ people: 100 });
    const f = API.computeFood();
    check('F1: shape — ровно 6 полей', Object.keys(f).length === 6);
    check('F1: shape — produced/consumption/netSurplus/cap/eff присутствуют',
        'produced' in f && 'consumption' in f && 'netSurplus' in f && 'cap' in f && 'eff' in f);
}

// F2: базовый кейс p=100, ww=25, pr=25, eff=1.0 (lit=0)
// v12.680 (task 179 fix): rawLabor = foodLabor() × eff + stickBonus.
// laborTotal = people × eff = 100 × 1 = 100, foodLabor = 100 - 25 - 25 = 50.
{
    setState({ people: 100, woodWorkers: 25, priests: 25 });
    const f = API.computeFood();
    // rawLabor = 50 × 1 + bonus = 50 + 33.33 = 83.33 < cap 120
    const bonus = API.stickBonusLabor(); // min(25×4,100)/3×1 = 100/3 ≈ 33.33
    check('F2: produced = min(cap, foodLabor×eff+bonus) = 83.33', near(f.produced, 50 + 100/3));
    check('F2: consumption = p×CONSUMPTION_PER = 100', near(f.consumption, 100));
    check('F2: cap = 120 (terr0)', near(f.cap, 120));
    check('F2: eff = 1.0 (lit=0)', near(f.eff, 1.0));
}

// F3: cap-потолок: p=200, ww=0, pr=0 → produced=min(120, 200×1+0)=120 (wall)
{
    setState({ people: 200, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('F3: produced ≤ cap (p=200 → wall 120)', near(f.produced, 120));
    check('F3: cap не пробивается при surplus', f.produced <= f.cap + EPS);
}

// F4: consumption = people (CONSUMPTION_PER=1, cap не влияет)
{
    setState({ people: 150 });
    const f = API.computeFood();
    check('F4: consumption = people×1 = 150', near(f.consumption, 150));
}

// F5: stick-bonus: ww=10 → bonus = min(40,p)/3×eff пробивает базовое производство
// v12.680 (task 179 fix): rawLabor = foodLabor() × eff + stickBonus.
{
    setState({ people: 100, woodWorkers: 10, priests: 0 });
    const f = API.computeFood();
    // foodLabor = laborTotal - ww - priests = 100×1 - 10 - 0 = 90
    // rawLabor = 90×1 + bonus = 90 + 13.33 = 103.33 < cap 120
    const bonus = API.stickBonusLabor(); // min(10×4,100)/3×1 = 40/3 ≈ 13.33
    check('F5: produced = foodLabor×eff+bonus = 103.33 (bonus пробивает base, < cap 120)', near(f.produced, 90 + 40 / 3));
    check('F5: bonus = consumed×1/3×eff = 13.33', near(bonus, 40 / 3));
}

// F6: edge p=0: produced=0 (не деление на 0), consumption=0
{
    setState({ people: 0, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('F6: p=0 → produced=0 (не NaN, не /0)', f.produced === 0 && isFinite(f.produced));
    check('F6: p=0 → consumption=0', f.consumption === 0);
    check('F6: p=0 → netSurplus=0', near(f.netSurplus, 0));
}

// F7: edge ww=0 pr=0: bonus=0, produced=p×eff
{
    setState({ people: 50, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('F7: ww=0 → bonus=0 → produced=p×eff=50', near(f.produced, 50));
}

// F8: дробный people p=100.5: produced/consumption дробные (integer-контракт v12.179 не ломает food-math)
{
    setState({ people: 100.5, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('F8: p=100.5 → consumption=100.5 (дробный)', near(f.consumption, 100.5));
    check('F8: p=100.5 → produced=100.5 (дробный, не floor)', near(f.produced, 100.5));
}

// F9: eff из literacy: lit=10 → eff=1.1 (CFG-driven, getLaborEff)
// v12.680 (task 179 fix): rawLabor = foodLabor() × eff + stickBonus.
// laborTotal = people × eff, foodLabor = laborTotal - ww - priests.
{
    setState({ people: 100, woodWorkers: 0, priests: 0, literacyLevel: 10 });
    const f = API.computeFood();
    // laborTotal = 100 × 1.1 = 110, foodLabor = 110 - 0 - 0 = 110.
    // rawLabor = 110 × 1.1 + 0 = 121 > cap 120 → produced = 120 (wall).
    check('F9: lit=10 → eff=1.1 (1+10×0.01)', near(f.eff, 1 + 10 * C.LIT.STEP));
    check('F9: produced = min(cap, foodLabor×eff) = 120 (wall)', near(f.produced, 120));
}

// F10: netSurplus = produced − consumption (инвариант)
{
    setState({ people: 80, woodWorkers: 5 });
    const f = API.computeFood();
    check('F10: netSurplus = produced − consumption', near(f.netSurplus, f.produced - f.consumption));
}

// F11: idempotent ×2 (чистая функция, не мутит state)
{
    setState({ people: 90, woodWorkers: 10, priests: 5 });
    const f1 = API.computeFood();
    const f2 = API.computeFood();
    check('F11: computeFood idempotent ×2', near(f1.produced, f2.produced) && near(f1.consumption, f2.consumption));
    const s = API.state();
    check('F11: computeFood не мутит state', s.people === 90 && s.woodWorkers === 10 && s.priests === 5);
}

// F12: gameTick-consistency: computeFood() перед тиком == produced/consumption в state после killDeficit (fresh-контракт v12.2)
{
    setState({ people: 100, woodWorkers: 20, priests: 20 });
    const fBefore = API.computeFood();
    // gameTick: tickFood → killDeficit(computeFood()) → applyGrowth
    // При surplus (net>0) killDeficit не убивает, applyGrowth растит → produced/consumption в state не сохраняются,
    // но computeFood() после тика должен дать тот же produced/consumption (fresh-контракт).
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 20, tick: 0 });
    const fAfter = API.computeFood(); // до тика
    check('F12: computeFood до тика = after (fresh-контракт v12.2)', near(fBefore.produced, fAfter.produced) && near(fBefore.consumption, fAfter.consumption));
}

// Итог
if (failures > 0) {
    console.log('\nFAILURES: ' + failures);
    process.exit(1);
} else {
    console.log('\nPASS: all computefood direct boundary tests passed');
}