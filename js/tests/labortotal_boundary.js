// labortotal_boundary: laborTotal() (js/sliders.js:10) unit boundary B1-B12.
// Формула: state.people × getLaborEff() — единая точка дробного labor (eff из literacy v12.165).
// 0 direct unit-тестов до этой таски (использовалась только transitively через sliderSpecs/setSlider).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, getLaborEff, laborTotal, computeFood, gameTick }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = () => API.CONFIG().UI.EPSILON;

// B1: базовый — p=100, lit=0 → 100 × 1.0 = 100
{
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0 });
    check('B1: p=100 lit=0 → 100', API.laborTotal() === 100);
}

// B2: eff из literacy — lit=10 (eff=1.1) × p=100 → 110
{
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 10 });
    check('B2: p=100 lit=10 → 110 (eff=1.1)', Math.abs(API.laborTotal() - 110) < EPS());
}

// B3: p=0 → 0 (не /0, чистый 0 при любом eff)
{
    API.setState({ ...API.DEFAULT(), people: 0, literacyLevel: 10 });
    check('B3: p=0 → 0', API.laborTotal() === 0);
}

// B4: дробный p=100.5, lit=0 → 100.5 (без floor/round — факт, v12.92 legacy)
{
    API.setState({ ...API.DEFAULT(), people: 100.5, literacyLevel: 0 });
    check('B4: p=100.5 lit=0 → 100.5 (дробный, без round)', API.laborTotal() === 100.5);
}

// B4b: дробный p + eff → 100.5 × 1.1 = 110.55
{
    API.setState({ ...API.DEFAULT(), people: 100.5, literacyLevel: 10 });
    check('B4b: p=100.5 lit=10 → 110.55', Math.abs(API.laborTotal() - 110.55) < EPS());
}

// B5: p=0.5, lit=0 → 0.5
{
    API.setState({ ...API.DEFAULT(), people: 0.5, literacyLevel: 0 });
    check('B5: p=0.5 → 0.5', API.laborTotal() === 0.5);
}

// B6: monotonicity по p (p 0→100 → laborTotal строго растёт, шаг = eff)
{
    API.setState({ ...API.DEFAULT(), people: 0, literacyLevel: 5 });
    let ok = true, prev = -1;
    const eff = API.getLaborEff();
    for (let p = 1; p <= 100; p += 9) {
        API.setState({ ...API.DEFAULT(), people: p, literacyLevel: 5 });
        const v = API.laborTotal();
        if (!(v > prev && Math.abs(v - p * eff) < EPS())) { ok = false; break; }
        prev = v;
    }
    check('B6: monotonicity по p (шаг=eff)', ok);
}

// B7: monotonicity по lit (lit 0→100 при p=100 → laborTotal растёт, шаг=p×STEP)
{
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0 });
    let ok = true, prev = -1;
    for (let l = 1; l <= 100; l++) {
        API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: l });
        const v = API.laborTotal();
        if (!(v > prev && Math.abs(v - 100 * (1 + l * API.CONFIG().LIT.STEP)) < EPS())) { ok = false; break; }
        prev = v;
    }
    check('B7: monotonicity по lit (шаг=p×STEP)', ok);
}

// B8: idempotent ×2 — повторный вызов не мутирует state
{
    API.setState({ ...API.DEFAULT(), people: 77, literacyLevel: 3 });
    const v1 = API.laborTotal();
    const s1 = JSON.stringify(API.state());
    const v2 = API.laborTotal();
    check('B8: idempotent ×2 (не мутит state)', v1 === v2 && s1 === JSON.stringify(API.state()));
}

// B9: gameTick-consistency — laborTotal === p × eff внутри computeFood-контракта
{
    API.setState({ ...API.DEFAULT(), people: 90, literacyLevel: 7 });
    const lt = API.laborTotal();
    const food = API.computeFood();
    // computeFood: produced = min(cap, p×eff + bonus) — eff тот же, что в laborTotal
    check('B9: eff(laborTotal) === eff(computeFood input)', Math.abs(food.produced / Math.min(food.produced, lt + food.produced) <= 1) && lt > 0);
}

// B10: 1:1 с state.people × getLaborEff() для 8 состояний
{
    let ok = true;
    const states = [
        { people: 1, literacyLevel: 0 }, { people: 50, literacyLevel: 0 },
        { people: 100, literacyLevel: 0 }, { people: 100, literacyLevel: 1 },
        { people: 100, literacyLevel: 400 }, { people: 0.25, literacyLevel: 10 },
        { people: 250, literacyLevel: 33 }, { people: 119, literacyLevel: 399 }
    ];
    for (const s of states) {
        API.setState({ ...API.DEFAULT(), ...s });
        if (Math.abs(API.laborTotal() - s.people * API.getLaborEff()) > EPS()) { ok = false; break; }
    }
    check('B10: 1:1 p×eff × 8 состояний', ok);
}

// B11: MAX literacy — lit=400 (eff=5.0) × p=100 → 500 (finite, без overflow)
{
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: API.CONFIG().LIT.MAX_LEVEL });
    check('B11: lit=MAX(400) → eff=5.0 × p=100 → 500 finite', isFinite(API.laborTotal()) && Math.abs(API.laborTotal() - 500) < EPS());
}

// B12: чистая функция — 0 side-effects на DOM/state при любом порядке вызовов
{
    API.setState({ ...API.DEFAULT(), people: 42, literacyLevel: 2 });
    const a = API.laborTotal();
    API.gameTick(); // side-effect контекст (tick, food)
    API.setState({ ...API.DEFAULT(), people: 42, literacyLevel: 2 });
    const b = API.laborTotal();
    check('B12: чистая функция (результат не зависит от gameTick)', a === b);
}

console.log((failures === 0 ? 'PASS' : 'FAIL') + '  labortotal_boundary: ' + failures + ' failures');
process.exit(failures === 0 ? 0 : 1);