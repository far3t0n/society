// v12.126: stick food-cap interaction boundary — gap v12.125 (stick_v6: cap-ветка
// stickConsumption закрыта, НО interaction consumed→bonus→cap не покрыт):
// stick-bonus сам тащит rawLabor через cap-wall (T4a terr0: 133.33 > 120 →
// bonus сгорает, net=0 — wall = cap, не people, даже с bonus).
// Факт (код не тронут): bonus-потолок consumed>60 (ww>15) пробивает cap 120;
// frac-growth tail: growth→0 у wall, p НЕ доходит до cap (169.99..., не 170).
// Глобал «Проблемы: cap, палки». Механика не тронута — только тесты.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, computeFood, stickBonusLabor, log: () => log }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const _EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка)
const approx = (a, b, eps) => Math.abs(a - b) < (eps || _EPS);
const set = (p, ww, extra) => API.setState(Object.assign({}, API.DEFAULT(), { people: p, woodWorkers: ww, priests: 0 }, extra || {}));

// F1: bonus-потолок — при каком consumed cap=120 (terr0) пробивается (p=100, eff=1).
// produced = min(120, 100 + consumed/3); cap-wall ⇔ consumed > 60.
{
    set(100, 0);
    check('F1a: ww=0 → produced=100 (no bonus)', API.computeFood().produced === 100);
    set(100, 1);
    check('F1b: ww=1 → bonus=4/3 → produced=101.33 (под cap)', approx(API.computeFood().produced, 100 + 4 / 3));
    set(100, 10);
    check('F1c: ww=10 → produced=113.33 (под cap 120)', approx(API.computeFood().produced, 100 + 40 / 3));
    // consumed=60 (ww=15) → bonus=20 → raw=120 → ровно cap
    set(100, 15);
    check('F1d: consumed=60 → bonus=20 → produced=120 (ровно cap)', API.computeFood().produced === 120);
    // consumed=66 (ww=16.5) → bonus=22 → raw=122 > 120 → cap-wall 120 (bonus сгорает)
    set(100, 16.5);
    check('F1e: consumed=66 → produced=120 (cap-wall, bonus 22 сгорает)', API.computeFood().produced === 120);
    // frac consumed: 60.4 (ww=15.1) → bonus=20.13 → raw=120.13 → cap-wall 120
    set(100, 15.1);
    check('F1f: consumed=60.4 → produced=120 (cap-wall, >cap на 0.13)', API.computeFood().produced === 120);
    // eff-буст: lit=20 (eff 1.2) → p=100: raw=120+bonus; produced=120 (cap) при ЛЮБОМ ww
    set(100, 0, { literacyLevel: 20 });
    check('F1g: lit20 eff1.2 p=100 ww=0 → produced=120 (cap-wall без палок)', API.computeFood().produced === 120);
}

// F2: net при p=cap (wall) с stick-bonus — bonus ВСЕГДА сгорает (raw = p + bonus > cap).
{
    set(120, 0);
    check('F2a: p=120 ww=0 → net=0 (wall)', API.computeFood().netSurplus === 0);
    set(120, 10);
    check('F2b: p=120 ww=10 → net=0 (bonus 13.33 сгорает: 133.33 > 120)', API.computeFood().netSurplus === 0);
    set(120, 25);
    check('F2c: p=120 ww=25 (max) → net=0 (140 > 120)', API.computeFood().netSurplus === 0);
    // terr1 (cap=170): тот же p=120, ww=10 → bonus 13.33 ПОД cap → net=+13.33
    set(120, 10, { territoryLevel: 1 });
    check('F2d: terr1 p=120 ww=10 → net=+13.33 (bonus под cap 170)', approx(API.computeFood().netSurplus, 40/3));
}

// F3: frac produced → floor-deficit bridge (kill = floor(cons − floor(prod))).
{
    // cap-фракт: p=121 > cap=120 → produced=120, cons=121 → deficit=1 → kill=1
    set(121, 0);
    check('F3a: p=121 → produced=120 (cap), deficit=1', API.computeFood().produced === 120);
    const logBefore = API.log().length;
    API.tick();
    check('F3b: kill=1 → p=120', API.state().people === 120);
    check('F3c: log «💀 Голод: -1»', API.log().slice(0, API.log().length - logBefore).some(l => l.includes('💀 Голод: -1')));
    // frac deficit < 1: p=120.7, cons=120.7, floor(120)=120 → deficit=0.7 → floor=0 → no kill (floor-гранулярность: frac-hunger не убивает — ФАКТ)
    set(120.7, 0);
    API.tick();
    check('F3d: p=120.7 → deficit=0.7 → floor=0 → no kill → p=120.7 (стабильно)', approx(API.state().people, 120.7));
}

// F4: gameTick stability — wall + frac-growth tail.
{
    // terr0: p=120, ww=10 → net=0 → wall стабилен
    set(120, 10);
    for (let i = 0; i < 20; i++) API.tick();
    check('F4a: 20 тиков → p=120 (wall стабилен)', API.state().people === 120);
    check('F4b: 20 тиков → ww=10 (clamp: нет overflow)', API.state().woodWorkers === 10);
    // terr1: p=120, ww=10, net=+13.33 → growth=min(1%×p, 13.33)=1.2/тик, пока p<cap.
    // Tail: у wall growth→0 (net = cap − p), p ПЛАВНО приближается к cap=170,
    // но НЕ доходит (growth < 1 → applyGrowth нет; 169.99... < 170).
    set(120, 10, { territoryLevel: 1 });
    for (let i = 0; i < 60; i++) API.tick();
    check('F4c: terr1 60 тиков → p ∈ [169, 170) (frac tail, не дошёл до cap)', API.state().people >= 169 && API.state().people < 170);
    check('F4d: terr1 tail: net>0 (не wall, growth→0)', API.computeFood().netSurplus > 0);
    check('F4e: terr1 tail: ww=10 сохранён (clamp: roles ≤ p)', API.state().woodWorkers === 10);
    // ещё 60 тиков → p НЕ прыгает в 170 (tail асимптота)
    for (let i = 0; i < 60; i++) API.tick();
    check('F4f: +60 тиков → p < 170 (tail асимптота)', API.state().people < 170);
}

process.exit(failures === 0 ? 0 : 1);
