// test-nexttarget-boundary: nextTarget() — boundary (v12.54).
// T1-T6: maxed→null, sort по cost, структура объекта. N1-N5: почти-maxed (MAX-1).
// v12.54: API.DEFAULT() возвращает state (не DEFAULT_STATE) — явные литералы (паттерн: state после setState мутится).
// v12.85: N1-N5 — boundary почти-maxed (MAX-1): Infinity-sort, комбо maxed, NaN science.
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


// N1: lit = MAX-1 (399) → cost Infinity, не выигрывает sort → yield (100)
// (Infinity < x = false — sort стабильно держит yield впереди)
{ API.setState({ ...base(), literacyLevel: 399 });
  const t = API.nextTarget();
  check('N1: lit=399 → yield (Infinity не выигрывает)', t !== null && t.name.includes('урожайность'));
  check('N1: cost 100', t !== null && t.cost === 100); }

// N2: yld = MAX-1 (39) → cost ~1.22e5, terr 9 (19221) → territory (мин)
{ API.setState({ ...base(), literacyLevel: 400, yieldLevel: 39, territoryLevel: 9 });
  const t = API.nextTarget();
  check('N2: yld=39,terr=9 → territory (19221 < 122481)', t !== null && t.name.includes('территория'));
  check('N2: cost 19221.6796875', t !== null && t.cost === 500 * Math.pow(1.5, 9)); }

// N3: terr = MAX-1 (9), yld 0 → yield (100) < territory (19221)
{ API.setState({ ...base(), literacyLevel: 400, territoryLevel: 9 });
  const t = API.nextTarget();
  check('N3: terr=9 → yield (100)', t !== null && t.name.includes('урожайность')); }

// N4: два почти maxed (lit 399, yld 39) → territory (500)
{ API.setState({ ...base(), literacyLevel: 399, yieldLevel: 39 });
  const t = API.nextTarget();
  check('N4: lit=399,yld=39 → territory (500)', t !== null && t.name.includes('территория'));
  check('N4: cost 500', t !== null && t.cost === 500); }

// N5: science NaN в state — cost не зависит от science (nextTarget чисто по уровням)
{ API.setState({ ...base(), science: NaN });
  const t = API.nextTarget();
  check('N5: science NaN → nextTarget не падает', t !== null && t.cost === 1); }

process.exit(failures ? 1 : 0);
