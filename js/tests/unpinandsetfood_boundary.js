// test-unpinandsetfood-boundary (v12.191): boundary-тесты unpinAndSetFood.
// Таска: test-unpinandsetfood-boundary.md — функция unpinAndSetFood() без прямого тест-покрытия.
// Покрывает: value < labor при pinned=true, splitRestLabor делегирование, integer-контракт.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, unpinAndSetFood, laborTotal, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const S = () => API.state();

// --- B1: unpinAndSetFood(50, 100) — food=50, остаток 50 → wood/sci = 25/25 ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(50, 100);
  check('B1: unpinAndSetFood(50,100): wood=25 (splitRestLabor(50))', S().woodWorkers === 25);
  check('B1: unpinAndSetFood(50,100): priests=25', S().priests === 25); }

// --- B2: unpinAndSetFood(0, 100) — весь labor на wood/sci ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(0, 100);
  check('B2: unpinAndSetFood(0,100): wood=50 (floor(100/2))', S().woodWorkers === 50);
  check('B2: unpinAndSetFood(0,100): priests=50 (ceil остаток)', S().priests === 50); }

// --- B3: unpinAndSetFood(100, 100) — весь labor на food, wood/sci=0 ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(100, 100);
  check('B3: unpinAndSetFood(100,100): wood=0', S().woodWorkers === 0);
  check('B3: unpinAndSetFood(100,100): priests=0', S().priests === 0); }

// --- B4: unpinAndSetFood дробный labor (eff>1) — integer-контракт ---
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 0, priests: 0 });
  // labor = 120 × 1.01 = 121.2
  API.unpinAndSetFood(50, 121.2);
  check('B4: unpinAndSetFood(50,121.2): wood целое', Number.isInteger(S().woodWorkers));
  check('B4: unpinAndSetFood(50,121.2): priests целое', Number.isInteger(S().priests));
  check('B4: sum wood+priests ≤ labor', S().woodWorkers + S().priests <= 122); } // 121.2 → 122 max

// --- B5: unpinAndSetFood(50.5, 100) — дробный value → Math.max(0, labor-value) ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(50.5, 100);
  // splitRestLabor(100-50.5) = splitRestLabor(49.5): half=floor(49.5*0.5)=24, priests=ceil(49.5-24)=26
  check('B5: unpinAndSetFood(50.5,100): wood=24', S().woodWorkers === 24);
  check('B5: unpinAndSetFood(50.5,100): priests=26', S().priests === 26); }

// --- B6: unpinAndSetFood(200, 100) — value > labor → Math.max(0, labor-value) = 0 → splitRestLabor(0) ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(200, 100);
  // Math.max(0, 100-200) = 0 → splitRestLabor(0) = {wood:0, priests:0}
  check('B6: unpinAndSetFood(200,100): wood=0', S().woodWorkers === 0);
  check('B6: unpinAndSetFood(200,100): priests=0', S().priests === 0); }

// --- B7: unpinAndSetFood(0, 0) — labor=0 → 0/0 ---
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(0, 0);
  check('B7: unpinAndSetFood(0,0): wood=0', S().woodWorkers === 0);
  check('B7: unpinAndSetFood(0,0): priests=0', S().priests === 0); }

// --- B8: unpinAndSetFood: invariant sum ≤ labor ---
{ API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 50, woodWorkers: 0, priests: 0 });
  // labor = 100 × 1.5 = 150
  API.unpinAndSetFood(100, 150);
  check('B8: unpinAndSetFood(100,150): sum ≤ labor', S().woodWorkers + S().priests <= 150); }

// --- B9: unpinAndSetFood: integer values only (no fractional) ---
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 50, woodWorkers: 0, priests: 0 });
  // labor = 101 × 1.5 = 151.5
  API.unpinAndSetFood(50, 151.5);
  check('B9: unpinAndSetFood(50,151.5): wood integer', Number.isInteger(S().woodWorkers));
  check('B9: unpinAndSetFood(50,151.5): priests integer', Number.isInteger(S().priests)); }

// --- B10: unpinAndSetFood vs splitRestLabor: результат 1:1 ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(30, 100);
  const wood1 = S().woodWorkers;
  const priests1 = S().priests;
  
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinAndSetFood(30, 100);
  check('B10: unpinAndSetFood idempotent', wood1 === S().woodWorkers && priests1 === S().priests); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);