// test-setslider-boundary (v12.73): boundary-тесты setSlider/pinFood/unpinFood.
// Таска: test-setslider-boundary.md — clamp value>labor, NaN, min-ограничение другим ползуном, round.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, setSlider, pinFood, unpinFood, laborTotal, clampSliderValue, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const S = () => API.state();

// --- T1: setSlider wood: value > labor → clamp к labor - other (min-ограничение другим ползуном) ---
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 20, woodWorkers: 0 });
  API.setSlider('wood', 1000);
  check('T1: setSlider(wood,1000) labor=100 pr=20: wood=80 (labor-pr)', S().woodWorkers === 80); }

// --- T1.5: setSlider sci: value > labor → clamp к labor - other ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 0 });
  API.setSlider('sci', 1000);
  check('T1.5: setSlider(sci,1000) labor=100 ww=30: priests=70', S().priests === 70); }

// --- T2: setSlider wood: NaN → 0 (NaN-guard через clampSliderValue) ---
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 50, woodWorkers: 10 });
  API.setSlider('wood', NaN);
  check('T2: setSlider(wood,NaN): wood=0', S().woodWorkers === 0); }

// --- T2.5: setSlider sci: Infinity → 0 ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 10 });
  API.setSlider('sci', Infinity);
  check('T2.5: setSlider(sci,Infinity): priests=0', S().priests === 0); }

// --- T2.6: setSlider wood: -5 → 0 (отрицательное) ---
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 50, woodWorkers: 10 });
  API.setSlider('wood', -5);
  check('T2.6: setSlider(wood,-5): wood=0', S().woodWorkers === 0); }

// --- T3: setSlider wood: round — fractional labor (eff=1.5, p=101 → labor=151.5, people=101) ---
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 50, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 76);
  check('T3: setSlider(wood,76) labor=151.5: wood=76 (целое)', S().woodWorkers === 76); }

// --- T3.5: setSlider wood: value > labor → clamp+round(151.5)=151, clampRoles → people=101 ---
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 50, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 1000);
  check('T3.5: setSlider(wood,1000) labor=151.5: wood=101 (clampRoles ≤ people)', S().woodWorkers === 101);
  check('T3.5: sum ≤ people', S().woodWorkers + S().priests <= S().people); }

// --- T4: setSlider wood: labor=0 (people=0) → 0 ---
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 50);
  check('T4: setSlider(wood,50) people=0: wood=0', S().woodWorkers === 0); }

// --- T5: setSlider wood: invariants — integers, sum ≤ people (clampRoles) ---
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 37);
  API.setSlider('sci', 65); // wood=37, sci wants 65, labor=100 → priests=63
  check('T5: integers', Number.isInteger(S().woodWorkers) && Number.isInteger(S().priests));
  check('T5: sum ≤ people', S().woodWorkers + S().priests <= S().people);
  check('T5: wood=37 kept, priests=63 (100-37)', S().woodWorkers === 37 && S().priests === 63); }

// --- T5.5: setSlider: overflow через clampRoles (ww+pr > people после mutation) ---
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 8, woodWorkers: 8 }); // sum=16 > 10 (dirty state)
  API.setSlider('wood', 5);
  check('T5.5: clampRoles после setSlider: sum ≤ people', S().woodWorkers + S().priests <= S().people);
  check('T5.5: integers', Number.isInteger(S().woodWorkers) && Number.isInteger(S().priests)); }

// --- T6: pinFood: wood=priests=0, people не трогает ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 30 });
  API.pinFood();
  check('T6: pinFood: wood=0', S().woodWorkers === 0);
  check('T6: pinFood: priests=0', S().priests === 0);
  check('T6: pinFood: people=100 (не трогает)', S().people === 100); }

// --- T7: unpinFood: splitRestLabor — wood=floor(labor/2), priests=остаток ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7: unpinFood: wood=50 (floor(100/2))', S().woodWorkers === 50);
  check('T7: unpinFood: priests=50 (rest)', S().priests === 50); }

// --- T7.5: unpinFood: odd labor — priests получает остаток +1 ---
{ API.setState({ ...API.DEFAULT(), people: 101, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.5: unpinFood odd labor=101: wood=50, priests=51', S().woodWorkers === 50 && S().priests === 51); }

// --- T7.6: unpinFood: people=0 → 0/0 ---
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10, priests: 10 });
  API.unpinFood();
  check('T7.6: unpinFood people=0: wood=0, priests=0', S().woodWorkers === 0 && S().priests === 0); }

// --- T7.7: unpinFood: invariant sum ≤ people ---
{ API.setState({ ...API.DEFAULT(), people: 99, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.7: unpinFood sum=labor ≤ people', S().woodWorkers + S().priests === 99); }

console.log('---');
// --- T7.8: unpinFood: дробный labor (eff>1) — priests ЦЕЛОЕ (v12.116: ceil остатка) ---
// p=120 lit1: labor=121.2, wood=floor(60.6)=59, priests=ceil(61.2)=61 (было: 61.2 дробное)
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.8: unpinFood labor=121.2: wood=59 (floor(60.6), IEEE754)', S().woodWorkers === 59);
  check('T7.8: unpinFood labor=121.2: priests=61 (ceil остаток, целое)', S().priests === 61 && Number.isInteger(S().priests));
  check('T7.8: sum ≤ labor', S().woodWorkers + S().priests <= 121.2); }

// --- T7.9: setSlider + DOM: дробный labor → state и slider DOM целые и равны (v12.116) ---
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 60, priests: 61 });
  API.setSlider('wood', 50);
  check('T7.9: setSlider(wood,50) labor=121.2: wood=50 (целое)', S().woodWorkers === 50);
  check('T7.9: priests целое (не 72.4)', Number.isInteger(S().priests) && S().priests === 61);
  const ss = API.document.getElementById('sl-sci');
  check('T7.9: DOM sl-sci.value === state.priests (state 1:1 с DOM, step=1)', ss.value == S().priests); }

console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);

// --- T7.8: unpinFood: дробный labor (eff>1) — priests ЦЕЛОЕ (v12.116: ceil остатка) ---
// p=120 lit1: labor=121.2, wood=floor(60.6)=59, priests=ceil(61.2)=61 (было: 61.2 дробное)
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.8: unpinFood labor=121.2: wood=59 (floor(60.6), IEEE754)', S().woodWorkers === 59);
  check('T7.8: unpinFood labor=121.2: priests=61 (ceil остаток, целое)', S().priests === 61 && Number.isInteger(S().priests));
  check('T7.8: sum ≤ labor', S().woodWorkers + S().priests <= 121.2); }

// --- T7.9: setSlider + DOM: дробный labor → state и slider DOM целые и равны (v12.116) ---
// p=120 lit1: unpin → ww=60/pr=61; setSlider(wood,50) → pr=round(min(50,121.2-61))=50... 
// (мин-ограничение другим: wood=50, priests остаётся 61 — setSlider меняет только свой)
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 60, priests: 61 });
  API.setSlider('wood', 50);
  check('T7.9: setSlider(wood,50) labor=121.2: wood=50 (целое)', S().woodWorkers === 50);
  check('T7.9: priests целое (не 72.4)', Number.isInteger(S().priests) && S().priests === 61);
  const ss = API.document.getElementById('sl-sci');
  check('T7.9: DOM sl-sci.value === state.priests (state 1:1 с DOM, step=1)', ss.value == S().priests); }
