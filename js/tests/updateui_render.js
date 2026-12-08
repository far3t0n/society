// test-updateui-render: updateUI() оркестрация + renderCore() (0 покрытия) — unit-тесты (v12.111).
// renderCore (core.js:5) — оркестратор (renderCorePeople + renderCoreResources) — 0 unit-тестов:
// updateUI-тесты (ui_tickdelta/ui_not_updating) — только td-ячейки; core_render.js — renderCore*
// по отдельности. Здесь: renderCore direct (цепочка людей+ресурсы) + updateUI-интеграция
// (все 8 подфункций: core/log/tickdelta/donut/buttons/sliders/balance/hint/progress)
// + throw-integration (missing id → updateUI роняется через цепочку).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setLastTick: lt => { lastTick = lt; }, updateUI, renderCore, computeFood, fmtTick, invalidateCoreEls, invalidateDomCache, invalidateButtonsDomCache, invalidateUiCache, invalidateSliderRootCache, invalidateHintEls, invalidateProgressEls }');
const __els = API.__els;
API.el('event-log'); // v12.111: явное создание (innerHTML-setter mock-фабрики prunes non-id-prefixed children)

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    // v12.270: coreEls() кэш сбросить при скрытии #people/#labor/#labor-days
    if (id === 'people' || id === 'labor' || id === 'labor-days') {
        if (API.invalidateCoreEls) API.invalidateCoreEls();
    }
    // v12.400: set() DOM-кэш сбросить (hidden id не должен быть закеширован)
    if (API.invalidateDomCache) API.invalidateDomCache();
    // v12.421: buttonsDomCache сбросить (hidden id не должен быть закеширован)
    if (API.invalidateButtonsDomCache) API.invalidateButtonsDomCache();
    // v12.444: UI_CACHE сбросить (hidden id не должен быть закеширован)
    if (API.invalidateUiCache) API.invalidateUiCache();
    // v12.445: SLIDER_ROOT_CACHE сбросить (hidden #sliders не должен быть закеширован)
    if (API.invalidateSliderRootCache) API.invalidateSliderRootCache();
    // v12.495: HINT_ELS/PROGRESS_ELS сбросить (hidden #hint/#progress-* не должен быть закеширован)
    if (id === 'hint' && API.invalidateHintEls) API.invalidateHintEls();
    if (id.startsWith('progress-') && API.invalidateProgressEls) API.invalidateProgressEls();
    const ok = fn();
    API.document.getElementById = r;
    if (API.invalidateSliderRootCache) API.invalidateSliderRootCache(); // v12.445: сброс и после restore
    return ok;
}

// --- renderCore (orchestrator, 0 coverage): people + science/resources chain ---
API.setState({ ...API.DEFAULT(), people: 100, science: 5.5, tick: 7 });
{ const food = API.computeFood();
  API.renderCore(food, true, { people: 0, sci: 0 });
  check('renderCore: #people = fmtTick(100)', __els['people'].textContent === API.fmtTick(100));
  check('renderCore: #science = fmtTick(5.5) (цепочка renderCoreResources)', __els['science'].textContent === API.fmtTick(5.5));
  check('renderCore: #stickTicks заполнен (цепочка renderCoreEquipment)', String(__els['stickTicks'].textContent).endsWith('%')); }

// renderCore: noTick=false — Δ-ячейка живая (tdDeltaCell people-d)
{ const food = API.computeFood();
  API.renderCore(food, false, { people: 2.5, sci: 0 });
  check('renderCore: noTick=false, d.people=2.5 → #people-d = "+2.50"', __els['people-d'].textContent === '+2.50'); }

// renderCore: Δ=0 → тире (v12.92 контракт)
{ const food = API.computeFood();
  API.renderCore(food, false, { people: 0, sci: 0 });
  check('renderCore: noTick=false, d.people=0 → #people-d = "—" (zero-контракт)', __els['people-d'].textContent === '—'); }

