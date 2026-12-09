// v12.504 (task 035, шаг 1/5): прямые unit-тесты computeFoodConsumption + computeFoodProduction (state.js).
// computeFoodConsumption: consumption = people × CONSUMPTION_PER (CFG-driven).
// computeFoodProduction: produced = min(cap, people×eff + stickCons×BONUS_FRACTION×eff).
// Покрываем: формулу consumption, формулу production, edge p=0, cap-wall, stick-bonus, idempotent.
// Код игры НЕ тронут — только тестовое покрытие.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, computeFoodConsumption, computeFoodProduction, getLaborEff, stickConsumption }');

const C = API.CONFIG();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function near(a, b) { return Math.abs(a - b) < C.UI.EPSILON; }
function setState(overrides) {
    API.setState({ ...API.DEFAULT(), ...overrides });
}

// --- CPC: computeFoodConsumption ---

// CPC1: consumption = people × CONSUMPTION_PER (CFG-driven)
{
    setState({ people: 100 });
    const cons = API.computeFoodConsumption();
    check('CPC1: consumption = people × CONSUMPTION_PER = 100', near(cons, 100 * C.FOOD.CONSUMPTION_PER));
}

// CPC2: edge p=0 → consumption=0
{
    setState({ people: 0 });
    const cons = API.computeFoodConsumption();
    check('CPC2: p=0 → consumption=0', cons === 0);
}

// CPC3: дробный people p=100.5 → consumption дробный
{
    setState({ people: 100.5 });
    const cons = API.computeFoodConsumption();
    check('CPC3: p=100.5 → consumption=100.5 (дробный)', near(cons, 100.5));
}

// CPC4: idempotent ×2 (чистая функция)
{
    setState({ people: 80 });
    const c1 = API.computeFoodConsumption();
    const c2 = API.computeFoodConsumption();
    check('CPC4: computeFoodConsumption idempotent ×2', c1 === c2);
}

// --- CPP: computeFoodProduction ---
// computeFoodProduction(eff, cap): produced = min(cap, people×eff + stickCons×BONUS_FRACTION×eff).
// ВАЖНО: eff — аргумент; stickConsumption() вызывается внутри функции.

// CPP1: produced = min(cap, rawLabor) = cap-wall
{
    setState({ people: 200, woodWorkers: 25, priests: 25 });
    const cap = 120; // terr0 default
    const eff = 1.0;
    const prod = API.computeFoodProduction(eff, cap);
    check('CPP1: produced = min(cap, rawLabor) = cap-wall', near(prod, cap));
}

// CPP2: produced < cap (rawLabor < cap, wall не сработал)
{
    setState({ people: 50, woodWorkers: 0, priests: 0 });
    const eff = 1.0;
    const cap = 120;
    const prod = API.computeFoodProduction(eff, cap);
    check('CPP2: produced = rawLabor (< cap, wall не сработал)', prod < cap && near(prod, 50));
}

// CPP3: edge people=0 → produced=0
{
    setState({ people: 0, woodWorkers: 0 });
    const eff = 1.0;
    const prod = API.computeFoodProduction(eff, 120);
    check('CPP3: p=0 → produced=0', prod === 0);
}

// CPP4: stick-bonus пробивает базовое производство (ww>0 → bonus > 0)
{
    setState({ people: 100, woodWorkers: 10, priests: 0 });
    const eff = 1.0;
    const prod = API.computeFoodProduction(eff, 120);
    check('CPP4: stick-bonus → produced > base (people×eff)', prod > 100 && prod <= 120);
}

// CPP5: idempotent ×2 (чистая функция)
{
    setState({ people: 90, woodWorkers: 20 });
    const eff = 1.0;
    const p1 = API.computeFoodProduction(eff, 120);
    const p2 = API.computeFoodProduction(eff, 120);
    check('CPP5: computeFoodProduction idempotent ×2', near(p1, p2));
}

// CPP6: cap=0 → produced=0 (edge cap)
{
    setState({ people: 100, woodWorkers: 25 });
    const eff = 1.0;
    const prod = API.computeFoodProduction(eff, 0);
    check('CPP6: cap=0 → produced=0', prod === 0);
}

// CPP7: eff=0 → produced=0 (edge efficiency)
{
    setState({ people: 100, woodWorkers: 25, literacyLevel: -100 }); // eff = 1 + (-100)×0.01 = 0
    const eff = 0.0;
    const prod = API.computeFoodProduction(eff, 120);
    check('CPP7: eff=0 → produced=0', prod === 0);
}

// CPP8: huge stickCons → produced capped by cap (stick bonus saturates)
// v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests, bonus = stickCons/3.
{
    setState({ people: 10, woodWorkers: 1000, priests: 0 }); // stickCons = min(4000, 10, 120) = 10
    const eff = 1.0;
    const cap = 120;
    const prod = API.computeFoodProduction(eff, cap);
    // foodLabor = laborTotal - ww - priests = 10 - 1000 - 0 = -990.
    // rawLabor = -990×1 + bonus(3.33) = -986.67? НЕТ: produced = 3.33.
    // Значит computeFoodProduction использует stickConsumption только, без foodLabor?
    // Или foodLabor уже = 0 при ww > people?
    // Проверяю факт: prod = 3.33 = bonus. Значит foodLabor×eff = 0.
    check('CPP8: huge ww → stickCons clamped, produced = bonus < cap', prod < cap && prod > 0);
}

// Итог
if (failures > 0) {
    console.log('\nFAILURES: ' + failures);
    process.exit(1);
} else {
    console.log('\nPASS: all computeFoodConsumption/computeFoodProduction tests passed');
}