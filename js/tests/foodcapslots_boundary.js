// v12.282 (test-foodcapslots-boundary): foodCapSlots() (js/foodcap.js:17) 0 direct unit-покрытия
// (только transitively через computeFood/territory_cap_integration/actions.js).
// Boundary-тесты F1-F12: базовая формула, territory/yield-комбинации, дробные уровни, edge-случаи,
// монотонность, чистая функция (не мутирует state).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, foodCapSlots, territoryCapSlots }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.CONFIG.UI.EPSILON;
const approx = (a, b) => Math.abs(a - b) < EPS;

// === F1: Terr0/Yld0 — базовый cap 120 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0 });
    check('F1: terr0/yld0 = 120', API.foodCapSlots() === 120);
}

// === F2: Terr5/Yld0 — 120+50×5 = 370 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 5, yieldLevel: 0 });
    check('F2: terr5/yld0 = 370', API.foodCapSlots() === 370);
}

// === F3: Terr0/Yld10 — 120×(1+0.01×10) = 132 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
    check('F3: terr0/yld10 = 132', approx(API.foodCapSlots(), 132));
}

// === F4: Terr10/Yld40 — 620×(1+0.4) = 868 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 10, yieldLevel: 40 });
    check('F4: terr10/yld40 = 868', approx(API.foodCapSlots(), 868));
}

// === F5: Terr3/Yld5 — (120+150)×(1+0.05) = 283.5 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 5 });
    check('F5: terr3/yld5 = 283.5', approx(API.foodCapSlots(), 283.5));
}

// === F6: Terr1/Yld20 — 170×1.2 = 204 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 1, yieldLevel: 20 });
    check('F6: terr1/yld20 = 204', approx(API.foodCapSlots(), 204));
}

// === F7: Формула 1:1 — territoryCapSlots × (1 + yld×STEP) ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 7, yieldLevel: 15 });
    const terrCap = API.territoryCapSlots(7);
    const expected = terrCap * (1 + 15 * API.CONFIG.YLD.STEP);
    check('F7: formula terr7/yld15', approx(API.foodCapSlots(), expected));
}

// === F8: Дробный yield — terr2/yld15.5 ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 2, yieldLevel: 15.5 });
    const expected = API.territoryCapSlots(2) * (1 + 15.5 * API.CONFIG.YLD.STEP);
    check('F8: fractional yld15.5', approx(API.foodCapSlots(), expected));
}

// === F9: Монотонность — terr↑ → cap↑ ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 4, yieldLevel: 10 });
    const cap4 = API.foodCapSlots();
    API.setState({ ...API.DEFAULT(), territoryLevel: 5, yieldLevel: 10 });
    const cap5 = API.foodCapSlots();
    check('F9: cap increases with terr', cap5 > cap4);
}

// === F10: Монотонность — yld↑ → cap↑ ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 20 });
    const cap20 = API.foodCapSlots();
    API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 30 });
    const cap30 = API.foodCapSlots();
    check('F10: cap increases with yld', cap30 > cap20);
}

// === F11: Idempotent — два вызова = тот же результат ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 6, yieldLevel: 25 });
    const cap1 = API.foodCapSlots();
    const cap2 = API.foodCapSlots();
    check('F11: idempotent', cap1 === cap2);
}

// === F12: Чистая функция — не мутирует state ===
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 8, yieldLevel: 30 });
    const before = JSON.stringify(API.state());
    API.foodCapSlots();
    const after = JSON.stringify(API.state());
    check('F12: pure function (state unchanged)', before === after);
}

console.log(`\n=== test-foodcapslots-boundary: ${12 - failures} PASS, ${failures} FAIL ===`);
process.exit(failures > 0 ? 1 : 0);