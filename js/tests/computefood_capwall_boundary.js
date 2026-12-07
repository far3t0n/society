// v12.285 (test-computefood-cap-wall-integration): computeFood() → donut-рендер cap-wall интеграция.
// Gap: computefood_boundary (v12.79 T1-T7) = computeFood unit; computefood_direct_boundary
// (v12.231 F1-F12) = shape/edge; computefood_integration_boundary (v12.250 B1-B8) = renderBalance.
// Прямых тестов «computeFood() как вход donut-графика при cap-wall» не было:
// donutFoodPct(p=cap) → 100%, donutGradient сегмент 100% (без обратной дуги, v0.38-инвариант),
// stick-bonus пробивает base harvest но НЕ wall (cap-плато), p>cap → pct>100 (renderDonut
// не клампит — wall-инвариант держится на side food-текста people/cap).
// Контракт: donut-сегменты = доля от 100%, монотонны всегда (food% ≤ food%+wood% ≤ 100 при p≤cap).
// Код игры НЕ тронут — только тестовое покрытие.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, donutFoodPct, donutWoodPct, donutGradient, foodCapSlots, stickConsumption, fmtFloor, pct }');

const EPS = 1e-9;
let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function near(a, b) { return Math.abs(a - b) < 1e-6; }
function setState(overrides) {
    API.setState({ ...API.DEFAULT(), ...overrides });
}

