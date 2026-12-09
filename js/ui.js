// UI (v1.2). v1.2: ДУБЛЬ убран — tdRateRows (темп) показывал 🌾/🍽/🍞 ВТОРЫЙ раз
// (они уже в «произошло»): панель = 8 строк, 6 одинаковых. Панель = 5 строк:
// 🌾 добыча / 🍽 потребление / 🍞 net (значение тика) / 🔬 наука (Δ) / 👥 население (Δ).
// «Тепа» нет: ставки = само «произошло» (изначальная схема: добыча/потребление/net
// и капает наука — это и есть поток за тик). tdRateRows удалён. UI-only, математика 1:1.
// v0.99: «произошло» — каждая строка div.td-row (pulse мигает строкой). v0.99: темп — 🛠 СВОЯ строка.
// UI-only, математика 1:1.
// v0.89: «за тик» — строки дробные (p/4: 17.50) + Δnet-дельта (было floor: 17 и 0 —
// изначальная схема медленная: net 0.7/тик не читался в целых). UI-only, математика 1:1.
// v0.50: updateUI() разбит на render*() (глобал-рефакторинг: 1 функция = 139 строк).
// Поведение 1:1: каждая секция — дословный перенос из updateUI (v0.49).
// updateUI() — точка входа (gameTick, actions, init), теперь только оркестрация.
// v0.33: net surplus в UI (prod - cons) — gross surplus не показывал,
// сколько еды реально идёт на рост (research: баланс 10 мин). net<0 — красный.
// v0.32: progress-видимость (research idle-design: CC-style bar): все цены/наука —
// целые (Math.floor), sciRate 2dp при <1, "макс" когда все sinks maxed (hint молчал).
// v0.28: hint — два состояния: готова к покупке / ETA до покупки (research idle-design).
// v0.22: surplus — через computeFood() (единая точка, синхронно с game.js).
// v11.59 (refactor-ui-split): core/tickdelta/buttons/hint → core.js/tickdelta.js/buttons.js/hint.js
// (CODING_RULES 8: один файл = один модуль). ui.js = форматтеры + оркестратор + balance/log/donut.
// v12.146 (refactor-updateui-sections): 9 подвызовов → таблица UI_SECTIONS + цикл
// (паттерн v12.37 flashExternals TARGETS, CODING_RULES 3). Порядок и аргументы 1:1.
// v12.475 (optimize-stick-consumption-cache): food.stickConsumption — единый computed value.
// Было: stickConsumption() ×2/тик (core.js:71 eq + ui.js:138 donut-wood) → 2×stickProduction() пересчёт.
// Стало: computeFood() вычисляет stickCons один раз, UI использует food.stickConsumption.
// Поведение 1:1 (формулы не тронуты), только оптимизация DOM-операций.
const UI_SECTIONS = [
    (f, s) => renderCore(f[0], f[1], f[2], s),
    () => renderLog(),
    f => renderTickDelta(f[0], f[2], f[1]),
    f => renderDonut(f[0].cap, f[0].stickConsumption),
    f => renderButtons(f[0].cap),
    () => renderSliders(),
    f => renderBalance(f[0]),
    f => renderHint(f[0].cap),
    () => renderProgress(),
];
// v12.96 (task 028): Δ-объект — единая точка вычислений (CODING_RULES 3).
// Чистая функция: state + lastTick → { sci, people, tick }. Тестируемая изолированно.
function deltaObject(s, lt) {
    return { sci: s.science - lt.science, people: s.people - lt.people, tick: s.tick - lt.tick };
}

function updateUI() {
    const food = computeFood();
    const noTick = state.tick === lastTick.tick; // v11.47: явный параметр (было: глобал noTickRender)
    const d = deltaObject(state, lastTick); // v12.96: task 028 — единая точка Δ
    // v12.475: stickCons — единый computed value (оптимизация: avoid duplicate stickConsumption() calls)
    const stickCons = food.stickConsumption;
    for (const s of UI_SECTIONS) s([food, noTick, d], stickCons);
}

// v3.6 (B23): balans — gorizontalnaya liniya (tasks/feature-balance-line.md).
// Variant: ot consumption (centr = p = potreblenie) — bez sklada, ot proshlogo
// tika net, cap = wall (ne balans). Shkala 0 → 2×cons: centr = consumption,
// levее = gologod (krasnaya zona), pravee = surplus (zelyonaya, podsvечена).
// produced — marker (posle tika). Chislo: net (+N / -N / 0).
// UI-only, mat 1:1 (net/produced/consumption — computeFood, edinaya tochka).
// v9.8: renderBalance — оркестратор (CODING_RULES 1-2: 27→12, blScale+blNums)
// v12.444 (test-uidomcache-boundary): ui.js DOM-кэш UI_CACHE — renderBalance (#balance),
// renderLog (#event-log), donutEls (#donut/#donut-food/#donut-wood).
// Gap: эти 5 getElementById вызывались КАЖДЫЙ ТИК (updateUI → 3 render-функции),
// id статичны в index.html. Паттерн v12.400 (formatters domCache) / v12.404 (main) /
// v12.421 (buttons) / v12.441 (core CORE_ELS): getElementById ×1 на id вместо ×тик.
// invalidateUiCache — сброс при пересоздании DOM (hide-хелперы ui_throw.js).
const UI_CACHE = {};
function uiEl(id) {
    if (!(id in UI_CACHE)) UI_CACHE[id] = document.getElementById(id);
    return UI_CACHE[id];
}
function invalidateUiCache() {
    for (const k of Object.keys(UI_CACHE)) delete UI_CACHE[k];
}

