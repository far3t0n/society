// test-foodlabor-compute-boundary (task 075): boundary-тесты foodLabor() и computeFoodDeficit()
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ foodLabor, computeFoodDeficit, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const S = () => API.state();

// --- foodLabor() tests ---

// FL1: people=100, eff=1.0, ww=20, pr=30 → foodLabor=50
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 30 });
  check('FL1: people=100 ww=20 pr=30 → foodLabor=50', API.foodLabor() === 50); }

// FL2: people=0 → foodLabor=0
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0 });
  check('FL2: people=0 → foodLabor=0', API.foodLabor() === 0); }

// FL3: ww+pr > labor → foodLabor=0 (Math.max(0, negative))
{ API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 20, priests: 30 });
  check('FL3: ww+pr > labor → foodLabor=0', API.foodLabor() === 0); }

// FL4: eff=1.5, people=100 → labor=150, ww=50, pr=50 → foodLabor=50
{ API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 50, woodWorkers: 50, priests: 50 });
  // literacyLevel=50 → eff=1.5 (getLaborEff)
  check('FL4: eff=1.5 labor=150 ww=50 pr=50 → foodLabor=50', API.foodLabor() === 50); }

// FL5: ww=0, pr=0 → foodLabor=labor
{ API.setState({ ...API.DEFAULT(), people: 80, woodWorkers: 0, priests: 0 });
  check('FL5: ww=0 pr=0 → foodLabor=labor=80', API.foodLabor() === 80); }

// --- computeFoodDeficit() tests ---

// CD1: consumption=100, produced=80 → deficit=20
{ const food = { consumption: 100, produced: 80 };
  check('CD1: cons=100 prod=80 → deficit=20', API.computeFoodDeficit(food) === 20); }

// CD2: consumption=50, produced=100 → deficit=0 (Math.max(0, negative))
{ const food = { consumption: 50, produced: 100 };
  check('CD2: cons=50 prod=100 → deficit=0', API.computeFoodDeficit(food) === 0); }

// CD3: consumption=100, produced=100 → deficit=0 (equal)
{ const food = { consumption: 100, produced: 100 };
  check('CD3: cons=100 prod=100 → deficit=0', API.computeFoodDeficit(food) === 0); }

// CD4: consumption=0, produced=50 → deficit=0
{ const food = { consumption: 0, produced: 50 };
  check('CD4: cons=0 prod=50 → deficit=0', API.computeFoodDeficit(food) === 0); }

// CD5: consumption=100, produced=0 → deficit=100
{ const food = { consumption: 100, produced: 0 };
  check('CD5: cons=100 prod=0 → deficit=100', API.computeFoodDeficit(food) === 100); }

// CD6: produced=79.9 → floor(79.9)=79, cons=100 → deficit=21
{ const food = { consumption: 100, produced: 79.9 };
  check('CD6: cons=100 prod=79.9 → deficit=21 (floor)', API.computeFoodDeficit(food) === 21); }

// CD7: consumption=NaN → deficit=NaN (NaN propagation)
{ const food = { consumption: NaN, produced: 50 };
  check('CD7: cons=NaN → deficit=NaN', isNaN(API.computeFoodDeficit(food))); }

// CD8: produced=Infinity → floor(Infinity)=Infinity, cons=100 → deficit=0
{ const food = { consumption: 100, produced: Infinity };
  check('CD8: prod=Infinity → deficit=0', API.computeFoodDeficit(food) === 0); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);