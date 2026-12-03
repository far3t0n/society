// Smoke-тест: 100 тиков, люди/еда не ушли в -1. v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: resetGame, DEFAULT: () => DEFAULT_STATE, cfg: CONFIG }');
const localStorage = API.localStorage;

const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// 100 тиков: люди >= 0, еда produced >= 0, consumption >= 0
{ API.setState({ ...API.DEFAULT() });
  let ok = true, minPeople = Infinity;
  for (let t = 1; t <= 100; t++) {
      API.tick();
      const s = S();
      const food = API.computeFood();
      if (s.people < 0 || !Number.isFinite(s.people)) ok = false;
      if (food.produced < 0 || food.consumption < 0) ok = false;
      minPeople = Math.min(minPeople, s.people);
  }
  check('smoke: 100 тиков — люди >= 0, еда >= 0 (мин. людей ' + minPeople + ')', ok && minPeople >= 0);
}

// people не уходит в отрицательные после роста + clamp
{ API.setState({ ...API.DEFAULT() });
  for (let t = 1; t <= 100; t++) API.tick();
  check('smoke: people целое >= 0', Number.isInteger(S().people) && S().people >= 0);
}

{ API.setState({ ...API.DEFAULT(), people: 300, science: 5000, literacyLevel: 5, tick: 999 });
  localStorage.setItem('society_save_v12', JSON.stringify({ people: 300, science: 5000, literacyLevel: 5, tick: 999 }));
  API.reset();
  const r = API.state();
  check('v0.56: resetGame — прогресс удалён (p/tick/level = default)',
        r.people === 100 && r.tick === 0 && r.literacyLevel === 0 && r.science === 0); }
{ API.setState({ ...API.DEFAULT(), woodWorkers: 3 });
  localStorage.setItem('society_save_v12', JSON.stringify({ people: 300, sticks: 42, tick: 999 }));
  API.reset();
  const saved = JSON.parse(localStorage.getItem('society_save_v12'));
  check('v4.0 B9: resetGame — state.sticks undefined (no stock, v4.0 B33)',
        API.state().sticks === undefined); }
// v0.94 B14 (tasks/bug-yield-step.md): YIELD_STEP = 0.01 — +1% ёмкости за уровень.
{ const cap0 = 120; // territoryLevel 0, base 120 (v0.91)
  const c1 = cap0 * (1 + 1 * API.cfg.YLD.STEP);
  const c2 = cap0 * (1 + 2 * API.cfg.YLD.STEP);
  check('v0.94 B14: YIELD_STEP = 0.01 — cap 120 -> 121.2 -> 122.4 (+1%/lvl)', API.cfg.YLD.STEP === 0.01 && c1 === 121.2 && c2 === 122.4, 'y1=' + c1 + ' y2=' + c2); }
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);