function renderBalance(food) {
    const el = uiEl('balance');
    if (!el) throw new Error('renderBalance: нет #balance'); // v9.3: явный (CODING_RULES 12); v12.444: кэш UI_CACHE
    const max = Math.max(CONFIG.UI.BALANCE_MULT * food.consumption, food.produced, 1); // v11.65: 2 → CONFIG.UI.BALANCE_MULT
    el.innerHTML = blScale(food, max) + blNums(food, max);
}

// blScale — дуги: deficit/surplus/center/marker (pct от max)
function blScale(food, max) {
    const c = pct(food.consumption, max);
    return '<div class="bl-scale">' +
        '<div class="bl-deficit" style="width:' + c + '%"></div>' +
        '<div class="bl-surplus" style="left:' + c + '%;width:' + (CONFIG.UI.PERCENT - c) + '%"></div>' +
        '<div class="bl-center" style="left:' + c + '%"></div>' +
        '<div class="bl-marker" style="left:' + pct(food.produced, max) + '%"></div>' +
        '</div>';
}

// blNums — цифры: 0 / net / max
function blNums(food, max) {
    const net = food.netSurplus;
    // v12.490 (task 029): pos/neg/zero — classifyValue единая точка (tickdelta.js, v12.317).
    // Было inline-дубль (CODING_RULES 3). emptyForZero=true → '' для нуля (контракт bl-num).
    const netCls = classifyValue(net, true);
    return '<div class="bl-nums"><span>0</span><span class="bl-net ' + netCls + '">' +
        fmtSigned(net) + '</span><span>' + fmtTick(max) + '</span></div>';
}

// v0.13: панель логов (последние события)
function renderLog() {
    const logEl = uiEl('event-log');
    if (!logEl) throw new Error('renderLog: нет #event-log'); // v9.3: явный (CODING_RULES 12); v12.444: кэш UI_CACHE
    logEl.innerHTML = log.map(m => `<div>${m}</div>`).join('');
}

// Donut: еда/палки (доля ёмкости).
// v0.38: фикс (UI-глобал): clamp-ы ломали monotonic-инвариант conic-gradient —
// при p >= cap 2-й сегмент рисовался "100% → 50%" (обратная дуга, валиден только в FF).
// Сейчас: доля от 100% (не 50), сегменты монотонны всегда.
// v11.83 (refactor-renderdonut-split): 17 строк → 4 подфункции (CODING_RULES 1-2).
// donutEls — guard: 3 узла, throw-явно (v11.23-поведение 1:1)
// v12.444: uiEl() — кэш UI_CACHE (паттерн renderBalance/renderLog выше)
function donutEls() {
    const donut = uiEl('donut');
    if (!donut) throw new Error('renderDonut: нет #donut');
    const foodEl = uiEl('donut-food');
    if (!foodEl) throw new Error('renderDonut: нет #donut-food');
    const woodEl = uiEl('donut-wood');
    if (!woodEl) throw new Error('renderDonut: нет #donut-wood');
    return { donut, foodEl, woodEl };
}

// donutFoodPct — доля еды = people/cap (pct — единая точка, v11.48)
function donutFoodPct(foodCap) {
    return pct(state.people, foodCap);
}

// donutWoodPct — v4.0 (B33): дерево-сегмент = consumption (доля max = people, ненакапливающийся)
// clamp: сегменты монотонны всегда (v0.38-инвариант)
// v12.475: pre-computed stickCons (optimization) — renderDonut/donutWoodPct без internal stickConsumption().
// Фолбэк на live-значение сохраняет 1:1 поведение для прямых вызовов (тесты, edge-кейсы).
// v12.475: stickCons — pre-computed из food.stickConsumption (или live stickConsumption())
function donutWoodPct(foodPercent, stickCons) {
    if (stickCons === undefined) stickCons = stickConsumption();
    return Math.min(CONFIG.UI.PERCENT - foodPercent, (stickCons / Math.max(1, state.people)) * CONFIG.UI.PERCENT); // v12.554 (task 135): 100 → CONFIG.UI.PERCENT
}

// donutGradient — conic-gradient: еда/дерево/фон (математика 1:1 из renderDonut)
function donutGradient(foodPercent, woodPercent) {
    return `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% ${CONFIG.UI.PERCENT}%)`; // v12.554 (task 135): 100% → CONFIG.UI.PERCENT
}

// v12.475: stickCons — pre-computed из food.stickConsumption (или live stickConsumption())
function renderDonut(foodCap, stickCons) {
    if (stickCons === undefined) stickCons = stickConsumption();
    const { donut, foodEl, woodEl } = donutEls();
    const foodPercent = donutFoodPct(foodCap);
    const woodPercent = donutWoodPct(foodPercent, stickCons);
    donut.style.background = donutGradient(foodPercent, woodPercent);
    // v12.92 (bug-donut-static): dd-still — пульс в покое (ww=0: дуга статична,
    // CSS breathe даёт жизнь); ww>0 — дуга ползёт (дробные people), пульс не нужен.
    donut.classList.toggle('dd-still', state.woodWorkers <= 0);
    foodEl.textContent = `${fmtTick(state.people)}/${fmtFloor(foodCap)}`; // v12.92: дробный people — дуга ползёт
    woodEl.textContent = `${stickProduction()}/${stickCons}`; // v12.475: stickCons pre-computed
}
