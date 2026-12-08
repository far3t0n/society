// test-isPinned-boundary: isPinned() (js/sliders.js:50) прямые unit-тесты B1-B14
// Gap: 0 isolated unit-тестов (только 4 inline-checks в setslider_split_boundary.js I1-I4)
// B1-B14: ww=0/pr=0 (true), ww>0/pr=0 (false), ww=0/pr>0 (false), ww>0/pr>0 (false),
//          idempotent ×2, purity (state не мутируется), чистая функция,
//          integration с setSlider (dispatch), integration с bindSliderListeners (pin-клик)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, isPinned, setSlider, laborTotal, bindSliderListeners, sliderEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const S = () => API.state();
const base = () => API.DEFAULT();

// B1: ww=0, pr=0 → true
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  check('B1: isPinned ww=0 pr=0 → true', API.isPinned() === true); }

// B2: ww>0, pr=0 → false
{ API.setState({ ...base(), people: 100, woodWorkers: 10, priests: 0 });
  check('B2: isPinned ww=10 pr=0 → false', API.isPinned() === false); }

// B3: ww=0, pr>0 → false
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 5 });
  check('B3: isPinned ww=0 pr=5 → false', API.isPinned() === false); }

// B4: ww>0, pr>0 → false
{ API.setState({ ...base(), people: 100, woodWorkers: 10, priests: 5 });
  check('B4: isPinned ww=10 pr=5 → false', API.isPinned() === false); }

// B5: ww=1 (минимальное >0), pr=0 → false
{ API.setState({ ...base(), people: 100, woodWorkers: 1, priests: 0 });
  check('B5: isPinned ww=1 pr=0 → false', API.isPinned() === false); }

// B6: ww=0, pr=1 (минимальное >0) → false
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 1 });
  check('B6: isPinned ww=0 pr=1 → false', API.isPinned() === false); }

// B7: idempotent ×2 (первый вызов = второй вызов)
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  const r1 = API.isPinned();
  const r2 = API.isPinned();
  check('B7: idempotent ×2 → результат стабилен', r1 === r2); }

// B8: purity (state не мутируется после вызова)
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 30 });
  const before = JSON.stringify(S());
  API.isPinned();
  const after = JSON.stringify(S());
  check('B8: purity — state не мутируется', before === after); }

// B9: дробные значения (ww=0.5, pr=0) → false (strict === 0)
{ API.setState({ ...base(), people: 100, woodWorkers: 0.5, priests: 0 });
  check('B9: isPinned ww=0.5 pr=0 → false (strict === 0)', API.isPinned() === false); }

// B10: дробные значения (ww=0, pr=0.5) → false
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0.5 });
  check('B10: isPinned ww=0 pr=0.5 → false (strict === 0)', API.isPinned() === false); }

// B11: integration с setSlider (pinned dispatch: food slider → unpin)
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('food', 50); // labor=100, pinned=true, value<100 → unpin
  check('B11: setSlider(food,50) pinned → unpin (ww>0 или pr>0)', 
        API.state().woodWorkers > 0 || API.state().priests > 0); }

// B12: integration с setSlider (not-pinned: wood slider → role clamp)
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 30 });
  API.setSlider('wood', 25); // labor=100, not pinned → clampRoleValue(25,100,30)=25
  check('B12: setSlider(wood,25) not-pinned → ww=25 pr=30',
        S().woodWorkers === 25 && S().priests === 30); }

// B13: integration с laborTotal (pinned = ww=0 && pr=0, labor не зависит от pin)
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  check('B13: laborTotal(ww=0 pr=0) = people × eff', 
        API.laborTotal() === 100 * (1 + 0 * 0.01)); }

// B14: integration с bindSliderListeners (pin-клик: ww=0/pr=0 → unpinFood)
// Note: bindSliderListeners требует sliderEls (DOM), проверяем контракт через setSlider
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('food', 80); // pinned, value<labor → unpin с новым food
  check('B14: setSlider(food,80) pinned → unpin → ww+pr = labor-food',
        Math.abs(S().woodWorkers + S().priests - 20) < 1); }

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures > 0 ? 1 : 0);
