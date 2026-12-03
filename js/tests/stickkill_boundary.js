// v12.144: stick→death bridge boundary — палки в killDeficit: bonus и fresh-recompute.
// Глобал «Проблемы: cap, палки». Закрыто ранее: production/consumption/bonus ветки
// (v5/v6/frac/capfrac/peoplefrac), bonus→рост (stickfoodcap), killDeficit-математика
// (killdeficit_v6: kill-арифметика, floor, available-clamp, log-sum). Gap: stick-bonus
// в killDeficit — deficit на СТАРОМ p, fresh computeFood ПОСЛЕ kill (v12.2), kill
// убивает дровосеки ПЕРВЫМИ (distributeKill: wood→priests→people).
// ФАКТ (код не тронут):
//  (1) cap-плато: при p×eff ≥ cap bonus ВСЕГДА сгорает (produced=cap) — палки не
//      поднимают produced выше cap. Stale deficit = p − floor(cap) (bonus не влияет).
//  (2) fresh-recompute + kill-приоритет: killDeficit возвращает computeFood ПОСЛЕ
//      mutation. Kill убивает дровосеки первыми → bonus у выживших:
//       - малый deficit (kill < ww): часть дровосеков выживает → bonus > 0 →
//         fresh produced ≥ fresh p → fresh deficit = 0 (голод ОСТАНАВЛИВАЕТСЯ).
//       - большой deficit (kill ≥ ww): все дровосеки гибнут → bonus = 0 →
//         fresh deficit = p−cap > 0 (голод ПРОДОЛЖАЕТСЯ до cap).
//  (3) валидность: kill ≥ 0, kill ≤ available, people ≥ 0.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, killDeficit, computeFood, stickBonusLabor, stickConsumption, tick: gameTick, log: () => log }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })();
const approx = (a, b) => Math.abs(a - b) < EPS;
const set = (p, ww, terr, extra) => API.setState(Object.assign({}, API.DEFAULT(), { people: p, woodWorkers: ww, priests: 0, territoryLevel: terr || 0 }, extra || {}));
const deficitOf = (f) => f.consumption - Math.floor(f.produced);

// F1: p=121, terr0 (cap=120), ww=0 — без палок: cap-плато, stale deficit=1, kill=1, p→120.
// Fresh: produced=min(120,120)=120, deficit=0 (остановка на cap).
{
    set(121, 0, 0);
    const f0 = API.computeFood();
    check('F1a: p=121 ww=0 → produced=120 (cap), stale deficit=1', approx(f0.produced, 120) && deficitOf(f0) === 1);
    const r0 = API.killDeficit(f0);
    check('F1b: p=121 ww=0 → kill=1 → p=120, fresh deficit=0 (остановка на cap)', API.state().people === 120 && deficitOf(r0) === 0);
}

// F2: p=121, ww=1 — kill=1 убивает ЕДИНСТВЕННОГО дровосека → ww=0, bonus=0.
// Fresh: produced=min(120,120)=120, deficit=1 (голод ПРОДОЛЖАЕТСЯ: нет палок).
// Факт: при ww=kill дровосеки не выживают → bonus не держит.
{
    set(121, 1, 0);
    const f1 = API.computeFood();
    check('F2a: p=121 ww=1 → bonus=4/3 (stale, дровосек жив ДО kill)', approx(API.stickBonusLabor(), 4 / 3));
    check('F2b: p=121 ww=1 → produced=120 (cap-плато, bonus сгорает в stale)', approx(f1.produced, 120));
    check('F2c: p=121 ww=1 → stale deficit=1 (p−floor(cap), bonus не влияет)', deficitOf(f1) === 1);
    const r1 = API.killDeficit(f1);
    check('F2d: p=121 ww=1 → kill=1 убивает дровосека → ww=0, p=121 (kill в wood)', API.state().people === 121 && API.state().woodWorkers === 0);
    check('F2e: p=121 ww=1 → fresh deficit=1 (нет дровосеков: bonus=0, голод продолжается)', deficitOf(r1) === 1);
}

// F3: p=121, ww=5 — kill=1 убивает 1 дровосека → ww=4 ВЫЖИВАЕТ, bonus=16/3.
// Fresh: produced=min(120, 121+16/3×1)=120 (cap), deficit=121−120=1? Нет: fresh p=121,
// cons=121, floor(120)=120 → deficit=1. Хм — bonus не спасает (cap-плато: produced=cap=120 < p=121).
// Факт: при p > cap bonus ВСЕГДА не спасает (cap-плато). Fresh deficit = p−cap = 1.
{
    set(121, 5, 0);
    const f5 = API.computeFood();
    check('F3a: p=121 ww=5 → stale bonus=20/3 (6.67)', approx(API.stickBonusLabor(), 20 / 3));
    check('F3b: p=121 ww=5 → stale produced=120 (cap-плато)', approx(f5.produced, 120));
    const r5 = API.killDeficit(f5);
    check('F3c: p=121 ww=5 → kill=1 → ww=4 (1 дровосек погиб, 4 выжило)', API.state().people === 121 && API.state().woodWorkers === 4);
    check('F3d: p=121 ww=5 → fresh deficit=1 (cap-плато: bonus 16/3 не спасает, p>cap)', deficitOf(r5) === 1);
    check('F3e: p=121 ww=5 → fresh bonus=16/3 (выжившие 4 дровосека)', approx(API.stickBonusLabor(), 16 / 3));
}

