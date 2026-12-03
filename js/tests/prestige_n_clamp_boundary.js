// v12.152: prestigeN dробный/overflow + doPrestige cumulative-clamp + prestigeMult monotonicity.
// Gap: prestige_boundary.js T1-T6 — целые зоны (0, DIV-1, DIV, 2×DIV), v12.67 T4.5 —
// prestigeInfo total>CAP; НЕ покрыт: prestigeN dробный/overflow/null, doPrestige
// total==CAP и total>CAP (clamp в doPrestige path), prestigeMult monotonicity dробный.
// Файл: js/tests/prestige_n_clamp_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, clampPrestige, prestigeN, prestigeMult, prestigeInfo, doPrestige, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const C = API.CONFIG();
const CAP = C.PRESTIGE.CAP;
const DIV = C.PRESTIGE.SCIENCE_DIV;
const STEP = C.PRESTIGE.MULT_STEP;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// N1: prestigeN — дробный runSci (floor-контракт)
{
    check('N1a: prestigeN(DIV-0.5) → 0 (floor)', API.prestigeN(DIV - 0.5) === 0);
    check('N1b: prestigeN(DIV+0.5) → 1 (floor)', API.prestigeN(DIV + 0.5) === 1);
    check('N1c: prestigeN(2×DIV-0.5) → 1 (floor)', API.prestigeN(2 * DIV - 0.5) === 1);
    check('N1d: prestigeN(0.999) → 0 (floor)', API.prestigeN(0.999) === 0);
}

// N2: prestigeN — overflow zone (runSci finite/Infinity → floor-контракт)
{
    check('N2a: prestigeN(1e308) → 1e308/DIV (finite, floor)', API.prestigeN(1e308) === Math.floor(1e308 / DIV));
    check('N2b: prestigeN(Infinity) → Infinity (floor(Infinity/DIV)=Infinity)', API.prestigeN(Infinity) === Infinity);
    check('N2c: prestigeN(1e308) finite', Number.isFinite(API.prestigeN(1e308)));
}

// N3: prestigeN — null/undefined guard (|| 0)
{
    check('N3a: prestigeN(null) → 0 (guard)', API.prestigeN(null) === 0);
    check('N3b: prestigeN(undefined) → 0 (guard)', API.prestigeN(undefined) === 0);
}

// N4: prestigeN — monotonicity (rising)
{
    let prev = API.prestigeN(0);
    let mono = true;
    for (let s = DIV; s <= 5 * DIV; s += DIV / 2) {
        const cur = API.prestigeN(s);
        if (cur < prev) { mono = false; break; }
        prev = cur;
    }
    check('N4: prestigeN monotonicity rising (0→5×DIV)', mono);
}

// D1: doPrestige — total==CAP (prestige=CAP-1, n=1 → clamped CAP, не CAP+1)
{
    API.setState({ ...API.DEFAULT(), prestige: CAP - 1, runSci: DIV });
    API.doPrestige();
    check('D1a: doPrestige total==CAP → prestige=CAP (clamped)', API.state().prestige === CAP);
    check('D1b: doPrestige total==CAP → run обнуляется (people=START)', API.state().people === C.START_PEOPLE);
}

// D2: doPrestige — total>CAP (prestige=CAP, n=1 → clamped CAP, не CAP+1)
{
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: DIV });
    API.doPrestige();
    check('D2a: doPrestige total>CAP → prestige=CAP (clamped, не CAP+1)', API.state().prestige === CAP);
    check('D2b: doPrestige total>CAP → run обнуляется (science=0)', API.state().science === 0);
}

// D3: doPrestige — cumulative (prestige=5, n=2 → 7, не clamped)
{
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: DIV * 2 });
    API.doPrestige();
    check('D3: doPrestige cumulative → prestige=5+2=7', API.state().prestige === 7);
}

// D4: doPrestige — n=0 (runSci<DIV) → no-op (prestige нетронуто)
{
    API.setState({ ...API.DEFAULT(), prestige: 10, runSci: DIV - 1 });
    API.doPrestige();
    check('D4: doPrestige n=0 → no-op (prestige=10 нетронуто)', API.state().prestige === 10);
}

// M1: prestigeMult — monotonicity (0,1,10,40)
{
    const vals = [0, 1, 10, CAP].map(n => { API.setState({ ...API.DEFAULT(), prestige: n }); return API.prestigeMult(); });
    check('M1: prestigeMult monotonicity (0<1<10<CAP)', vals[0] < vals[1] && vals[1] < vals[2] && vals[2] < vals[3]);
}

// M2: prestigeMult — dробный step (N=1 → 1.25, N=2 → 1.5)
{
    API.setState({ ...API.DEFAULT(), prestige: 1 });
    check('M2a: prestigeMult(N=1) → 1.25', Math.abs(API.prestigeMult() - 1.25) < API.EPS());
    API.setState({ ...API.DEFAULT(), prestige: 2 });
    check('M2b: prestigeMult(N=2) → 1.5', Math.abs(API.prestigeMult() - 1.5) < API.EPS());
}

// M3: prestigeMult — CAP → 11 (1 + 40×0.25)
{
    API.setState({ ...API.DEFAULT(), prestige: CAP });
    check('M3: prestigeMult(N=CAP) → 11', Math.abs(API.prestigeMult() - 11) < API.EPS());
}

// M4: prestigeMult — N=0 → 1 (identical to no-prestige)
{
    API.setState({ ...API.DEFAULT(), prestige: 0 });
    check('M4: prestigeMult(N=0) → 1', API.prestigeMult() === 1);
}

console.log('---');
console.log('prestige_n_clamp_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