// W1: p=cap ровно (terr0, yld0, ww=0) → produced=cap, net=0, donut-сегмент food = 100%
{
    setState({ people: 120, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('W1a: p=120=cap → produced=120 (ровно wall)', f.produced === 120, f.produced);
    check('W1b: p=120 → net=0 (граница surplus/deficit)', near(f.netSurplus, 0), f.netSurplus);
    const fp = API.donutFoodPct(f.cap);
    check('W1c: donutFoodPct(p=cap) = 100%', near(fp, 100), fp);
}

// W2: p>cap (deficit-зона) → produced держится на cap (wall), pct=100 (клампит до 100)
{
    setState({ people: 130, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('W2a: p=130 → produced=120 (wall держит, не 130)', f.produced === 120, f.produced);
    check('W2b: p=130 → net=-10 (deficit)', near(f.netSurplus, -10), f.netSurplus);
    const fp = API.donutFoodPct(f.cap);
    check('W2c: donutFoodPct(p>cap) = 100% (клампит, не >100)', fp === 100, fp);
    check('W2d: cap-плато: p=130 vs p=200 → produced одинаков (120)',
        (setState({ people: 200, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 }),
         API.computeFood().produced === 120));
}

// W3: p<cap → food-сегмент < 100% (есть место для роста)
{
    setState({ people: 60, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    const fp = API.donutFoodPct(f.cap);
    check('W3a: p=60 < cap=120 → produced=60 (people-limited)', f.produced === 60, f.produced);
    check('W3b: donutFoodPct(60/120) = 50% (< 100%)', near(fp, 50), fp);
    setState({ people: 119, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const fp2 = API.donutFoodPct(API.computeFood().cap);
    check('W3c: p=119 → fp = 99.17% (< 100%, до wall)', fp2 < 100 && fp2 > 99, fp2);
}

// W4: donutGradient при cap-wall — food-сегмент 100%, нет обратной дуги (v0.38-инвариант)
{
    setState({ people: 120, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const fp = API.donutFoodPct(120); // 100
    const wp = API.donutWoodPct(fp);  // ww=0 → 0
    const g = API.donutGradient(fp, wp);
    check('W4a: p=cap → gradient food-сегмент «0% 100%»', g.includes('0% 100%'), g);
    check('W4b: p=cap ww=0 → wood% = 100-100 = 0', near(wp, 0), wp);
    // p>cap: fp=100 (клампит) → wood% = min(100-100, ...) = 0 → gradient 100%→100%
    setState({ people: 130, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const fp2 = API.donutFoodPct(120); // 100 (клампит)
    const wp2 = API.donutWoodPct(fp2); // 0
    check('W4c: p>cap → donutFoodPct=100 (клампит), wood%=0', near(wp2, 0), wp2);
    const g2 = API.donutGradient(fp2, wp2);
    check('W4d: p>cap → gradient 100%→100% (нет обратной дуги)',
        g2.includes('100% 100%'), g2);
}

// W5: stick-bonus пробивает base harvest но НЕ wall (cap-плато, B15/B26)
{
    // p=100 ww=10: base = 100 (people-limited), bonus = cons×1/3×eff пробивает base
    setState({ people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('W5a: p=100 ww=10 → produced > 100 (bonus пробивает base)', f.produced > 100, f.produced);
    check('W5b: p=100 ww=10 → produced ≤ cap=120 (wall)', f.produced <= 120, f.produced);
    // p=120 ww=20: bonus пробивает base (120) но wall держит → produced=120, net=0
    setState({ people: 120, woodWorkers: 20, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f2 = API.computeFood();
    check('W5c: p=120 ww=20 (bonus>0) → produced=120 (wall, bonus пробит)', f2.produced === 120, f2.produced);
    check('W5d: p=120 ww=20 → net=0 (bonus не даёт surplus за wall)', near(f2.netSurplus, 0), f2.netSurplus);
    // p=121 ww=20: deficit + bonus → всё равно wall
    setState({ people: 121, woodWorkers: 20, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f3 = API.computeFood();
    check('W5e: p=121 ww=20 → produced=120, net=120-121=-1 (wall+deficit)',
        f3.produced === 120 && near(f3.netSurplus, -1), f3.netSurplus);
}

// W6: cap с terr/yld (дробный cap) — cap-wall на дробном cap
{
    // terr1 (cap=170), yld10 (+10% → 187), p=187 → produced=187, net=0
    // YLD.STEP = 0.01 (1% за уровень), TERR.STEP = 50
    setState({ people: 187, woodWorkers: 0, priests: 0, territoryLevel: 1, yieldLevel: 10 });
    const f = API.computeFood();
    check('W6a: terr1 yld10 → cap=187 (170×1.1)', near(f.cap, 187), f.cap);
    check('W6b: p=187=cap → produced=187, net=0', f.produced === 187 && near(f.netSurplus, 0), f.netSurplus);
    const fp = API.donutFoodPct(f.cap);
    check('W6c: donutFoodPct(p=cap дробный) = 100%', near(fp, 100), fp);
    // terr2 (cap=220) yld5 (+5% → 231); p=231.5 → wall 231, pct=100 (клампит)
    setState({ people: 231.5, woodWorkers: 0, priests: 0, territoryLevel: 2, yieldLevel: 5 });
    const f2 = API.computeFood();
    check('W6d: p=231.5 > cap=231 → produced=231 (дробный wall)', near(f2.produced, 231), f2.produced);
    const fp2 = API.donutFoodPct(f2.cap);
    check('W6e: p=231.5/231 → fp=100 (клампит, не >100)', fp2 === 100, fp2);
}

// W7: дробный p у wall — cap-плато на дробных people
{
    setState({ people: 119.5, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('W7a: p=119.5 → produced=119.5 (people-limited, дробный)', near(f.produced, 119.5), f.produced);
    setState({ people: 120.5, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f2 = API.computeFood();
    check('W7b: p=120.5 → produced=120 (cap-wall дробный p)', near(f2.produced, 120), f2.produced);
    check('W7c: p=120.5 → net=120-120.5=-0.5 (deficit дробный)', near(f2.netSurplus, -0.5), f2.netSurplus);
}

// W8: monotonicity у wall — p↑ к cap → fp↑ до 100, за cap → produced плато
{
    let prev = -1;
    let mono = true;
    for (const p of [100, 110, 115, 119, 120, 125, 150]) {
        setState({ people: p, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
        const f = API.computeFood();
        const fp = API.donutFoodPct(f.cap);
        if (fp < prev - EPS) mono = false;
        prev = fp;
    }
    check('W8: monotonicity p 100→150 → fp не убывает', mono);
    // produced плато за cap
    setState({ people: 125, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('W8b: p=125 → produced=120 (плато)', API.computeFood().produced === 120);
    setState({ people: 150, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('W8c: p=150 → produced=120 (плато)', API.computeFood().produced === 120);
}

// W9: consumption при wall — cons=p×CONSUMPTION_PER (wall не влияет на cons)
{
    setState({ people: 120, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('W9a: cons = p×1 (p=120 → cons=120)', near(f.consumption, 120), f.consumption);
    setState({ people: 200, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f2 = API.computeFood();
    check('W9b: p=200 → cons=200 (wall не режет cons)', near(f2.consumption, 200), f2.consumption);
    check('W9c: p=200 → net=120-200=-80 (глубокий deficit)', near(f2.netSurplus, -80), f2.netSurplus);
}

// W10: foodCapSlots ↔ computeFood.cap — единая точка (cap в food = cap в donut)
{
    // terr3 (cap=270) yld7 (+7% → 288.9)
    setState({ people: 100, territoryLevel: 3, yieldLevel: 7 });
    const slots = API.foodCapSlots();
    const f = API.computeFood();
    check('W10: computeFood().cap === foodCapSlots() (единая точка)', near(f.cap, slots), f.cap + ' vs ' + slots);
    check('W10b: terr3 yld7 → cap = 270×1.07 = 288.9', near(slots, 288.9), slots);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);