// --- updateUI integration: один вызов → все 8 подфункций отработали ---
API.setState({ ...API.DEFAULT(), people: 100, science: 3, tick: 5 });
API.setLastTick({ tick: 4, science: 2, people: 99, produced: 100, consumption: 99, net: 1 });
{ API.updateUI();
  check('updateUI: #people переписан (renderCore)', __els['people'].textContent === API.fmtTick(100));
  check('updateUI: #science переписан (renderCore)', __els['science'].textContent === API.fmtTick(3));
  check('updateUI: #tick = 5 (renderCoreVersion-цепочка)', String(__els['tick'].textContent) === '5');
  check('updateUI: #event-log жив (renderLog)', typeof __els['event-log'].innerHTML === 'string');
  check('updateUI: #td-v-net переписан (renderTickDelta)', __els['td-v-net'].textContent !== '');
  check('updateUI: #donut-food p/cap (renderDonut)', __els['donut-food'].textContent === '100/120');
  check('updateUI: #btn-literacy жив (renderButtons)', typeof __els['btn-literacy'].textContent === 'string');
  check('updateUI: #balance переписан (renderBalance)', __els['balance'].innerHTML.includes('bl-scale'));
  check('updateUI: #hint переписан (renderHint)', __els['hint'].textContent.length > 0);
  check('updateUI: #progress-pct переписан (renderProgress)', __els['progress-pct'].textContent.length > 0); }

// updateUI: noTick=false → Δ-ячейки живые (d = state - lastTick)
// (свежий state + lastTick: предыдущий updateUI уже снапшотнул lastTick = state)
API.setState({ ...API.DEFAULT(), people: 100, science: 3, tick: 5 });
API.setLastTick({ tick: 4, science: 2, people: 99, produced: 100, consumption: 99, net: 1 });
{ API.updateUI();
  check('updateUI: noTick=false → #td-d-sci = "+1" (sci 3 - 2)', __els['td-d-sci'].textContent === '+1');
  check('updateUI: noTick=false → #td-d-people = "+1" (100 - 99)', __els['td-d-people'].textContent === '+1'); }

// updateUI: noTick=true (tick = lastTick) → Δ-ячейки пустые (stale-дельты не рисуем)
{ API.setLastTick({ tick: 5, sci: 3, people: 100, produced: 100, consumption: 100, net: 0 });
  API.updateUI();
  check('updateUI: noTick=true → #td-d-sci пуст', __els['td-d-sci'].textContent === '');
  check('updateUI: noTick=true → #td-d-people пуст', __els['td-d-people'].textContent === ''); }

// --- throw-integration: missing id → updateUI роняется через цепочку (renderCore → set) ---
check('updateUI: нет #people → throw (через renderCore)',
  hide('people', () => threw(() => API.updateUI(), 'нет #people')));
check('updateUI: нет #science → throw (через renderCoreResources)',
  hide('science', () => threw(() => API.updateUI(), 'нет #science')));
check('updateUI: нет #event-log → throw (renderLog)',
  hide('event-log', () => threw(() => API.updateUI(), 'нет #event-log')));
check('updateUI: нет #td-v-produced → throw (renderTickDelta через set)',
  hide('td-v-produced', () => threw(() => API.updateUI(), 'нет #td-v-produced')));
check('updateUI: нет #donut → throw (renderDonut)',
  hide('donut', () => threw(() => API.updateUI(), 'нет #donut')));
check('updateUI: нет #btn-literacy → throw (renderButtons)',
  hide('btn-literacy', () => threw(() => API.updateUI(), 'нет #btn-literacy')));
check('updateUI: нет #sliders → throw (renderSliders)',
  hide('sliders', () => threw(() => API.updateUI(), 'нет #sliders')));
check('updateUI: нет #balance → throw (renderBalance)',
  hide('balance', () => threw(() => API.updateUI(), 'нет #balance')));
check('updateUI: нет #hint → throw (renderHint)',
  hide('hint', () => threw(() => API.updateUI(), 'нет #hint')));
check('updateUI: нет #progress-label → throw (renderProgress)',
  hide('progress-label', () => threw(() => API.updateUI(), 'нет #progress-label')));

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