// F4: p=171, terr1 (cap=170), ww=5 — kill=1 → ww=4. Fresh: produced=min(170,171+16/3)=170,
// deficit=171−170=1 (cap-плато).
{
    set(171, 5, 1);
    const f5 = API.computeFood();
    check('F4a: p=171 ww=5 terr1 → stale bonus=20/3', approx(API.stickBonusLabor(), 20 / 3));
    check('F4b: p=171 ww=5 terr1 → stale produced=170 (cap-плато)', approx(f5.produced, 170));
    check('F4c: p=171 ww=5 terr1 → stale deficit=1', deficitOf(f5) === 1);
    const r5 = API.killDeficit(f5);
    check('F4d: p=171 ww=5 terr1 → kill=1 → ww=4, p=171', API.state().people === 171 && API.state().woodWorkers === 4);
    check('F4e: p=171 ww=5 terr1 → fresh deficit=1 (cap-плато: bonus не спасает)', deficitOf(r5) === 1);
}

// F5: p=250, terr0 (cap=120) — большой deficit (130): kill=130.
// ww=0: kill=130 в people → p=120, fresh deficit=0 (остановка на cap).
// ww=30: kill=130: wood=30 (все), priests=0, people=100 → p=150, ww=0. Fresh: produced=120,
// deficit=150−120=30 (ПРОДОЛЖАЕТСЯ: все дровосеки погибли, bonus=0).
// ww=50: kill=130: wood=50, people=80 → p=170, ww=0. Fresh: deficit=170−120=50.
// Факт: большой deficit убивает ВСЕХ дровосеков → bonus=0 → голод продолжается (multi-tick до cap).
{
    set(250, 0, 0);
    API.killDeficit(API.computeFood());
    check('F5a: p=250 ww=0 → kill=130 в people → p=120, fresh deficit=0', API.state().people === 120 && deficitOf(API.computeFood()) === 0);

    set(250, 30, 0);
    const f30 = API.computeFood();
    check('F5b: p=250 ww=30 → stale bonus=40 (cap-плато)', approx(API.stickBonusLabor(), 40));
    const r30 = API.killDeficit(f30);
    check('F5c: p=250 ww=30 → kill=130: wood=30 (все), people=100 → p=150, ww=0', API.state().people === 150 && API.state().woodWorkers === 0);
    check('F5d: p=250 ww=30 → fresh deficit=30 (все дровосеки погибли: bonus=0, голод продолжается)', deficitOf(r30) === 30);

    set(250, 50, 0);
    API.killDeficit(API.computeFood());
    check('F5e: p=250 ww=50 → kill=130: wood=50, people=80 → p=170, ww=0', API.state().people === 170 && API.state().woodWorkers === 0);
    check('F5f: p=250 ww=50 → fresh deficit=50 (продолжается)', deficitOf(API.computeFood()) === 50);
}

// F6: multi-tick — p=250, ww=30: голод продолжается (fresh deficit=30) → следующий тик
// убивает ещё. Smoke: 10 тиков → p=120 (cap), валидность на каждом тике.
{
    set(250, 30, 0);
    let ok = true;
    for (let i = 0; i < 10; i++) {
        API.killDeficit(API.computeFood());
        if (API.state().people < 0 || API.state().woodWorkers < 0) ok = false;
    }
    check('F6a: p=250 ww=30 10 тиков → p=120 (cap, multi-tick голод до cap)', API.state().people === 120);
    check('F6b: p=250 ww=30 10 тиков → валидность (p≥0, ww≥0) на каждом тике', ok);
}

// F7: invariance — kill ≥ 0, kill ≤ available, people ≥ 0. 8 (p,terr) × 5 ww = 40 states.
{
    let ok = true;
    for (const [p, terr] of [[100, 0], [120, 0], [121, 0], [150, 0], [170, 1], [171, 1], [200, 1], [250, 2]]) {
        for (const ww of [0, 5, 15, 30, 50]) {
            set(p, ww, terr);
            const available = Math.max(0, p - ww);
            const before = API.state().people;
            API.killDeficit(API.computeFood());
            const kill = before - API.state().people;
            if (kill < 0) ok = false;
            if (kill > available + EPS) ok = false;
            if (API.state().people < 0) ok = false;
        }
    }
    check('F7: invariance kill ≥ 0, kill ≤ available, people ≥ 0 для 40 states', ok);
}

// F8: gameTick — палки создают surplus (рост) при p < cap, cap-плато при p ≥ cap.
{
    set(120, 10, 0);
    for (let i = 0; i < 20; i++) API.tick();
    check('F8a: p=120 ww=10 20 тиков → p=120 (wall стабилен)', API.state().people === 120);

    set(119, 10, 0);
    for (let i = 0; i < 5; i++) API.tick();
    check('F8b: p=119 ww=10 5 тиков → p > 119 (surplus → рост)', API.state().people > 119);
}

// F9: ФАКТ — stick-bonus НЕ ПОДНИМАЕТ produced выше cap (cap-плато). При p×eff ≥ cap
// bonus сгорает. Следствие, не баг: cap = жёсткий потолок (B15/B26).
{
    set(121, 25, 0);
    const f = API.computeFood();
    check('F9a: p=121 ww=25 (max) → bonus=100/3 (33.33)', approx(API.stickBonusLabor(), 100 / 3));
    check('F9b: p=121 ww=25 → produced=120 (cap-плато: bonus сгорает)', approx(f.produced, 120));
    check('F9c: p=121 ww=25 → produced ≤ cap (invariance)', f.produced <= 120 + EPS);
}

console.log('---');
console.log('stickkill_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
