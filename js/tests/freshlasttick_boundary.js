// v12.166 (test-freshlasttick-boundary): freshLastTick() unit F1-F6 — 0 unit-coverage было
// (lastTick покрывался только через resetLastTick/resetState/doPrestige косвенно).
// Контракт (state.js v12.72/v12.148): science/net/produced/consumption = литералы 0,
// people/tick = из state (тик ДО net/produced/consumption — Δ-контракт d.tick),
// idempotent, resetLastTick() === freshLastTick() (одна формула),
// noTick ⇔ state.tick === lastTick.tick (ui.js).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, freshLastTick, lastTick: () => lastTick, resetLastTick, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// F1: литеральные 0 — science/net/produced/consumption (не из state)
{ API.setState({ ...API.DEFAULT(), science: 7, people: 42, tick: 9 });
  const lt = API.freshLastTick();
  check('F1: science=0 (литерал, не state.science=7)', lt.science === 0);
  check('F1: net=0, produced=0, consumption=0 (литералы)', lt.net === 0 && lt.produced === 0 && lt.consumption === 0); }

// F2: people/tick — из state
{ API.setState({ ...API.DEFAULT(), people: 130, tick: 55 });
  const lt = API.freshLastTick();
  check('F2: people = state.people (130)', lt.people === 130);
  check('F2: tick = state.tick (55)', lt.tick === 55); }

// F3: дробный people (v12.92) — без floor/round
{ API.setState({ ...API.DEFAULT(), people: 100.75, tick: 3 });
  const lt = API.freshLastTick();
  check('F3: people дробный 100.75 — нет floor/round', lt.people === 100.75);
  check('F3: tick целое 3', lt.tick === 3); }

// F4: idempotent — 2 вызова при неизменном state → равные объекты
{ API.setState({ ...API.DEFAULT(), people: 60, science: 11, tick: 7 });
  const a = API.freshLastTick();
  const b = API.freshLastTick();
  check('F4: idempotent (2 вызова → равные)', JSON.stringify(a) === JSON.stringify(b)); }

// F5: resetLastTick() === freshLastTick() — одна формула (v12.72)
{ API.setState({ ...API.DEFAULT(), people: 88, tick: 12 });
  const a = API.freshLastTick();
  API.resetLastTick();
  const b = API.lastTick();
  check('F5: resetLastTick() → lastTick = freshLastTick() (1:1)', JSON.stringify(a) === JSON.stringify(b)); }

// F6: noTick-граница (v12.148): resetLastTick при state.tick=T → lastTick.tick === T
// → noTick (state.tick === lastTick.tick); после tick (T+1) → не noTick
{ API.setState({ ...API.DEFAULT(), people: 100, tick: 20 });
  API.resetLastTick();
  check('F6: resetLastTick → noTick (lastTick.tick === state.tick)', API.lastTick().tick === 20);
  API.setState({ ...API.state(), tick: 21 });
  check('F6: tick+1 → не noTick (state.tick > lastTick.tick)', API.state().tick > API.lastTick().tick); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
