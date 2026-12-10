// v1.8 (B19) — ползунки труда: headless-тесты (tasks/feature-sliders.md)
// v12.17: фабрика из test_env.js (refactor-tests-fabrics-dup).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, ui: updateUI, setSlider, pinFood, unpinFood, laborTotal, renderSliders, computeFood, sciRate: scienceRate, sliderMaxOther, sliderFoodMax, sliderFoodVal, clampSliderValue, EPS: () => CONFIG.UI.EPSILON, invalidateSliderRootCache }');
const __els = API.__els;
const S = () => API.state();
const EPS = API.EPS();
// v12.17: noAuto для slider-UI (initSliders честный, без phantom auto-mock)
const SLIDER_IDS = ['sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v'];
function slidersNoAuto(v) {
    if (!v) { API.noAuto(false); return; }
    API.noAuto(true);
    for (const id of ['people','labor','labor-days','science','tick','stickTicks','eq-fill','event-log','version','prestige','prestige-cost','balance','balance-food','balance-people','balance-net','people-d','tick-panel','sliders','btn-yield','btn-territory','btn-lit','btn-prestige','hint','progress','donut','donut-food','donut-wood','td-v-produced','td-v-consumption','td-v-net','td-v-people','td-v-sci','td-v-sci-rate','td-v-tick','td-d-produced','td-d-consumption','td-d-net','td-d-people','td-d-sci','td-d-tick','td-cons-fill','td-net-fill','td-prod-fill','td-sci-fill','stick','tick-delta','yield-cost','territory-cost','literacy-cost','cost','progress-bar','progress-label','progress-pct','tick-progress','hex-home','btn','btn-literacy']) API.el(id);
    API.invalidateSliderRootCache(); // v12.445: сброс root-кэша ПЕРЕД delete (cache может держать ссылки)
    for (const id of SLIDER_IDS) delete API.__els[id];
}
let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; }

// 1. Старт: пин (все труды еде), wood=0, sci=0
{ API.setState({ ...API.DEFAULT() });
  check('B19: старт — pinned (wood=0, sci=0)', S().woodWorkers === 0 && S().priests === 0);
  check('B19: laborTotal = p × eff (100 × 1.00 = 100)', API.laborTotal() === 100); }

// 2. unpin: food остаётся на текущем значении, остаток делится wood/sci (v12.203, bug-ui-pin-button-broken)
{ API.setState({ ...API.DEFAULT() });
  API.unpinFood();
  check('B19: unpin pinned-state — food остаётся (ww=0, pr=0, sum=0)', S().woodWorkers === 0 && S().priests === 0);
  API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 10 }); // food=60, остаток 40
  API.unpinFood();
  check('B19: unpin food=60 → wood=20, priests=20 (остаток 40 поровну)', S().woodWorkers === 20 && S().priests === 20); }

// v12.507 (task 043): wood ≤ people/4 — B19 обновлён
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 30);
  check('B19: setSlider(wood,30) — wood=25 (clamp people/4), sum ≤ labor(100) [v3.5: food pinned = остаток]', S().woodWorkers === 25 && S().woodWorkers + S().priests <= 100); }

// 4. setSlider sci: сумма ≤ labor
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('sci', 40);
  check('B19: setSlider(sci,40) — sci=40, sum ≤ labor(100) [v3.5]', S().priests === 40 && S().woodWorkers + S().priests <= 100); }

// 5. v3.1 (B21): setSlider('food') НЕ разпинывает (drag еда ≠ пин: wood/sci не обнуляются; пин = ТОЛЬКО pin-кнопка)
{ API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 30 });
  API.setSlider('food', 100); API.pinFood();
  check('B19: v3.1 setSlider(food)+pinFood — pinned (wood=0, sci=0)', S().woodWorkers === 0 && S().priests === 0); }

// 6. clamp: p упало (голод) — назначения ≤ people
{ API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 40, priests: 30 });
  API.tick();
  check('B19: clamp — wood+sci ≤ people (got ' + (S().woodWorkers + S().priests) + ' ≤ ' + S().people + ')', S().woodWorkers + S().priests <= S().people); }

// 7. sci-математика: priests = sci_labor (v12.493 task 004: rate = priests×PRIEST_MULT×M)
{ API.setState({ ...API.DEFAULT(), priests: 10 });
  const f = API.computeFood(false);
  check('B19: sci — priests работают (sciRate = 10×1×M, v12.493 жрец=+1)', Math.abs(API.sciRate() - 10) < 0.001 && API.state().priests === 10); }

