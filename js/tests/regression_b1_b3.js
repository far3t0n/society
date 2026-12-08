// test-regression-b1-b3: классическая регрессия B1-B3 (done/tests.md v0.18) — на уровне
// gameTick (полный pipeline: food→смерть→рост→наука→clamp), не unit.
// B1: рост при literacy (surplus → +N/тик).
// B2: глубокий голод — kill дровосеки→жрецы→люди, fresh deficit.
// B3: дровосеки живут при surplus (палки дают net>0).
// Глобал «Тесты: регрессия B1-B3». Фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, computeFood, log: () => log }');
const S = () => API.state();
const set = (p, ww, pr, extra) => API.setState(Object.assign({}, API.DEFAULT(), { people: p, woodWorkers: ww, priests: pr }, extra || {}));

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- B1: рост при literacy. p=100, cap=120, lit=20 (eff 1.2), ww=0.
// raw=120, prod=min(120,120)=120, cons=100, net=20>0 → growth=min(1%×100,20)=1 → +1.
{
    set(100, 0, 0, { literacyLevel: 20 });
    const f = API.computeFood();
    check('B1a: net=+20 (eff 1.2, prod 120, cons 100)', f.netSurplus === 20);
    const logBefore = API.log().length;
    API.tick();
    check('B1b: 1 тик → p=101 (growth=1)', S().people === 101);
    check('B1c: log «👶 +1»', API.log().slice(0, API.log().length - logBefore).some(l => l.includes('👶 +1')));
}

// --- B1 (wall): p=cap=120, eff 1.0 → net=0 → нет роста (T4/tests.md: точный cap стабилен).
{
    set(120, 0, 0);
    const f = API.computeFood();
    check('B1-wall a: net=0 (p=cap, eff 1.0)', f.netSurplus === 0);
    API.tick();
    check('B1-wall b: p=120 (нет роста на wall)', S().people === 120);
}

// --- B2: глубокий голод. p=130, ww=5, pr=2, cap=120.
// prod=120, cons=130, deficit=10, kill=min(10,123)=10.
// distribute: wood=5, priests=2, people=3 → p=127, ww=0, pr=0.
// fresh: prod=120, cons=127, deficit=7 → net=-7 → нет роста.
{
    set(130, 5, 2);
    const logBefore = API.log().length;
    API.tick();
    check('B2a: p=127 (kill 10 = 5ww+2pr+3people)', S().people === 127);
    check('B2b: ww=0 (дровосеки первыми)', S().woodWorkers === 0);
    check('B2c: pr=0 (жрецы вторыми)', S().priests === 0);
    check('B2d: fresh deficit → нет роста (p=127, не 128)', S().people === 127);
    check('B2e: log «💀 -10»', API.log().slice(0, API.log().length - logBefore).some(l => l.includes('💀 Голод: -10')));
}

// --- B2 (жрец дохнет при голоде). p=130, ww=0, pr=5, cap=120.
// prod=120, cons=130, deficit=10, kill=min(10,125)=10 → priests=5, people=5 → p=125, pr=0.
{
    set(130, 0, 5);
    API.tick();
    check('B2-pr a: p=125 (kill 10 = 5pr+5people)', S().people === 125);
    check('B2-pr b: pr=0 (жрецы дохнут при голоде)', S().priests === 0);
}

// --- B3: дровосеки живут при surplus. p=100, ww=10.
// prod=min(120,100+10×4/3)=113.33, cons=100, net=13.33>0 → growth=1 → p=101, ww=10.
{
    set(100, 10, 0);
    API.tick();
    check('B3a: p=101 (surplus от палок → рост)', S().people === 101);
    check('B3b: ww=10 (дровосеки живы при surplus)', S().woodWorkers === 10);
}

// --- B3 (граница): p=100, ww=0 → net=0 (prod=100, cons=100) → нет роста, нет голода.
{
    set(100, 0, 0);
    const logBefore = API.log().length;
    API.tick();
    check('B3-edge a: p=100 (нет surplus, нет роста)', S().people === 100);
    check('B3-edge b: нет 💀 в log (нет голода)', !API.log().slice(0, API.log().length - logBefore).some(l => l.includes('💀')));
}

// --- B2+B3 комбо: голод убивает рабочих, но fresh deficit останавливает смерть.
// p=150, ww=10, pr=10, cap=120: prod=120, cons=150, deficit=30, kill=min(30,130)=30.
// distribute: wood=10, priests=10, people=10 → p=140, ww=0, pr=0.
// fresh: prod=120, cons=140, deficit=20 → нет роста (net=-20).
{
    set(150, 10, 10);
    API.tick();
    check('B2B3 a: p=140 (kill 30)', S().people === 140);
    check('B2B3 b: ww=0, pr=0 (все рабочие убиты)', S().woodWorkers === 0 && S().priests === 0);
    check('B2B3 c: нет роста на fresh deficit (p=140, не 141)', S().people === 140);
}

// --- Smoke: 50 тиков от p=100, ww=5, pr=5, lit=5 — нет NaN, нет отрицательных, p растёт.
{
    set(100, 5, 5, { literacyLevel: 5 });
    for (let i = 0; i < 50; i++) API.tick();
    const s = S();
    check('smoke a: 50 тиков — p finite', isFinite(s.people));
    check('smoke b: p > 0', s.people > 0);
    check('smoke c: sci > 0 (priests>0, rate>0)', s.science > 0);
    check('smoke d: ww + pr <= p (clamp)', s.woodWorkers + s.priests <= s.people);
    check('smoke e: p растёт (lit=5 surplus)', s.people > 100);
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
