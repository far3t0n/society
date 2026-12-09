// test-killdeficit-v6-boundary: distributeKill/killDeficit — kill-арифметика, floor(deficit),
// available-clamp, log-sum invariant. 12 boundary K1-K12.
// cap = 120 + 50×terr (base 120); deficit = cons - floor(prod); kill = min(floor(deficit), available).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, killDeficit, distributeKill, computeFood, log: () => log }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const set = (people, ww, pr, extra) => API.setState(Object.assign({}, API.DEFAULT(), { people, woodWorkers: ww, priests: pr }, extra || {}));
// deficit(p, ww, pr, terr): cap=120+50t, raw=p+ww×4/3, prod=min(cap, raw), d=max(0, p-floor(prod))
const deficit = (p, ww, pr, terr) => {
    const cap = 120 + 50 * (terr || 0);
    const prod = Math.min(cap, p + ww * 4 / 3);
    return Math.max(0, p - Math.floor(prod));
};

// --- K1: distributeKill(0) → нет мутаций, нет log ---
{
    set(100, 5, 5);
    API.distributeKill(0);
    const s = API.state(), l = API.log();
    check('K1: distributeKill(0) — state не меняется, log пуст',
        s.people === 100 && s.woodWorkers === 5 && s.priests === 5 && l.length === 0);
}

// --- K2: kill < ww → только дровосеки ---
{
    set(100, 50, 10);
    const d = API.distributeKill(30);
    const s = API.state();
    check('K2: kill=30 < ww=50 → d={30,0,0}, s.ww=20, pr=10, p=100',
        d.wood === 30 && d.priests === 0 && d.people === 0 &&
        s.woodWorkers === 20 && s.priests === 10 && s.people === 100);
}

// --- K3: kill = ww → все дровосеки, priests не трогается ---
{
    set(100, 50, 10);
    const d = API.distributeKill(50);
    const s = API.state();
    check('K3: kill=50 = ww → d={50,0,0}, s.ww=0, pr=10, p=100',
        d.wood === 50 && d.priests === 0 && d.people === 0 &&
        s.woodWorkers === 0 && s.priests === 10 && s.people === 100);
}

// --- K4: ww=0, kill < pr → только жрецы ---
{
    set(100, 0, 40);
    const d = API.distributeKill(15);
    const s = API.state();
    check('K4: ww=0, kill=15 < pr=40 → d={0,15,0}, s.pr=25, p=100',
        d.wood === 0 && d.priests === 15 && d.people === 0 &&
        s.priests === 25 && s.people === 100);
}

// --- K5: ww=pr=0 → весь kill в people ---
{
    set(100, 0, 0);
    const d = API.distributeKill(7);
    const s = API.state();
    check('K5: ww=pr=0, kill=7 → d={0,0,7}, state не мутирует (мутация в killDeficit)',
        d.wood === 0 && d.priests === 0 && d.people === 7 && s.people === 100);
}

// --- K6: kill > ww+pr → остаток в people, sum = kill (без double-subtract) ---
{
    set(100, 5, 5);
    const d = API.distributeKill(30);
    check('K6: kill=30 > ww+pr=10 → d={5,5,20}, sum=30',
        d.wood === 5 && d.priests === 5 && d.people === 20 &&
        d.wood + d.priests + d.people === 30);
}

// --- K7: floor(deficit) — дробный deficit → floor ---
// p=250, ww=0, pr=0, terr=1: cap=170, prod=170, cons=250 → deficit=80 (целое)
{
    set(250, 0, 0, { territoryLevel: 1 });
    const r0 = API.computeFood();
    check('K7a: p=250, ww=0, terr=1 → deficit=80 (cons 250 - floor(prod 170))',
        r0.consumption - Math.floor(r0.produced) === 80);
    API.killDeficit(r0);
    const s = API.state();
    check('K7b: kill=min(80, 250)=80 → s.p=170 (=cap, fresh deficit=0)',
        s.people === 170);
    // дробный floor: p=250, ww=1: prod=min(170, 250+1.33)=170 → deficit=80.
    // нужен дробный deficit: floor(prod) < prod. prod целое всегда (cap целое, p целое)...
    // дробные people (v12.92): p=250.7 → cons=250.7, prod=170 → deficit=80.7 → floor=80.
    set(250.7, 0, 0, { territoryLevel: 1 });
    const r2 = API.killDeficit(API.computeFood());
    const s2 = API.state();
    check('K7c: p=250.7 (дробные) → deficit=80.7 → floor=80 → s.p=170.7 (остаток 0.7 остаётся)',
        s2.people === 170.7);
}