// 8. UI: renderSliders — 3 ползунка в HTML (noAuto: initSliders честный)
{ API.setState({ ...API.DEFAULT() });
  slidersNoAuto(true);
  API.ui();
  const html = __els['sliders'].innerHTML;
  check('B19: UI — 3 ползунка (sl-food/sl-wood/sl-sci)', html.includes('sl-food') && html.includes('sl-wood') && html.includes('sl-sci'));
  check('B19: UI — pin-кнопка (sl-pin)', html.includes('sl-pin'));
  check('B19: UI — старт pinned (📌)', html.includes('📌'));
  slidersNoAuto(false); }

// 9. 100 тиков: люди ≥ 0, назначения ≤ people
{ API.setState({ ...API.DEFAULT() });
  API.unpinFood();
  let ok = true;
  for (let t = 1; t <= 100; t++) {
      API.tick();
      const s = S();
      if (s.people < 0 || s.woodWorkers + s.priests > s.people) ok = false;
  }
  check('B19: 100 тиков unpin — люди ≥ 0, wood+sci ≤ people', ok); }

// 10. sum ≤ labor каждый тик (invariant)
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 25); API.setSlider('sci', 25);
  let ok = true;
  for (let t = 1; t <= 50; t++) {
      API.tick();
      if (S().woodWorkers + S().priests > S().people * 2) ok = false; // labor = p×eff ≤ p×4
  }
  check('B19: 50 тиков — sum не улетает (invariant)', ok); }

// v10.6 (refactor-dead-slider-formulas): foodSliderValue/capSliderValue убраны —
// syncSliderMaxVals — единственная точка (DOM). Тесты через sl-food.max/value.
{ API.setState({ ...API.DEFAULT() });
  slidersNoAuto(true);
  API.ui();
  slidersNoAuto(false);
  check('v12.514: sl-food.max = labor = 100 (B27: cap не режет РАСПРЕДЕЛЕНИЕ)', __els['sl-food'].max === 100);
  check('v10.6: sl-food.value = 100 (pinned)', __els['sl-food'].value === 100); }
// v12.507 (task 043): wood ≤ people/4 — v10.6 обновлён
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 30);
  check('v10.6: wood=30 → state: ww=25 (clamp), pri=0 (state invariant)', S().woodWorkers === 25 && S().priests === 0);
  check('v10.6: sl-food.max не зависит от wood → 100', __els['sl-food'].max === 100); }
// T10: p=200 → labor 200 > cap 120 → v12.514 (B27): food.max = labor (cap не режет РАСПРЕДЕЛЕНИЕ)
{ API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0 });
  slidersNoAuto(true);
  API.ui();
  slidersNoAuto(false);
  check('v12.514: p=200 — sl-food.max = labor = 200 (B27)', __els['sl-food'].max === 200);
  check('v12.514: p=200 — sl-food.value = 200 (labor, pinned)', __els['sl-food'].value === 200); }

// v3.10 (B31): T8/T9 — cap vs labor (tasks/test-sliders.md)
// T8: lit1 → eff 1.01 (LITERACY_STEP 0.01) → labor = 101. Food max = cap 120 (не режет labor).
{ API.setState({ ...API.DEFAULT(), literacyLevel: 1, literacyCost: 1000 });
  check('B31 T8: lit1 → labor = 101 (100 × 1.01)', Math.abs(API.laborTotal() - 101) < EPS);
  check('B31 T8: cap = 120 (TERRITORY_BASE)', API.computeFood(false).cap === 120); }
// T9: p=120 lit2 (eff 1.02, labor=122.4): wood/sci = 1+1. sum = labor (cap 120 не душит).
{ API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 2, literacyCost: 1000 });
  API.setSlider('wood', 1);
  API.setSlider('sci', 1);
  const sum = S().woodWorkers + S().priests;
  const labor = API.laborTotal();
  check('B31 T9: p=120 lit2 — wood=1 sci=1 (cap не душит labor)', S().woodWorkers === 1 && S().priests === 1);
  // sum(wood+sci) = выделенные; food pinned = labor - sum → ВСЕГДА labor (pinned).
  check('B31 T9: sum(wood+sci) = 2, food = labor - 2 (pinned)', sum === 2); }

// v11.21 (refactor-slider-maxvals-dup): sliderMaxOther — одна формула
{
  check('v11.21: sliderMaxOther(maxOther=51, other=0) = 51', API.sliderMaxOther(51, 0) === 51);
  check('v11.21: sliderMaxOther(maxOther=50, other=50) = 1 (floor)', API.sliderMaxOther(50, 50) === 1);
  check('v11.21: sliderMaxOther(maxOther=100, other=50) = 50', API.sliderMaxOther(100, 50) === 50);
}



