// v12.63: prestige.js boundary-тесты — T1-T6; v12.67: T4.5 capped-boundary (clampPrestige/prestigeN/prestigeMult/prestigeInfo/doPrestige).
// Файл: js/tests/prestige_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, clampPrestige, prestigeN, prestigeMult, prestigeInfo, doPrestige, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: clampPrestige — N==CAP → CAP, N>CAP → CAP, N=0 → 0
{
    check('T1a: clamp(CAP) → CAP', API.clampPrestige(C.PRESTIGE.CAP) === C.PRESTIGE.CAP);
    check('T1b: clamp(CAP+1) → CAP', API.clampPrestige(C.PRESTIGE.CAP + 1) === C.PRESTIGE.CAP);
    check('T1c: clamp(0) → 0', API.clampPrestige(0) === 0);
    check('T1d: clamp(10) → 10 (< CAP)', API.clampPrestige(10) === 10);
}

// T2: prestigeN — floor(runSci / DIV): 0→0, DIV-1→0, DIV→1, 2×DIV→2
{
    check('T2a: prestigeN(0) → 0', API.prestigeN(0) === 0);
    check('T2b: prestigeN(DIV-1) → 0', API.prestigeN(C.PRESTIGE.SCIENCE_DIV - 1) === 0);
    check('T2c: prestigeN(DIV) → 1', API.prestigeN(C.PRESTIGE.SCIENCE_DIV) === 1);
    check('T2d: prestigeN(2×DIV) → 2', API.prestigeN(C.PRESTIGE.SCIENCE_DIV * 2) === 2);
}

// T3: prestigeMult — N=0→1, N=1→1.25, N=CAP→11
{
    API.setState({ ...API.DEFAULT(), prestige: 0 });
    check('T3a: mult(N=0) → 1', API.prestigeMult() === 1);
    API.setState({ ...API.DEFAULT(), prestige: 1 });
    check('T3b: mult(N=1) → 1.25', API.prestigeMult() === 1.25);
    API.setState({ ...API.DEFAULT(), prestige: C.PRESTIGE.CAP });
    check('T3c: mult(N=CAP) → 11', API.prestigeMult() === 11);
}

// T4: prestigeInfo — N=0 → canPrestige false; N=1 → true; capped (total>CAP)
{
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: 0 });
    let info = API.prestigeInfo();
    check('T4a: info N=0 → canPrestige false', info.canPrestige === false);
    check('T4b: info N=0 → n=0', info.n === 0);

    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: C.PRESTIGE.SCIENCE_DIV });
    info = API.prestigeInfo();
    check('T4c: info N=1 → canPrestige true', info.canPrestige === true);
    check('T4d: info N=1 → n=1', info.n === 1);
    check('T4e: info N=1 → nextMult=1.25', info.nextMult === 1.25);

    API.setState({ ...API.DEFAULT(), prestige: C.PRESTIGE.CAP, runSci: C.PRESTIGE.SCIENCE_DIV });
    info = API.prestigeInfo();
    check('T4f: info capped (total>CAP) → capped true', info.capped === true);
}

// T4.5: capped-boundary — total = CAP-1 / CAP / CAP+1 / 0 / 1 (v12.67)
{
    const CAP = C.PRESTIGE.CAP;
    const DIV = C.PRESTIGE.SCIENCE_DIV;
    const STEP = C.PRESTIGE.MULT_STEP;

    // T4.5a: total = CAP-1 (prestige=CAP-1, n=0) → capped false
    API.setState({ ...API.DEFAULT(), prestige: CAP - 1, runSci: 0 });
    let info = API.prestigeInfo();
    check('T4.5a: total=CAP-1 → capped false', info.capped === false);
    check('T4.5a: nextMult = 1 + (CAP-1)*STEP', Math.abs(info.nextMult - (1 + (CAP - 1) * STEP)) < API.EPS());

    // T4.5b: total = CAP (prestige=CAP, n=0) → capped false (строго >)
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: 0 });
    info = API.prestigeInfo();
    check('T4.5b: total=CAP → capped false', info.capped === false);
    check('T4.5b: nextMult = 1 + CAP*STEP', Math.abs(info.nextMult - (1 + CAP * STEP)) < API.EPS());

    // T4.5c: total = CAP+1 (prestige=CAP, n=1) → capped true, nextMult clamped к CAP
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: DIV });
    info = API.prestigeInfo();
    check('T4.5c: total=CAP+1 → capped true', info.capped === true);
    check('T4.5c: nextMult = 1 + clamp(CAP+1)*STEP = 1 + CAP*STEP', Math.abs(info.nextMult - (1 + CAP * STEP)) < API.EPS());

    // T4.5d: total = 0 → capped false
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: 0 });
    info = API.prestigeInfo();
    check('T4.5d: total=0 → capped false', info.capped === false);

    // T4.5e: total = 1 (prestige=0, n=1) → capped false
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV });
    info = API.prestigeInfo();
    check('T4.5e: total=1 → capped false', info.capped === false);
}
// T5: doPrestige N<1 → no-op (state нетронуто)
{
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: 100 });
    API.doPrestige();
    check('T5a: doPrestige N<1 → prestige нетронуто', API.state().prestige === 5);
    check('T5b: doPrestige N<1 → runSci нетронуто', API.state().runSci === 100);
}

// T6: doPrestige N>=1 → prestige += N, run обнуляется
{
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: C.PRESTIGE.SCIENCE_DIV * 2 });
    API.doPrestige();
    check('T6a: doPrestige N=2 → prestige 5+2=7', API.state().prestige === 7);
    check('T6b: doPrestige → run обнуляется (people=START)', API.state().people === C.START_PEOPLE);
    check('T6c: doPrestige → science=0', API.state().science === 0);
}

console.log('---');
console.log('prestige_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
