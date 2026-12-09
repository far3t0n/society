// test-clamproles-growth-seq: growth → sum(pr+ww) > p → БЕЗ re-clamp (invariant).
// v2.2: clampRoles — ЕДИНАЯ точка (gameTick после tickFood). Growth mutit people,
// но НЕ mutit priests/ww → после роста sum <= p ВСЕГДА (clampRoles idempotent при sum<=p).
// Регрессия: если clampRoles станет non-idempotent (второй вызов ломает sum) — тест упадёт.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, clampRoles, tickFood, computeFood, growthPerTick, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const sum = () => API.state().priests + API.state().woodWorkers;

// T1: growth не ломает clamp — p=100, pr+ww=50, +growth → sum не меняется (growth = только people)
// v12.680 (task 179 fix): foodLabor() отнимает ww и priests. Чтобы жрецы/дровосеки выжили,
// нужен surplus: ww=10, pr=0, terr=1, lit=10 → foodLabor=100, rawLabor=124.67 > 100.
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0, woodWorkers: 10, territoryLevel: 1, literacyLevel: 10 });
  const pr0 = API.state().priests, ww0 = API.state().woodWorkers;
  API.tickFood(); // growth: min(1%×100, net) = min(1, net); net > 0 → +1
  check('T1: growth — priests/ww не меняются (p=' + API.state().people + ')', API.state().priests === pr0 && API.state().woodWorkers === ww0);
  check('T1: growth — sum(pr+ww) < p (clamp не нужен)', sum() < API.state().people); }

// T2: clampRoles idempotent — 2 вызова подряд = тот же state
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 30, woodWorkers: 20 });
  API.clampRoles();
  const p1 = API.state().people, pr1 = API.state().priests, ww1 = API.state().woodWorkers;
  API.clampRoles();
  check('T2: clampRoles idempotent (sum<=p — 2-й вызов = no-op)',
    API.state().people === p1 && API.state().priests === pr1 && API.state().woodWorkers === ww1); }

// T3: overflow → clamp → growth → sum <= p (весь тик: killDeficit→growth→clamp)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 60, woodWorkers: 50 });
  const f0 = API.computeFood(); // net = 100×1 - 100 = 0... pr+ww=110 > p=100
  API.clampRoles(); // scale: ww=floor(50×100/110)=45, pr=100-45=55
  const p1 = API.state().people, pr1 = API.state().priests, ww1 = API.state().woodWorkers;
  check('T3: clamp overflow — sum=people (pr=' + pr1 + ' ww=' + ww1 + ')', pr1 + ww1 === p1);
  API.tickFood(); // growth на clamped state
  check('T3: после growth — sum(pr+ww) <= p', sum() <= API.state().people); }

// T4: edge — p=10, pr+ww=15 (overflow), clamp → growth (net может быть >0)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 8, woodWorkers: 7, territoryLevel: 0, yieldLevel: 0 });
  API.clampRoles(); // ww=floor(7×10/15)=4, pr=10-4=6
  check('T4: clamp p=10 — sum=10 (pr=' + API.state().priests + ' ww=' + API.state().woodWorkers + ')', sum() === 10);
  API.tickFood();
  check('T4: после growth — sum(pr+ww) <= p (no re-clamp needed)', sum() <= API.state().people);
  API.clampRoles(); // 2-й clamp — no-op (idempotent)
  check('T4: 2-й clampRoles — no-op (idempotent)', sum() <= API.state().people); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
