// Regression test: bug-slider-sum-exceed-labor (v12.274)
// Task claimed: people=120, food=120, wood=120 → sum=240 > labor=120
// Empirical: sum invariant holds (11/11 scenarios) — clampRoles + clampRoleValue enforce sum<=labor
// This test fixes the contract to prevent regression.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setSlider, foodVal, laborTotal, clampRoles, renderSliders }');

const S = () => API.state();
let pass = 0, fail = 0;
function check(name, cond, detail='') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}

function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); }

console.log('=== Slider sum invariant: people=120 scenarios ===');

// T1: Task exact repro — people=120, setSlider food=120, wood=120
{
    fresh({ people: 120 });
    API.setSlider('food', 120);
    API.setSlider('wood', 120);
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    const labor = API.laborTotal();
    check('T1: task-repro people=120 food=120 wood=120 → sum<=labor', sum <= labor + 1e-9, 
          `sum=${sum} labor=${labor} ww=${S().woodWorkers} pr=${S().priests} food=${API.foodVal()}`);
}

// T2: Direct state mutation then clampRoles
{
    fresh({ people: 120 });
    S().woodWorkers = 120;
    S().priests = 0;
    API.clampRoles();
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T2: direct ww=120 + clampRoles → sum<=labor', sum <= API.laborTotal() + 1e-9);
}

// T3: food=120 then wood via slider max
{
    fresh({ people: 120 });
    API.setSlider('food', 120);
    API.setSlider('wood', 120);  // wood max = labor (drag sim)
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T3: food=120 wood=max → sum<=labor', sum <= API.laborTotal() + 1e-9);
}

// T4: sci first, then wood, then food
{
    fresh({ people: 120 });
    API.setSlider('sci', 120);
    API.setSlider('wood', 120);
    API.setSlider('food', 120);
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T4: sci=120 wood=120 food=120 → sum<=labor', sum <= API.laborTotal() + 1e-9);
}

// T5: wood then food (reverse order)
{
    fresh({ people: 120 });
    API.setSlider('wood', 120);
    API.setSlider('food', 120);
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T5: wood=120 then food=120 → sum<=labor', sum <= API.laborTotal() + 1e-9);
}

// T6: eff>1 (literacy) — people=120, lit=10 → labor=132; food=132, wood=132
{
    fresh({ people: 120, literacyLevel: 10 });
    const labor = API.laborTotal();  // 120 * 1.1 = 132
    API.setSlider('food', labor);
    API.setSlider('wood', labor);
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T6: eff>1 labor=132 food+wood=max → sum<=labor', sum <= labor + 1e-9,
          `labor=${labor} sum=${sum}`);
}

// T7: Multiple random sliders (fuzz-lite)
{
    fresh({ people: 120 });
    for (let i = 0; i < 10; i++) {
        const vals = [Math.floor(Math.random() * 150), Math.floor(Math.random() * 150), Math.floor(Math.random() * 150)];
        API.setSlider('food', vals[0]);
        API.setSlider('wood', vals[1]);
        API.setSlider('sci', vals[2]);
        const sum = API.foodVal() + S().woodWorkers + S().priests;
        if (sum > API.laborTotal() + 1e-9) {
            check('T7: random sliders sum<=labor', false, `iter=${i} vals=${vals} sum=${sum}`);
            break;
        }
    }
    check('T7: random sliders sum<=labor (10 iters)', true);
}

// T8: renderSliders doesn't break invariant
{
    fresh({ people: 120 });
    API.renderSliders();
    API.setSlider('food', 120);
    API.setSlider('wood', 120);
    API.renderSliders();
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T8: renderSliders between mutations → sum<=labor', sum <= API.laborTotal() + 1e-9);
}

console.log('\n---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);