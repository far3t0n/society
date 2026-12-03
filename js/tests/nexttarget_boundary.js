// test-nexttarget-boundary: nextTarget() — boundary (v12.54).
// T1-T6: maxed→null, sort по cost, структура объекта.
// v12.54: API.DEFAULT() возвращает state (не DEFAULT_STATE) — явные литералы (паттерн: state после setState мутится).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ nextTarget, setState: s => { state = s; }, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Базовый state (явный литерал, не DEFAULT() — DEFAULT() = state, мутится)
const base = () => ({ people: 100, territoryLevel: 0, yieldLevel: 0, science: 0, literacyLevel: 0, priests: 0, woodWorkers: 0, tick: 0, runSci: 0, prestige: 0 });

// T1: все 3 maxed → null
{ API.setState({ ...base(), literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
  check('T1: все maxed → null', API.nextTarget() === null); }

// T2: все 0 → literacy (cost 1 — мин)
{ API.setState(base());
  const t = API.nextTarget();
  check('T2: все 0 → literacy', t !== null && t.name.includes('грамотность'));
  check('T2: cost 1', t !== null && t.cost === 1); }

// T3: literacy maxed, yld/terr 0 → yield (100) < territory (500)
{ API.setState({ ...base(), literacyLevel: 400 });
  const t = API.nextTarget();
  check('T3: lit maxed → yield', t !== null && t.name.includes('урожайность'));
  check('T3: yield cost 100', t !== null && t.cost === 100); }

// T4: lit 9 (10^9), yld 0 (100), terr 0 (500) → yield (100) — sort по min
{ API.setState({ ...base(), literacyLevel: 9, yieldLevel: 0, territoryLevel: 0 });
  const t = API.nextTarget();
  check('T4: lit 9 → yield (100 < 500 < 10^9)', t !== null && t.name.includes('урожайность'));
  check('T4: yield cost 100', t !== null && t.cost === 100); }

// T5: lit 1 (cost 10), yld/terr 0 → literacy (10) < yield (100) < terr (500)
{ API.setState({ ...base(), literacyLevel: 1 });
  const t = API.nextTarget();
  check('T5: lit 1 → literacy (10)', t !== null && t.name.includes('грамотность'));
  check('T5: cost 10', t !== null && t.cost === 10); }

// T6: структура объекта {name, cost, maxed, buy}
{ API.setState(base());
  const t = API.nextTarget();
  check('T6: name string', t !== null && typeof t.name === 'string');
  check('T6: cost number', t !== null && typeof t.cost === 'number');
  check('T6: maxed === false', t !== null && t.maxed === false);
  check('T6: buy function', t !== null && typeof t.buy === 'function'); }

process.exit(failures ? 1 : 0);
