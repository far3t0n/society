// test-updateui-render-integration-boundary: updateUI() оркестрация — 9 подфункций через UI_SECTIONS
// v12.146: updateUI() разбит на таблицу UI_SECTIONS + цикл (CODING_RULES 3)
// Покрытие: U1-U10 — вызов всех секций, параметры, noTick-ветка, throw-контракт
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setLastTick: lt => { lastTick = lt; }, updateUI, computeFood, UI_SECTIONS, invalidateCoreEls, invalidateUiCache }');
const __els = API.__els;
API.el('event-log'); // innerHTML-setter mock prunes non-id-prefixed children

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- U1: UI_SECTIONS таблица содержит 9 функций (renderCore/log/tickdelta/donut/buttons/sliders/balance/hint/progress) ---
check('U1: UI_SECTIONS.length === 9', API.UI_SECTIONS.length === 9);

// --- U2-U7: updateUI вызывает все подфункции через таблицу ---
API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 10 });
API.setLastTick({ tick: 9, science: 4, people: 99, produced: 100, consumption: 99, net: 1 });
{ API.updateUI();
  // U2: renderCore — люди, наука, тик
  check('U2: renderCore — #people = 100', __els['people'].textContent === '100');
  check('U2: renderCore — #science = 5', __els['science'].textContent === '5');
  check('U2: renderCore — #tick = 10', String(__els['tick'].textContent) === '10');
  
  // U3: renderLog — log-панель
  check('U3: renderLog — #event-log.innerHTML string', typeof __els['event-log'].innerHTML === 'string');
  
  // U4: renderTickDelta — td-ячейки
  check('U4: renderTickDelta — #td-v-net переписан', __els['td-v-net'].textContent !== '');
  check('U4: renderTickDelta — #td-d-sci = +1 (5-4)', __els['td-d-sci'].textContent === '+1');
  check('U4: renderTickDelta — #td-d-people = +1 (100-99)', __els['td-d-people'].textContent === '+1');
  
  // U5: renderDonut — donut p/cap
  check('U5: renderDonut — #donut-food = 100/120', __els['donut-food'].textContent === '100/120');
  
  // U6: renderButtons — btn-literacy
  check('U6: renderButtons — #btn-literacy.textContent string', typeof __els['btn-literacy'].textContent === 'string');
  
  // U7: renderSliders — sliders-контейнер
  check('U7: renderSliders — #sliders существует', __els['sliders'] !== undefined);
  
  // U8: renderBalance — баланс-шкала
  check('U8: renderBalance — #balance.innerHTML bl-scale', __els['balance'].innerHTML.includes('bl-scale'));
  
  // U9: renderHint — hint-текст
  check('U9: renderHint — #hint.textContent length > 0', __els['hint'].textContent.length > 0);
  
  // U10: renderProgress — progress-bar
  check('U10: renderProgress — #progress-pct.textContent length > 0', __els['progress-pct'].textContent.length > 0);
}

// --- U11: noTick=true → Δ-ячейки пустые (stale-дельты не рисуем) ---
API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 10 });
API.setLastTick({ tick: 10, science: 5, people: 100, produced: 100, consumption: 100, net: 0 });
{ API.updateUI();
  check('U11: noTick=true → #td-d-sci пуст', __els['td-d-sci'].textContent === '');
  check('U11: noTick=true → #td-d-people пуст', __els['td-d-people'].textContent === '');
  check('U11: noTick=true → #td-d-net пуст', __els['td-d-net'].textContent === '');
}

// --- U12: UI_SECTIONS цикл — порядок вызова (renderCore → log → tickdelta → donut → buttons → sliders → balance → hint → progress) ---
// Проверяем косвенно: после updateUI все узлы переписаны (renderCore первым, progress последним)
API.setState({ ...API.DEFAULT(), people: 80, science: 2, tick: 3 });
API.setLastTick({ tick: 2, science: 1, people: 79, produced: 80, consumption: 79, net: 1 });
{ API.updateUI();
  check('U12: UI_SECTIONS порядок — #people переписан', __els['people'].textContent === '80');
  check('U12: UI_SECTIONS порядок — #progress-pct переписан', __els['progress-pct'].textContent.length > 0);
}

// --- U13: updateUI не крашится при partial DOM (missing nodes → throw через цепочку) ---
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    // v12.270: coreEls() кэш сбросить при скрытии #people/#labor/#labor-days
    if (id === 'people' || id === 'labor' || id === 'labor-days') {
        if (API.invalidateCoreEls) API.invalidateCoreEls();
    }
    // v12.444: UI_CACHE сбросить при скрытии #balance/#donut (renderBalance/donutEls кэшируют)
    if (id === 'balance' || id === 'donut' || id === 'donut-food' || id === 'donut-wood' || id === 'event-log') {
        if (API.invalidateUiCache) API.invalidateUiCache();
    }
    const ok = fn();
    API.document.getElementById = r;
    return ok;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

check('U13: updateUI нет #people → throw',
  hide('people', () => threw(() => API.updateUI(), 'нет #people')));
check('U13: updateUI нет #donut → throw',
  hide('donut', () => threw(() => API.updateUI(), 'нет #donut')));
check('U13: updateUI нет #balance → throw',
  hide('balance', () => threw(() => API.updateUI(), 'нет #balance')));

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');