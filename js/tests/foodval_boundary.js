// v12.213 (test-foodval-boundary): foodVal() (js/sliders.js:108, v12.203) — direct unit-coverage.
// Gap: 0 прямого покрытия — sliders_b27_b28.js использует ЛОКАЛЬНЫЙ дубль формулы, не API.foodVal.
// Контракт: round(labor − ww − pr), max-0 кламп (over-state), дробный labor (eff>1), idempotent.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, foodVal, laborTotal, unpinFood, unpinAndSetFood, splitRestLabor, DEFAULT: () => DEFAULT_STATE, LIT: () => CONFIG.LIT }');
const S = () => API.state();

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const setState = (over) => API.setState({ ...API.DEFAULT(), ...over });

// F1: базовый контракт — labor=100 (p=100, eff=1), ww=20, pr=30 → food = 50
{
    setState({ people: 100, woodWorkers: 20, priests: 30 });
    check('F1: labor=100 ww=20 pr=30 → foodVal=50', API.foodVal() === 50, API.foodVal());
}

// F2: max-0 кламп — ww+pr > labor (over-state) → 0, не отрицательное
{
    setState({ people: 100, woodWorkers: 80, priests: 50 }); // sum=130 > labor=100
    check('F2: over-state ww+pr>labor → foodVal=0 (не -30)', API.foodVal() === 0, API.foodVal());
}
{
    setState({ people: 100, woodWorkers: 100, priests: 0 }); // sum=labor → 0 (граница)
    check('F2b: граница ww+pr=labor → 0', API.foodVal() === 0, API.foodVal());
}

// F3: round после вычитания — дробный labor (eff>1): p=100, lit=1 → labor=101
{
    setState({ people: 100, literacyLevel: 1, woodWorkers: 0, priests: 0 });
    check('F3: eff=1.01 labor=101 → foodVal=101', API.foodVal() === 101, API.foodVal());
    check('F3: laborTotal()=101 (проверка входа)', API.laborTotal() === 101, API.laborTotal());
}

// F4: floor ПОСЛЕ вычитания — labor=100.6, ww=0.4, pr=0.2 → floor(99.999...)=99 (v12.510: floor, не round; FP-артефакт)
{
    setState({ ...API.DEFAULT(), people: 100.6, woodWorkers: 0.4, priests: 0.2 });
    // labor = 100.6 (eff=1) → 100.6 - 0.4 - 0.2 = 99.99999999999999 (FP) → floor = 99
    check('F4: floor(99.999...)=99 (v12.510: floor)', API.foodVal() === 99, API.foodVal());
}
// F4b: floor — labor=101.5, ww=0, pr=0 → floor(101.5)=101 (v12.510: prevent sum > labor)
{
    setState({ people: 101.5, woodWorkers: 0, priests: 0 });
    check('F4b: floor(101.5)=101 (v12.510: prevent sum > labor)', API.foodVal() === 101, API.foodVal());
}
// F4c: floor — labor=100.4 → floor(100.4)=100 (v12.510: prevent sum > labor)
{
    setState({ people: 100.4, woodWorkers: 0, priests: 0 });
    check('F4c: floor(100.4)=100 (v12.510: prevent sum > labor)', API.foodVal() === 100, API.foodVal());
}

// F5: idempotent — 2 вызова подряд = одно значение
{
    setState({ people: 100, literacyLevel: 5, woodWorkers: 10, priests: 20 });
    const a = API.foodVal(), b = API.foodVal();
    check('F5: idempotent (2 вызова = одно значение)', a === b, a + '/' + b);
}

// F6: 1:1 с локальным дубль-выражением floor(max(0, labor−ww−pr)) — 8 состояний (v12.510: floor prevents sum > labor)
{
    const states = [
        { people: 100, woodWorkers: 0, priests: 0 },
        { people: 100, woodWorkers: 20, priests: 30 },
        { people: 120, woodWorkers: 40, priests: 40 },
        { people: 100, woodWorkers: 80, priests: 50 }, // over
        { people: 101.5, woodWorkers: 0.4, priests: 0.2 },
        { people: 0, woodWorkers: 0, priests: 0 },
        { people: 100, literacyLevel: 10, woodWorkers: 50, priests: 50 },
        { people: 200, literacyLevel: 400, woodWorkers: 100, priests: 100 },
    ];
    let all = true;
    for (const over of states) {
        setState(over);
        const dup = Math.max(0, API.laborTotal() - S().woodWorkers - S().priests);
        // v12.510: floor (не round) — prevent sum > labor
        if (API.foodVal() !== Math.floor(dup)) { all = false; console.log('  violation: ' + JSON.stringify(over) + ' foodVal=' + API.foodVal() + ' floor=' + Math.floor(dup)); break; }
    }
    check('F6: 1:1 floor(max(0, labor−ww−pr)) × 8 состояний', all);
}

// F7: через unpinFood — food остаётся на текущем значении (контракт v12.203)
{
    setState({ people: 100, woodWorkers: 30, priests: 20 });
    const foodBefore = API.foodVal(); // 50
    API.unpinFood();
    check('F7: unpinFood — food остаётся (=50)', API.foodVal() === foodBefore, API.foodVal());
    check('F7: unpinFood — ww+pr = labor−food (50)', S().woodWorkers + S().priests === 100 - 50,
        S().woodWorkers + '+' + S().priests);
}

// F8: unpinAndSetFood(50) — food=50, остаток 50 → splitRest(50)
{
    setState({ people: 100, woodWorkers: 0, priests: 0 });
    API.unpinAndSetFood(50, 100);
    check('F8: unpinAndSetFood(50,100) → ww+pr = 50 (splitRest)', S().woodWorkers + S().priests === 50,
        S().woodWorkers + '+' + S().priests);
    check('F8: foodVal() = 50 после unpinAndSetFood', API.foodVal() === 50, API.foodVal());
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS (foodval_boundary)');
process.exit(failures ? 1 : 0);