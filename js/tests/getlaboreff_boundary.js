// getlaboreff_boundary: getLaborEff() (state.js) unit boundary L1-L9.
// Формула: 1.0 + state.literacyLevel * CONFIG.LIT.STEP (STEP=0.01).
// 0 dedicated unit-тестов до этой таски (покрыта только как множитель в computeFood).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, getLaborEff, computeFood, gameTick }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const C = () => API.CONFIG();

// L1: lit=0 → 1.0 (base, нет буста)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 0 });
    check('L1: lit=0 → eff=1.0', API.getLaborEff() === 1.0);
}

// L2: lit=1 → 1.01 (1 уровень × STEP 0.01)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 1 });
    check('L2: lit=1 → eff=1.01', API.getLaborEff() === 1 + 1 * C().LIT.STEP);
}

// L3: lit=10 → 1.1 (арифметика 1 + 10×0.01)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 10 });
    check('L3: lit=10 → eff=1.1', Math.abs(API.getLaborEff() - 1.1) < 1e-9);
}

// L4: lit=400 (MAX_LEVEL) → 5.0 (1 + 400×0.01, finite)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: C().LIT.MAX_LEVEL });
    const eff = API.getLaborEff();
    check('L4: lit=400 (MAX) → eff=5.0 finite', isFinite(eff) && Math.abs(eff - 5.0) < 1e-9);
}

// L5: дробный lit (10.5) → 1.105 (формула без round/floor — факт)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 10.5 });
    check('L5: lit=10.5 → eff=1.105 (дробный, без round)', Math.abs(API.getLaborEff() - 1.105) < 1e-9);
}

// L6: monotonicity: lit 0→100 → eff строго растёт, шаг = STEP (eff(l+1) = eff(l)+STEP)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 0 });
    const e0 = API.getLaborEff();
    let ok = true;
    for (let l = 1; l <= 100; l++) {
        API.setState({ ...API.DEFAULT(), literacyLevel: l });
        const e = API.getLaborEff();
        if (!(e > e0) || Math.abs((e - e0) - l * C().LIT.STEP) > 1e-9) { ok = false; break; }
    }
    check('L6: monotonicity lit 0→100, шаг=STEP', ok);
}

// L7: gameTick consistency — eff в computeFood = getLaborEff (единая точка)
{
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 1, woodWorkers: 0, priests: 0 });
    const f = API.computeFood();
    check('L7: computeFood eff === getLaborEff (lit1, ww=0)', Math.abs(f.eff - API.getLaborEff()) < 1e-9);
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 7, woodWorkers: 0, priests: 0 });
    const f2 = API.computeFood();
    check('L7b: computeFood eff === getLaborEff (lit7)', Math.abs(f2.eff - API.getLaborEff()) < 1e-9);
}

// L8: CFG-driven — STEP из CONFIG.LIT.STEP (не hardcoded): eff(lit) === 1 + lit×STEP
{
    const STEP = C().LIT.STEP;
    for (const lit of [0, 1, 37, 400]) {
        API.setState({ ...API.DEFAULT(), literacyLevel: lit });
        if (Math.abs(API.getLaborEff() - (1 + lit * STEP)) > 1e-9) {
            check('L8: CFG-driven eff(lit=' + lit + ') === 1+lit×STEP', false);
            break;
        }
        check('L8: CFG-driven eff(lit=' + lit + ') === 1+lit×STEP', true);
    }
}

// L9: prestige НЕ влияет на eff (B10 fact: M только на priests, не на food-математику)
{
    for (const pres of [0, 20, 40]) {
        API.setState({ ...API.DEFAULT(), literacyLevel: 5, prestige: pres });
        const e = API.getLaborEff();
        if (Math.abs(e - (1 + 5 * C().LIT.STEP)) > 1e-9) {
            check('L9: prestige=' + pres + ' не влияет на eff (B10)', false);
            break;
        }
        check('L9: prestige=' + pres + ' не влияет на eff (B10)', true);
    }
}

console.log('---');
console.log((failures === 0 ? 'ALL PASS' : failures + ' FAILURES') + '  getlaboreff_boundary');
process.exit(failures ? 1 : 0);