// --- K8: available=0 (все рабочие) → kill=0, state не меняется, fresh deficit сохраняется ---
// p=200, ww=150, pr=80, terr=0: ww+pr=230 > p=200 → available=0.
// v12.680 (task 179 fix): foodLabor = max(0, laborTotal - ww - pr) = max(0, 200-150-80) = 0.
// rawLabor = 0 × 1 + 0 = 0 → produced=0, cons=200, deficit=200.
{
    set(200, 150, 80, { territoryLevel: 0 });
    const r = API.killDeficit(API.computeFood());
    const s = API.state();
    check('K8: p=200, ww=150, pr=80 (available=0) → kill=0, state не меняется, fresh deficit=160',
        s.people === 200 && s.woodWorkers === 150 && s.priests === 80 &&
        r.consumption - Math.floor(r.produced) === 160);
}

// --- K9: log-sum invariant — '💀 Голод: -N', N = реально убито (sum dist) ---
// p=250, ww=30, pr=20: deficit=80, available=200, kill=80 → dist={30,20,30}, sum=80.
{
    set(250, 30, 20, { territoryLevel: 1 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    const log = API.log();
    const m = log[log.length - 1] || '';
    check('K9: p=250, ww=30, pr=20 → kill=80: ww→0, pr→0, p=250-30=220 (people -= dist.people), log "-80" (sum)',
        s.woodWorkers === 0 && s.priests === 0 && s.people === 220 &&
        m.indexOf('💀 Голод: -80') !== -1);
}

// --- K10: kill ограничен available (ww+pr < p, deficit > available) ---
// p=200, ww=100, pr=95: available=5. cap=120: prod=120, cons=200 → deficit=80 → kill=5.
// dist: wood=min(100,5)=5, rem=0 → priests=0, people=0. p не меняется!
{
    set(200, 100, 95);
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('K10: p=200, ww=100, pr=95 (available=5) → kill=5: ww 100→95, pr=95, p=200 (kill ≤ available)',
        s.woodWorkers === 95 && s.priests === 95 && s.people === 200);
}

// --- K11: kill = available → people дойдут ровно до ww+pr (floor) ---
// p=170, ww=10, pr=5, terr=1: cap=170, prod=170+13.33→170, cons=170 → deficit=0. Не выйдет.
// p=175, ww=10, pr=5, terr=1: prod=170, cons=175 → deficit=5, available=160 → kill=5.
// dist: wood=min(10,5)=5, rem=0 → p=175 не меняется. Хм — kill ушёл в ww.
// p=175, ww=0, pr=5, terr=1: prod=170, cons=175 → deficit=5, available=170 → kill=5.
// dist: wood=0, priests=min(5,5)=5, rem=0 → p=175, pr=0. people-kill=0.
{
    set(175, 0, 5, { territoryLevel: 1 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('K11: p=175, ww=0, pr=5, terr=1 → kill=5: pr 5→0, p=175 (все в priests)',
        s.priests === 0 && s.woodWorkers === 0 && s.people === 175);
}

// --- K12: много тиков — invariant people ≥ 0, убывание до cap ---
// p=300, ww=0, pr=0, terr=0: cap=120, prod=120, cons=300 → deficit=180 → kill=180 → p=120.
{
    set(300, 0, 0, { territoryLevel: 0 });
    let ok = true;
    let prev = 300;
    for (let i = 0; i < 5; i++) {
        API.killDeficit(API.computeFood());
        const s = API.state();
        if (s.people < 0 || s.woodWorkers < 0 || s.priests < 0 || s.people > prev) { ok = false; break; }
        prev = s.people;
    }
    const s = API.state();
    check('K12: 5 тиков killDeficit с p=300 → t1: kill=180 → p=120; t2-t5: deficit=0 no-op; stop на cap',
        ok && s.people === 120);
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
