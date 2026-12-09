// test-main-ticklog: gameTick оркестрация — logMsg-ветки (тесты-сироты:
// buttons_prestige.js P1-P4 покрыли renderButtonsPrestige, таска закрыта;
// logMsg growth/kill в gameTick не проходили ни в одном тесте suite).
// v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, tick: gameTick }');
}

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : '')); if (!cond) failures++; }

// T1: surplus (p=80, cap=120, prod=80, cons=80, net=0 — growth только через stickBonus)
// p=80, eff=1, rawLabor=80, cap=120, prod=80, cons=80, net=0 → нет growth
// Для growth нужно net>0: p=80, territory=1 (cap=170), prod=80, cons=80, net=0 — всё равно 0
// Growth = min(1%×p, net). net=0 → growth=0. Нужен stickBonus: ww=10, stickBonus=10×1/3×1=3.33
// p=80, ww=10, territory=1: rawLabor=80+3.33=83.33, prod=83.33, cons=80, net=3.33, growth=min(0.8,3.33)=0.8→0
// p=100, ww=20, territory=1: rawLabor=100+6.67=106.67, prod=106.67, cons=100, net=6.67, growth=min(1,6.67)=1
{ const A = mk();
  const __els = A.__els;
  A.setState({ ...A.DEFAULT(), people: 100, woodWorkers: 20, territoryLevel: 1 });
  const p0 = A.state().people;
  A.tick();
  check('T1: tick++ (0→1)', A.state().tick === 1);
  check('T1: growth — люди растут (100 → 101)', A.state().people === p0 + 1, p0 + '→' + A.state().people);
  check('T1: logMsg growth — #event-log содержит "👶 +1"',
    __els['event-log'].innerHTML.includes('👶 +1'), __els['event-log'].innerHTML.slice(0,100)); }

// T2: deficit (p=125, cap=120, prod=120, cons=125, deficit=5) → kill 5, logMsg "💀 Голод"
{ const A = mk();
  const __els = A.__els;
  A.setState({ ...A.DEFAULT(), people: 125 });
  const p0 = A.state().people;
  A.tick();
  check('T2: deficit → люди умирают (125 → 120)', A.state().people === p0 - 5, p0 + '→' + A.state().people);
  check('T2: logMsg kill — #event-log содержит "Голод"',
    __els['event-log'].innerHTML.includes('Голод'), __els['event-log'].innerHTML.slice(0,100)); }

// T3: neutral (p=120, cap=120, net=0) → нет growth, нет kill
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 120 });
  A.tick();
  check('T3: neutral (p=cap) → people не меняется (120)', A.state().people === 120, String(A.state().people)); }

// T4: runSci — science копится (tick=1, priests=1, sciRate=1)
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили (не было deficit),
// нужен surplus: ww=20, terr=1 → cap=170, foodLabor = 120-20-1 = 99, stickCons=min(80,120,170)=80,
// rawLabor = 99 + 80/3 = 125.67, net = 5.67 > 0 → жрецы выживают, science +1.
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 120, woodWorkers: 20, priests: 1, territoryLevel: 1 });
  A.tick();
  check('T4: runSci = science (1.0 после 1 тика)', Math.abs(A.state().runSci - 1.0) < A.EPS(), String(A.state().runSci));
  check('T4: science = 1.0', Math.abs(A.state().science - 1.0) < A.EPS(), String(A.state().science)); }

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('main_ticklog: ALL PASS');
