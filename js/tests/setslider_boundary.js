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
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 20, woodWorkers: 0 });
  API.setSlider('wood', 1000);
  check('T1: setSlider(wood,1000) labor=100 pr=20: wood=25 (clamp people/4)', S().woodWorkers === 25); }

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
// v12.507 (task 043): wood ≤ people/4 → при p=101, wood_max=floor(101/4)=25
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 50, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 25);
  check('T3: setSlider(wood,25) labor=151.5: wood=25 (clamp people/4)', S().woodWorkers === 25); }

// --- T3.5: setSlider wood: value > labor → clamp+round(151.5)=151, clampRoles → people=101 ---
// v12.507 (task 043): wood ≤ people/4 → при p=101, wood_max=floor(101/4)=25
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 50, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 1000);
  check('T3.5: setSlider(wood,1000) labor=151.5: wood=25 (clamp people/4)', S().woodWorkers === 25);
  check('T3.5: sum ≤ people', S().woodWorkers + S().priests <= S().people); }

// --- T4: setSlider wood: labor=0 (people=0) → 0 ---
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 50);
  check('T4: setSlider(wood,50) people=0: wood=0', S().woodWorkers === 0); }

// --- T5: setSlider wood: invariants — integers, sum ≤ people (clampRoles) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0, woodWorkers: 0 });
  API.setSlider('wood', 25);
  API.setSlider('sci', 65); // wood=25, sci wants 65, labor=100 → priests=65
  check('T5: integers', Number.isInteger(S().woodWorkers) && Number.isInteger(S().priests));
  check('T5: sum ≤ people', S().woodWorkers + S().priests <= S().people);
  check('T5: wood=25 kept, priests=65 (100-25-10)', S().woodWorkers === 25 && S().priests === 65); }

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

// --- T7 (v12.203, bug-ui-pin-button-broken): unpinFood: food остаётся на текущем
// значении (slider=100 → food=100, wood=0, priests=0; остаток labor−food=0 → 0/0).
// БЫЛ баг: splitRestLabor(laborTotal()) без food → 50/50 при food=100, сумма 200.
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.pinFood(); // slider food = 100 (весь labor)
  API.unpinFood();
  check('T7: unpinFood pinned: wood=0, priests=0 (food=100 остаётся)', S().woodWorkers === 0 && S().priests === 0); }

// --- T7.5 (v12.203): unpinFood: food=60 (ww=40,pr=0) → остаток 40 → wood=20, priests=20
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 0 });
  API.unpinFood();
  check('T7.5: unpinFood food=60: wood=20, priests=20 (остаток 40 поровну)', S().woodWorkers === 20 && S().priests === 20); }

// --- T7.6: unpinFood: people=0 → 0/0 (clampRoles)
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10, priests: 10 });
  API.unpinFood();
  check('T7.6: unpinFood people=0: wood=0, priests=0', S().woodWorkers === 0 && S().priests === 0); }

// --- T7.7: unpinFood: invariant sum ≤ people (food=100, ww=0, pr=0, people=99 → clamp)
{ API.setState({ ...API.DEFAULT(), people: 99, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.7: unpinFood sum ≤ people', S().woodWorkers + S().priests <= S().people); }

console.log('---');
// --- T7.8 (v12.203): unpinFood: дробный labor (eff>1), food-остаток делится ЦЕЛО
// p=120 lit1: labor=121.2, ww=0 pr=0 → food=121 (round(121.2)), остаток 0.2 → wood=0, priests=1 (ceil)
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 0, priests: 0 });
  API.unpinFood();
  check('T7.8: unpinFood labor=121.2 pinned: wood=0, priests=1 (ceil 0.2)', S().woodWorkers === 0 && S().priests === 1);
  check('T7.8: sum ≤ labor', S().woodWorkers + S().priests <= 121.2);
  check('T7.8: целые', Number.isInteger(S().woodWorkers) && Number.isInteger(S().priests)); }

// --- T7.9: setSlider + DOM: дробный labor → state и slider DOM целые и равны (v12.116) ---
// v12.507 (task 043): wood ≤ people/4 → при p=120, wood_max=30
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 25, priests: 61 });
  API.setSlider('wood', 30);
  check('T7.9: setSlider(wood,30) labor=121.2: wood=30 (clamp people/4)', S().woodWorkers === 30);
  check('T7.9: priests целое (не 72.4)', Number.isInteger(S().priests) && S().priests === 61);
  const ss = API.document.getElementById('sl-sci');
  check('T7.9: DOM sl-sci.value === state.priests (state 1:1 с DOM, step=1)', ss.value == S().priests); }

console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);
