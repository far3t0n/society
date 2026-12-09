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
// v12.680 (task 179 fix): produced = min(cap, foodLabor × eff + stickCons × 1/3 × eff).
// foodLabor = laborTotal - ww - priests = people × eff - ww (при eff=1: people - ww).
// stickCons = min(ww×4, people, cap). cap-wall ⇔ foodLabor + stickCons/3 > cap.
{
    set(100, 0);
    check('F1a: ww=0 → produced=100 (no bonus)', API.computeFood().produced === 100);
    set(100, 1);
    // foodLabor=99, stickCons=min(4,100,120)=4, bonus=4/3 → raw=99+4/3=100.33 < 120
    check('F1b: ww=1 → bonus=4/3 → produced=100.33 (под cap)', approx(API.computeFood().produced, 99 + 4 / 3));
    set(100, 10);
    // foodLabor=90, stickCons=40, bonus=40/3 → raw=90+40/3=103.33 < 120
    check('F1c: ww=10 → produced=103.33 (под cap 120)', approx(API.computeFood().produced, 90 + 40 / 3));
    // foodLabor=85, stickCons=min(60,100,120)=60, bonus=20 → raw=85+20=105 < 120
    set(100, 15);
    check('F1d: consumed=60 → bonus=20 → produced=105 (под cap)', API.computeFood().produced === 105);
    // foodLabor=83.5 (ww=16.5), stickCons=min(66,100,120)=66, bonus=22 → raw=83.5+22=105.5 < 120
    set(100, 16.5);
    check('F1e: consumed=66 → produced=105.5 (под cap)', API.computeFood().produced === 105.5);
    // foodLabor=84.9 (ww=15.1), stickCons=min(60.4,100,120)=60.4, bonus=20.13 → raw=84.9+20.13=105.03 < 120
    set(100, 15.1);
    check('F1f: consumed=60.4 → produced=105.03 (под cap)', approx(API.computeFood().produced, 84.9 + 60.4 / 3));
    // eff-буст: lit=20 (eff 1.2) → foodLabor=120-0=120, raw=120×1.2=144 > 120 → cap-wall
    set(100, 0, { literacyLevel: 20 });
    check('F1g: lit20 eff1.2 p=100 ww=0 → produced=120 (cap-wall без палок)', API.computeFood().produced === 120);
}

// F2: net при p=cap (wall) с stick-bonus — bonus ВСЕГДА сгорает (raw = p + bonus > cap).
// v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests. При eff=1: foodLabor = people - ww.
// p=120 ww=10 terr0: foodLabor=110, stickCons=40, bonus=13.33 → raw=123.33 > 120 → net=0.
// p=120 ww=10 terr1: foodLabor=110, raw=123.33 < 170 → net=3.33.
{
    set(120, 0);
    check('F2a: p=120 ww=0 → net=0 (wall)', API.computeFood().netSurplus === 0);
    set(120, 10);
    // foodLabor=110, stickCons=min(40,120,120)=40, bonus=13.33 → raw=123.33 > 120 → net=0
    check('F2b: p=120 ww=10 → net=0 (bonus 13.33 сгорает: 123.33 > 120)', API.computeFood().netSurplus === 0);
    set(120, 25);
    // foodLabor=95, stickCons=min(100,120,120)=100, bonus=33.33 → raw=128.33 > 120 → net=0
    check('F2c: p=120 ww=25 (max) → net=0 (128.33 > 120)', API.computeFood().netSurplus === 0);
    // terr1 (cap=170): тот же p=120, ww=10 → foodLabor=110, raw=123.33 < 170 → net=+3.33
    set(120, 10, { territoryLevel: 1 });
    check('F2d: terr1 p=120 ww=10 → net=+3.33 (bonus под cap 170)', approx(API.computeFood().netSurplus, 110 + 40/3 - 120));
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
    // terr1: p=120, ww=10, net=+13.33 → growth=min(1%×p, 13.33), пока p<cap.
    // v12.179 (fix-people-fractional): целые people (floor) → p достигает cap 170.
    set(120, 10, { territoryLevel: 1 });
    for (let i = 0; i < 60; i++) API.tick();
    check('F4c: terr1 60 тиков → p=170 (v12.179: целые people достигают cap)', API.state().people === 170);
    check('F4d: terr1 60 тиков → net=0 (wall, p=cap)', API.computeFood().netSurplus === 0);
    check('F4e: terr1 tail: ww=10 сохранён (clamp: roles ≤ p)', API.state().woodWorkers === 10);
    // ещё 60 тиков → p стабилен на 170 (wall)
    for (let i = 0; i < 60; i++) API.tick();
    check('F4f: +60 тиков → p=170 (wall стабилен)', API.state().people === 170);
}

process.exit(failures === 0 ? 0 : 1);
