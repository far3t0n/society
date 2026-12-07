// v12.248 (test-freshlasttick-keys-boundary): freshLastTick() — структура ключей/порядок.
// Gap: freshlasttick_boundary.js F1-F6 — значения/idempotent/resetLastTick, но НЕ проверяет
// точный набор ключей и их порядок (контракт v12.148: tick ДО net/produced/consumption).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, freshLastTick, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// K1: ровно 6 ключей (контракт v12.148)
{ API.setState({ ...API.DEFAULT(), people: 100, tick: 5 });
  const lt = API.freshLastTick();
  const keys = Object.keys(lt);
  check('K1: ровно 6 ключей', keys.length === 6, 'got ' + keys.length);
  check('K1: ключи = science/people/tick/net/produced/consumption',
      keys.sort().join(',') === 'consumption,net,people,produced,science,tick',
      keys.sort().join(',')); }

// K2: порядок ключей (tick ДО net/produced/consumption — Δ-контракт v12.148)
{ API.setState({ ...API.DEFAULT(), people: 50, tick: 10 });
  const lt = API.freshLastTick();
  const keys = Object.keys(lt);
  const tickIdx = keys.indexOf('tick');
  const netIdx = keys.indexOf('net');
  const prodIdx = keys.indexOf('produced');
  const consIdx = keys.indexOf('consumption');
  check('K2: tick < net (порядок v12.148)', tickIdx < netIdx, 'tick=' + tickIdx + ' net=' + netIdx);
  check('K2: tick < produced', tickIdx < prodIdx, 'tick=' + tickIdx + ' prod=' + prodIdx);
  check('K2: tick < consumption', tickIdx < consIdx, 'tick=' + tickIdx + ' cons=' + consIdx); }

// K3: нет лишних ключей (whitelist)
{ API.setState({ ...API.DEFAULT(), people: 75, tick: 3, science: 99, runSci: 50, prestige: 2 });
  const lt = API.freshLastTick();
  const keys = Object.keys(lt);
  check('K3: нет science/runSci/prestige из state',
      !keys.includes('runSci') && !keys.includes('prestige'),
      'keys=' + keys.join(','));
  check('K3: science есть (но = 0, не state.science=99)',
      keys.includes('science') && lt.science === 0); }

// K4: все ключи из контракта v12.148 (явный список)
{ API.setState({ ...API.DEFAULT(), people: 60, tick: 8 });
  const lt = API.freshLastTick();
  const expected = ['science', 'people', 'tick', 'net', 'produced', 'consumption'];
  const actual = Object.keys(lt);
  check('K4: ключи 1:1 с expected (порядок)',
      JSON.stringify(actual) === JSON.stringify(expected),
      'actual=' + actual.join(',') + ' expected=' + expected.join(',')); }

// K5: fresh state → все поля корректны (boundary: people=0, tick=0)
{ API.setState({ ...API.DEFAULT(), people: 0, tick: 0 });
  const lt = API.freshLastTick();
  check('K5: people=0, tick=0 (fresh state)', lt.people === 0 && lt.tick === 0);
  check('K5: literals 0 (science/net/prod/cons)',
      lt.science === 0 && lt.net === 0 && lt.produced === 0 && lt.consumption === 0); }

// K6: дробные значения (v12.92 fractional people) — ключи стабильны
{ API.setState({ ...API.DEFAULT(), people: 100.75, tick: 12 });
  const lt = API.freshLastTick();
  const keys = Object.keys(lt);
  check('K6: ключи стабильны при дробном people',
      keys.length === 6 && keys.includes('people') && keys.includes('tick'));
  check('K6: people дробный (нет floor/round)', lt.people === 100.75); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
