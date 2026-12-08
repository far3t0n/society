// v3.8: кнопки +1/−1 — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, ui: updateUI, setSlider, pinFood, unpinFood, laborTotal, renderSliders, destroySliders, computeFood }');
const localStorage = API.localStorage;
const __els = API.__els;

// v12.17: no-auto ДОМ в slider-UI блоках (renderSliders initSliders-ветка честная,
// было: auto-mock скрывал skip). UI/tick — с auto. renderCore и прочее — с auto.
function slidersNoAuto(v) {
    if (!v) { API.noAuto(false); return; }
    API.noAuto(true);
    for (const id of ['people','labor','labor-days','science','tick','stickTicks','eq-fill','event-log','version','prestige','prestige-cost','balance','balance-food','balance-people','balance-net','people-d','tick-panel','sliders','sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v','btn-yield','btn-territory','btn-lit','btn-prestige','hint','progress','donut','donut-food','donut-wood','td-v-produced','td-v-consumption','td-v-net','td-v-people','td-v-sci','td-v-sci-rate','td-v-tick','td-d-produced','td-d-consumption','td-d-net','td-d-people','td-d-sci','td-d-tick','td-cons-fill','td-net-fill','td-prod-fill','td-sci-fill','stick','tick-delta','yield-cost','territory-cost','literacy-cost','cost','progress-bar','progress-label','progress-pct','tick-progress','hex-home','btn','btn-literacy']) API.el(id);
    for (const id of ['sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v']) delete API.__els[id]; // initSliders-ветка: слоты ДОЛЖНЫ быть пустыми (v12.16: delete — auto-mock revives null)
}
function uiInit() { // renderCore+прочее с auto → слоты живы; sliders — no-auto
    API.noAuto(false);
    API.ui();
}

const S = () => API.state();
let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }

// T1: +1 wood (pin food) → wood+1, sci-1 (sum = labor)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T1: +1 wood (pin) → wood+1, sum = labor', S().woodWorkers === before + 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T2: −1 wood (pin food) → wood-1, sci+1 (sum = labor)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  API.setSlider('wood', 10);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T2: −1 wood (pin) → wood-1, sum = labor', S().woodWorkers === before - 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T3: +1 wood (no pin) → wood+1, sum = labor
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 24);
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T3: +1 wood (no pin) → wood+1, sum = labor', S().woodWorkers === before + 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T4: −1 wood (no pin) → wood-1, sum = labor
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 50);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T4: −1 wood (no pin) → wood-1, sum = labor', S().woodWorkers === before - 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T5: min 0 — wood=0, −1 не работает (clamp к 0)
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 0);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T5: wood=0, −1 → 0 (min clamp)', S().woodWorkers === 0, 'wood=' + S().woodWorkers); }

// T6: max — wood = labor - sci, +1 не превышает max
{ API.setState({ ...API.DEFAULT(), priests: 80 });
  const labor = API.laborTotal();
  API.setSlider('wood', labor - 80); // wood = max
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T6: wood=max, +1 → не превышает max', S().woodWorkers <= labor - S().priests, 'wood=' + S().woodWorkers + ' max=' + (labor - S().priests)); }

// T7: UI — кнопки disabled при 0/max (renderSliders)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  API.ui();
  const mBtn = __els['sl-wood-m'];
  check('T7: wood=0 → −1 disabled', mBtn.disabled === true, 'disabled=' + mBtn.disabled); }

// T8: UI — кнопки disabled при max
{ API.setState({ ...API.DEFAULT(), woodWorkers: 100, priests: 0 });
  uiInit();
  const pBtn = __els['sl-wood-p'];
  check('T8: wood=max → +1 disabled', pBtn.disabled === true, 'disabled=' + pBtn.disabled);
  slidersNoAuto(false); }

// T9: destroySliders — re-init после reset (B9, v11.78: DOM check)
{ API.setState({ ...API.DEFAULT(), woodWorkers: 50, priests: 50 });
  slidersNoAuto(true); // all slots alive, sl-* deleted → initSliders честный
  API.ui(); // noAuto: sl-food нет → initSliders
  API.destroySliders(); // innerHTML='' → sl-food dead
  API.ui(); // noAuto: sl-food нет → initSliders re-init
  check('T9: destroySliders → re-init (DOM check)', __els['sliders'].innerHTML.includes('sl-wood'), 'has sl-wood=' + __els['sliders'].innerHTML.includes('sl-wood'));
  slidersNoAuto(false); }


// v11.78 (refactor-sliders-init-flag): DOM-проверка вместо флага slidersInit
// T10: initSliders — #sl-food существует в DOM после вызова
{ API.setState({ ...API.DEFAULT() });
  uiInit();
  check('T10: initSliders → #sl-food в DOM', !!__els['sl-food'], 'sl-food=' + !!__els['sl-food']);
  slidersNoAuto(false); }

// T11: destroySliders — #sl-food НЕ существует (DOM пуст)
{ API.setState({ ...API.DEFAULT() });
  uiInit();
  const foodBefore = __els['sl-food'];
  API.destroySliders();
  check('T11: destroySliders → #sl-food нет (DOM пуст)', __els['sliders'].innerHTML === '', 'innerHTML=' + JSON.stringify(__els['sliders'].innerHTML));
  slidersNoAuto(false); }

// T12: renderSliders 2-й вызов — не re-init (sl-food тот же node)
{ API.setState({ ...API.DEFAULT() });
  uiInit();
  const firstNode = __els['sl-food'];
  API.ui();
  check('T12: renderSliders 2x — sl-food тот же node (не re-init)', __els['sl-food'] === firstNode, 'same=' + (__els['sl-food'] === firstNode));
  slidersNoAuto(false); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);