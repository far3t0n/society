// test-main-log-tick: logMsg — тик-сообщения (game.js killDeficit/applyGrowth) —
// 0 dedicated unit coverage: main_ticklog.js покрывает logMsg growth/kill/neutral/runSci,
// НО тик-путь (gameTick → logMsg) не покрыт boundary-тестами:
//   R1: fresh (p=100 idle) → нет log-сообщений (нет kill/growth)
//   R2: surplus → growth logMsg «👶 +N (net X.X)» — p меняется, log содержит цифры
//   R3: kill logMsg «💀 Голод: -N (дровосеки X, жрецы Y, еда Z)» — цифры = реально убито
//   R4: wall (p=cap) → нет log-сообщений (net=0, нет kill/growth)
//   R5: дробный p → kill floor, log = реально убито (не deficit)
//   R6: kill+growth в одном тике → kill ДО growth (fresh deficit)
//   R7: tick-префикс [tick] — текущий tick (не stale)
//   R8: multi-tick spiral — log за каждый тик, p → wall
//   R9: kill с ролями (ww+pr) — цифры = распределение (ww/pr/еда)
//   R10: growth log net — fmtNet 1dp (20.0, 5.1)
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, computeFood, log: () => log }');
}

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : ''));
    if (!cond) failures++;
}
const newMsgs = (A, lb) => A.log().slice(0, A.log().length - lb);

// R1: fresh (p=100 idle) → нет log-сообщений
{
    const A = mk();
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R1: fresh idle — нет log-сообщений', m.length === 0, JSON.stringify(m));
}

// R2: surplus → growth logMsg
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, literacyLevel: 20 })); // eff 1.2, net=20
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R2a: surplus → 1 log-сообщение', m.length === 1, JSON.stringify(m));
    check('R2b: log «👶 +1»', m.some(l => l.includes('👶 +1')));
    check('R2c: log содержит net', m.some(l => l.includes('net 20.0')));
    check('R2d: p=101', A.state().people === 101);
}

// R3: kill logMsg — цифры = реально убито
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 130, woodWorkers: 5, priests: 2 }));
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R3a: kill → 1 log-сообщение', m.length === 1, JSON.stringify(m));
    check('R3b: log «💀 Голод: -10»', m.some(l => l.includes('💀 Голод: -10')));
    check('R3c: log «дровосеки 5»', m.some(l => l.includes('дровосеки 5')));
    check('R3d: log «жрецы 2»', m.some(l => l.includes('жрецы 2')));
    check('R3e: log «еда 3»', m.some(l => l.includes('еда 3')));
    check('R3f: p=127', A.state().people === 127);
}

// R4: wall (p=cap=120) → нет log-сообщений
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 120 }));
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R4: wall p=120 — нет log-сообщений', m.length === 0, JSON.stringify(m));
    check('R4b: p=120 (стабильно)', A.state().people === 120);
}

// R5: дробный p → kill floor, log = реально убито
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 125.7 })); // deficit=125.7-120=5.7, kill=floor(5.7)=5
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R5a: log «💀 Голод: -5» (floor 5.7→5)', m.some(l => l.includes('💀 Голод: -5')), JSON.stringify(m));
    check('R5b: p=120.7 (дробный)', A.state().people === 120.7);
}

// R6: kill+growth в одном тике → kill ДО growth (fresh deficit)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 130, woodWorkers: 5, priests: 2, literacyLevel: 50 }));
    // eff 1.5: after kill p=127, raw=127×1.5=190.5, cap=120, prod=120, cons=127, net=-7 → no growth
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R6a: kill только (нет growth при net<0)', m.length === 1, JSON.stringify(m));
    check('R6b: log «💀»', m.some(l => l.includes('💀')));
    check('R6c: нет «👶»', !m.some(l => l.includes('👶')));
    check('R6d: p=127', A.state().people === 127);
}

// R7: tick-префикс [tick] — текущий tick
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 121, tick: 5 }));
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R7a: префикс [6] (tick 5→6)', m.some(l => l.startsWith('[6]')), JSON.stringify(m));
    check('R7b: tick=6', A.state().tick === 6);
}

// R8: multi-tick spiral — log за каждый тик, p → wall
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 200 }));
    const lb = A.log().length;
    A.tick(); // p=200→120 (kill 80)
    const m1 = newMsgs(A, lb);
    check('R8a: t1 — log «💀 Голод: -80»', m1.some(l => l.includes('💀 Голод: -80')), JSON.stringify(m1));
    check('R8b: p=120 (wall)', A.state().people === 120);
    const lb2 = A.log().length;
    A.tick(); // wall — нет log
    const m2 = newMsgs(A, lb2);
    check('R8c: t2 — нет log (wall)', m2.length === 0, JSON.stringify(m2));
}

// R9: kill с ролями — цифры = распределение
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 130, woodWorkers: 8, priests: 3 }));
    // deficit=10, kill=10: ww=8, pr=2, people=0
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R9a: log «дровосеки 8»', m.some(l => l.includes('дровосеки 8')), JSON.stringify(m));
    check('R9b: log «жрецы 2»', m.some(l => l.includes('жрецы 2')));
    check('R9c: log «еда 0»', m.some(l => l.includes('еда 0')));
    check('R9d: ww=0, pr=1', A.state().woodWorkers === 0 && A.state().priests === 1);
}

// R10: growth log net — fmtNet 1dp
// v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests. With ww=0, pr=0, foodLabor = people.
// produced = foodLabor × eff = people × eff × eff = people × eff².
// growth = min(1%×p, net) — need p >= 100 for growth >= 1.
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, literacyLevel: 30 })); // eff 1.3, net=20
    const lb = A.log().length;
    A.tick();
    const m = newMsgs(A, lb);
    check('R10a: net 20.0 (fmtNet 1dp)', m.some(l => l.includes('net 20.0')), JSON.stringify(m));

    const B = mk();
    B.setState(Object.assign({}, B.DEFAULT(), { people: 100, literacyLevel: 3 })); // eff 1.03, produced=106.09, net=6.09
    const lb2 = B.log().length;
    B.tick();
    const m2 = newMsgs(B, lb2);
    check('R10b: net 6.1 (fmtNet 1dp)', m2.some(l => l.includes('net 6.1')), JSON.stringify(m2));
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);
