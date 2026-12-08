// v12.493 (task 004 шаг 4): scienceRate() = priests×PRIEST_MULT×M — единая точка (BASE/PER_CAP удалены).
// C1-C5: zero, priests-only, monotonicity priests, exact-формула.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, scienceRate }');

const EPS = API.EPS();
const CFG = API.CONFIG();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: zero boundary — priests=0 → rate = 0 (нижняя граница, независимо от people)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
    check('C1: pr=0 → rate=0 (люди не дают науку)', API.scienceRate() === 0);
}

// C2: priests доля — priests=10, M=1 → rate = 10×PRIEST_MULT×1 точно
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
    check('C2: pr=10 M=1 → 10.0 (priests×PRIEST_MULT)', Math.abs(API.scienceRate() - 10 * CFG.SCI.PRIEST_MULT) < EPS);
}

// C3: M на priests — priests=10, prestige=1 (M=1.25) → rate = 12.5 точно
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 10, prestige: 1 });
    const M = 1 + CFG.PRESTIGE.MULT_STEP; // 1.25
    check('C3: pr=10 M=1.25 → 12.5 (M на priests)', Math.abs(API.scienceRate() - 10 * CFG.SCI.PRIEST_MULT * M) < EPS);
}

// C4: monotonicity по priests — rate(pr) < rate(pr+1), строго (people фикс)
{
    let ok = true, prev = -Infinity;
    for (let pr = 0; pr <= 20; pr++) {
        API.setState({ ...API.DEFAULT(), people: 7, priests: pr });
        const r = API.scienceRate();
        if (!(r > prev) && pr > 0) { ok = false; break; }
        prev = r;
    }
    check('C4: rate строго растёт по pr=0..20 (p=7)', ok);
}

// C5: exact-формула — 4 комбинации (M=1/M=1.25)
{
    for (const [pr, mg] of [[0, 0], [10, 0], [0, 1], [7, 1]]) {
        const M = 1 + mg * CFG.PRESTIGE.MULT_STEP;
        API.setState({ ...API.DEFAULT(), people: 55, priests: pr, prestige: mg });
        const expect = pr * CFG.SCI.PRIEST_MULT * M;
        if (Math.abs(API.scienceRate() - expect) > EPS) {
            check('C5: формула pr=' + pr + ' M=' + M, false);
            break;
        }
    }
    check('C5: exact-формула priests×PRIEST_MULT×M (4 комбинации)', true);
}

console.log(failures === 0 ? 'ALL PASS (scienceRate)' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
