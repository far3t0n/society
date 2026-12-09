// Regression test: bug-slider-sum-exceed-labor (v12.277, P1)
// Task: slider sum > labor-days при cap < labor (people=644, eff 1.05, terr 9, yld 13)
// Fix: sliderSpecs food.max = labor (B27: cap ограничивает ДОБЫЧУ, не РАСПРЕДЕЛЕНИЕ)
// B27 (дословно): «Слайдеры. Все три в сумме - это все человеко-дни что есть. И никак иначе.»

const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js', 'territory.js'], '{ state: () => state, setState: s => { state = s; }, laborTotal, foodVal, sliderSpecs, foodCapSlots, setSlider, renderSliders, DEFAULT: () => DEFAULT_STATE }');

const S = () => API.state();
let pass = 0, fail = 0;
function check(name, cond, detail='') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}
function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); }

console.log('=== Bug repro: food.max = labor при cap < labor (B27) ===');

// T1: Exact repro from task — people=644, lit=5 (eff 1.05), terr=9 (cap 644.1), yld=13
// labor=676.2, cap=644.1 → food.max должен быть 676 (round labor), не 644 (cap)
{
    fresh({ people: 644, literacyLevel: 5, territoryLevel: 9, yieldLevel: 13 });
    const labor = API.laborTotal();
    const cap = API.foodCapSlots();
    const specs = API.sliderSpecs();
    check('T1: task repro — labor > cap', labor > cap, `labor=${labor} cap=${cap}`);
    check('T1: food.max = labor = 676 (v12.514: B27)', specs.food.max === 676, `foodMax=${specs.food.max}`);
}

// T2: cap < labor, no-pin — sum food+wood+sci <= labor (invariant B27)
{
    fresh({ people: 644, literacyLevel: 5, territoryLevel: 9, yieldLevel: 13, woodWorkers: 426, priests: 218 });
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T2: no-pin sum <= labor', sum <= API.laborTotal() + 1e-9, `sum=${sum} labor=${API.laborTotal()}`);
}

// T3: after setSlider('wood', labor) — clampRoles режет ww+pr до people (644), sum <= labor
{
    fresh({ people: 644, literacyLevel: 5, territoryLevel: 9, yieldLevel: 13 });
    API.setSlider('wood', 676);
    const sum = API.foodVal() + S().woodWorkers + S().priests;
    check('T3: setSlider wood=676 → sum <= labor', sum <= API.laborTotal() + 1e-9, `sum=${sum}`);
    check('T3: clampRoles режет ww до people=644 (ww+pr<=people)', S().woodWorkers + S().priests <= 644, `ww=${S().woodWorkers} pr=${S().priests}`);
}

// T4: cap >= labor (normal) — food.max = round(labor) (cap не режет вниз)
{
    fresh({ people: 100, literacyLevel: 0, territoryLevel: 5, yieldLevel: 10 });
    const labor = API.laborTotal();
    const cap = API.foodCapSlots();
    const specs = API.sliderSpecs();
    check('T4: cap >= labor scenario', cap >= labor, `cap=${cap} labor=${labor}`);
    check('T4: food.max = round(labor) = 100', specs.food.max === Math.round(labor), `foodMax=${specs.food.max}`);
}

// T5: дробный labor — food.max = round(labor)
{
    fresh({ people: 101, literacyLevel: 1 }); // labor = 101 × 1.01 = 102.01
    const specs = API.sliderSpecs();
    check('T5: дробный labor 102.01 → food.max = 102', specs.food.max === 102, `foodMax=${specs.food.max}`);
}

// T6: renderSliders — DOM max = specs.food.max (сквозной контракт)
{
    fresh({ people: 644, literacyLevel: 5, territoryLevel: 9, yieldLevel: 13 });
    API.renderSliders();
    const el = API.document.getElementById('sl-food');
    check('T6: renderSliders — sl-food.max = 676 (labor, v12.514: B27)', Number(el.max) === 676, `max=${el.max}`);
}

console.log('\n---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