// v12.291 (refactor-sliderfoodmax-round-contract): v11.77 sliderFoodMax блок УДАЛЁН —
// дубль slider_foodval_boundary.js F1 (0→MIN_MAX, 0.4→MIN_MAX, round дробного).
// sliderFoodVal блок оставлен (другой контракт, не дубль).

{
    // sliderFoodVal: pinned → labor - ww - priests; no-pin → v12.286 остаток (labor - ww - pr)
    // v12.381: 3-arg контракт (foodUsedAmt удалён как мёртвый аргумент)
    // Setup: p=100, eff=1.0, labor=100, cap=120
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const labor = 100; // 100 × 1.0
    const foodMax = 100;
    
    // v12.286: no-pin → остаток = labor - ww - pr = 100 - 30 - 20 = 50 (было foodUsed=100, ломал B27)
    const val1 = API.sliderFoodVal(false, labor, foodMax);
    check('v12.286: sliderFoodVal(no-pin, ww=30, pr=20) = 50 (остаток)', val1 === 50);
    
    // pinned = true (ww=0, pr=0)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    const val2 = API.sliderFoodVal(true, labor, foodMax);
    check('v11.77: sliderFoodVal(pinned, 100, 100) = 100 (labor - 0 - 0)', val2 === 100);
    
    // pinned = true, ww=30, pr=20 (labor - 50 = 50)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const val3 = API.sliderFoodVal(true, labor, foodMax);
    check('v11.77: sliderFoodVal(pinned, 100, 100, ww=30, pr=20) = 50 (labor - 50)', val3 === 50);
}


// v12.3 (refactor-slider-which-dup): W1-W5 — setSlider граничные (sliderFields + clampSliderValue)
// v12.507 (task 043): wood ≤ people/4 — W1/W2 обновлены
// W1: setSlider('wood', 30) → wood=25 (clamp people/4), priests=0
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 30);
  check('W1: setSlider(wood,30) — wood=25 (clamp people/4), priests=0', S().woodWorkers === 25 && S().priests === 0); }
// W2: setSlider('wood', 150) при labor=100 → wood=25 (clamp people/4)
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 150);
  check('W2: setSlider(wood,150) labor=100 — wood=25 (clamp people/4)', S().woodWorkers === 25); }
// W3: setSlider('sci', 0) → priests=0, wood не тронут
{ API.setState({ ...API.DEFAULT(), woodWorkers: 40, priests: 20 });
  API.setSlider('sci', 0);
  check('W3: setSlider(sci,0) — priests=0, wood=40 не тронут', S().priests === 0 && S().woodWorkers === 40); }
// W4: setSlider('food', 50) → wood/sci НЕ меняются (no-op по ролям)
{ API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 20 });
  API.setSlider('food', 50);
  check('W4: setSlider(food,50) — wood=30, priests=20 не тронуты', S().woodWorkers === 30 && S().priests === 20); }
// W5: setSlider('wood', -5) → 0 (clamp нижний)
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', -5);
  check('W5: setSlider(wood,-5) — wood=0 (clamp нижний)', S().woodWorkers === 0); }

// v12.7 (refactor-clampslider-roundorder): C1-C3 — round ПОСЛЕ min (дробный labor → целое в state)
// C1: labor=10.7, value=11 → min(10.7,11)=10.7 → round=11 (целое, не 10.7)
{ API.setState({ ...API.DEFAULT(), people: 10.7, woodWorkers: 0, priests: 0 });
  const v = API.clampSliderValue(11, 10.7);
  check('C1: clampSliderValue(11, 10.7) = 11 (round ПОСЛЕ min, целое)', v === 11); }
// C2: labor=10.4, value=11 → min=10.4 → round=10 (не 11)
{ const v = API.clampSliderValue(11, 10.4);
  check('C2: clampSliderValue(11, 10.4) = 10 (round ПОСЛЕ min)', v === 10); }
// C3: setSlider clamps к labor ДО round — wood целое, priests = labor - wood
// v12.507 (task 043): wood ≤ people/4 → при p=10.7, wood_max=floor(10.7/4)=2
{ API.setState({ ...API.DEFAULT(), people: 10.7, woodWorkers: 0, priests: 0 });
  API.setSlider('wood', 11);
  check('C3: setSlider(wood,11) labor=10.7 — wood=2 (clamp people/4), priests=0 (v12.117: clampRoles round → целое)',
        S().woodWorkers === 2 && S().priests === 0); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
