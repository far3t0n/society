// v12.80: scienceRate boundary-тесты — C1-C6.
// scienceRate (state.js) — единая точка: BASE + p×PER_CAP + priests×PRIEST_MULT×M.
// math.js покрывает базовые случаи; здесь — границы: zero, monotonicity, additive,
// M только на priests (B10), exact-формула.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, scienceRate }');

const EPS = API.EPS();
const CFG = API.CONFIG();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: zero boundary — p=0, priests=0 → rate = BASE = 0 (нижняя граница)
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 });
    check('C1: p=0 priests=0 → rate=0', API.scienceRate() === 0);
}

// C2: per_cap доля — priests=0 → rate = p×PER_CAP точно
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
    check('C2: p=100 pr=0 → 1.0 (per_cap)', Math.abs(API.scienceRate() - 100 * CFG.SCI.PER_CAP) < EPS);
}

// C3: priests доля — p=0 → rate = pr×PRIEST_MULT×M(=1) точно
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
    check('C3: p=0 pr=10 → 10.0 (priests, M=1)', Math.abs(API.scienceRate() - 10 * CFG.SCI.PRIEST_MULT) < EPS);
}

// C4: monotonicity по p — rate(p) < rate(p+1), строго (priests фикс)
{
    let ok = true, prev = -Infinity;
    for (let p = 0; p <= 50; p++) {
        API.setState({ ...API.DEFAULT(), people: p, priests: 3 });
        const r = API.scienceRate();
        if (!(r > prev) && p > 0) { ok = false; break; }
        prev = r;
    }
    check('C4: rate строго растёт по p=0..50 (pr=3)', ok);
}

// C5: monotonicity по priests — rate(pr) < rate(pr+1), строго (p фикс)
{
    let ok = true, prev = -Infinity;
    for (let pr = 0; pr <= 20; pr++) {
        API.setState({ ...API.DEFAULT(), people: 7, priests: pr });
        const r = API.scienceRate();
        if (!(r > prev) && pr > 0) { ok = false; break; }
        prev = r;
    }
    check('C5: rate строго растёт по pr=0..20 (p=7)', ok);
}

// C6: additive — точная формула BASE + p×PER_CAP + pr×PRIEST_MULT×M, 4 комбинации (M=1/M=1.25)
{
    for (const [p, pr, mg] of [[0, 0, 0], [100, 0, 0], [0, 10, 0], [55, 7, 1]]) {
        const M = 1 + mg * CFG.PRESTIGE.MULT_STEP;
        API.setState({ ...API.DEFAULT(), people: p, priests: pr, prestige: mg });
        const expect = CFG.SCI.BASE + p * CFG.SCI.PER_CAP + pr * CFG.SCI.PRIEST_MULT * M;
        if (Math.abs(API.scienceRate() - expect) > EPS) {
            check('C6: additive формула p=' + p + ' pr=' + pr + ' M=' + M, false);
            break;
        }
        if (mg === 1) {
            // B10: M не на per_cap долю — base доля равна M=1 при тех же p/pr
            const baseOnly = CFG.SCI.BASE + p * CFG.SCI.PER_CAP;
            const diff = API.scienceRate() - baseOnly;
            if (Math.abs(diff - pr * CFG.SCI.PRIEST_MULT * M) > EPS) {
                check('C6b: M только на priests (B10)', false);
                break;
            }
        }
    }
    check('C6: additive формула (4 комбинации, M=1/1.25) + B10', true);
}

console.log(failures === 0 ? 'ALL PASS (scienceRate)' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
