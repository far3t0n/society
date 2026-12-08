// test-ensuresliderroot-boundary (task 075): boundary-тесты ensureSliderRoot()
// Функция: guard (throw если нет #sliders) + init-branch (initSliders если нет foodInput)
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// E1: #sliders отсутствует → throw
{ const API = makeAPI(null, '{ ensureSliderRoot }');
  API.noAuto(true); // prevent auto-creation of 'sliders'
  let threw = false;
  try { API.ensureSliderRoot(); } catch (e) { threw = true; }
  check('E1: no #sliders (noAuto) → throw', threw); }

// E2: #sliders есть, foodInput есть → return root (no init)
{ const API = makeAPI(null, '{ ensureSliderRoot }');
  const root = API.ensureSliderRoot();
  check('E2: #sliders + #sl-food → return root', root !== null && root !== undefined);
  check('E2: root.sliders существует', root.sliders !== undefined);
  check('E2: root.foodInput существует', root.foodInput !== undefined); }

// E3: init-branch — ensureSliderRoot не throws при повторном вызове
// (initSliders path is hard to isolate due to cache, but we verify no crash)
{ const API = makeAPI(null, '{ ensureSliderRoot }');
  API.ensureSliderRoot(); // first call fills cache
  let threw = false;
  try { API.ensureSliderRoot(); } catch (e) { threw = true; }
  check('E3: repeated call → no throw (cache hit)', !threw); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);