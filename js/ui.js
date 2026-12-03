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
function updateUI() {
    const food = computeFood();
    const noTick = state.tick === lastTick.tick; // v11.47: явный параметр (было: глобал noTickRender)
    renderCore(food, noTick);
    renderLog();
    renderTickDelta(food);
    renderDonut(food.cap);
    renderButtons(food.cap);
    renderSliders(); // v1.8 (B19): polzunki truda (eda/derevo/nauka). v2.6 (B21): dubl ubran (2-vyzyv)
    renderBalance(food);
    renderHint(food.cap);
    renderProgress();
}

// v0.89: fmtTick — дробные значения «за тик» (p/4: 17.50; net: 0.7). Математика 1:1, только формат.
function fmtTick(n) { return Math.abs(n % 1) > CONFIG.UI.EPSILON ? n.toFixed(CONFIG.UI.DECIMALS_TICK) : String(Math.floor(n)); }
// v11.30 (refactor-signedfmt-dup): signed format — одна формула (CODING_RULES 3): 4 дубля → 1.
function fmtSigned(n) { return (n > 0 ? '+' : '') + fmtTick(n); }
// v11.64 (refactor-fmtmult): множители (eff/xmult) — одна точка (CODING_RULES 3/10: toFixed x7 -> 1)
function fmtMult(n) { return n.toFixed(CONFIG.UI.DECIMALS_MULT); }

// v11.2 (refactor-balance-inline-pct): clamp-pct — одна формула (CODING_RULES 3): 6 мест (blScale ×2, tick-delta ×4)
const pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100));

const set = (id, txt) => { const e = document.getElementById(id); if (!e) throw new Error('set: нет #' + id); e.textContent = txt; }; // v9.3: явный (CODING_RULES 12)

// v3.6 (B23): balans — gorizontalnaya liniya (tasks/feature-balance-line.md).
// Variant: ot consumption (centr = p = potreblenie) — bez sklada, ot proshlogo
// tika net, cap = wall (ne balans). Shkala 0 → 2×cons: centr = consumption,
// levее = gologod (krasnaya zona), pravee = surplus (zelyonaya, podsvечена).
// produced — marker (posle tika). Chislo: net (+N / -N / 0).
// UI-only, mat 1:1 (net/produced/consumption — computeFood, edinaya tochka).
// v9.8: renderBalance — оркестратор (CODING_RULES 1-2: 27→12, blScale+blNums)
function renderBalance(food) {
    const el = document.getElementById('balance');
    if (!el) throw new Error('renderBalance: нет #balance'); // v9.3: явный (CODING_RULES 12)
    const max = Math.max(CONFIG.UI.BALANCE_MULT * food.consumption, food.produced, 1); // v11.65: 2 → CONFIG.UI.BALANCE_MULT
    el.innerHTML = blScale(food, max) + blNums(food, max);
}

// blScale — дуги: deficit/surplus/center/marker (pct от max)
function blScale(food, max) {
    const c = pct(food.consumption, max);
    return '<div class="bl-scale">' +
        '<div class="bl-deficit" style="width:' + c + '%"></div>' +
        '<div class="bl-surplus" style="left:' + c + '%;width:' + (100 - c) + '%"></div>' +
        '<div class="bl-center" style="left:' + c + '%"></div>' +
        '<div class="bl-marker" style="left:' + pct(food.produced, max) + '%"></div>' +
        '</div>';
}

// blNums — цифры: 0 / net / max
function blNums(food, max) {
    const net = food.netSurplus;
    const netCls = net > 0 ? 'pos' : (net < 0 ? 'neg' : '');
    return '<div class="bl-nums"><span>0</span><span class="bl-net ' + netCls + '">' +
        fmtSigned(net) + '</span><span>' + fmtTick(max) + '</span></div>';
}

// v0.13: панель логов (последние события)
function renderLog() {
    const logEl = document.getElementById('event-log');
    if (!logEl) throw new Error('renderLog: нет #event-log'); // v9.3: явный (CODING_RULES 12)
    logEl.innerHTML = log.map(m => `<div>${m}</div>`).join('');
}

// Donut: еда/палки (доля ёмкости).
// v0.38: фикс (UI-глобал): clamp-ы ломали monotonic-инвариант conic-gradient —
// при p >= cap 2-й сегмент рисовался "100% → 50%" (обратная дуга, валиден только в FF).
// Сейчас: доля от 100% (не 50), сегменты монотонны всегда.
// v11.83 (refactor-renderdonut-split): 17 строк → 4 подфункции (CODING_RULES 1-2).
// donutEls — guard: 3 узла, throw-явно (v11.23-поведение 1:1)
function donutEls() {
    const donut = document.getElementById('donut');
    if (!donut) throw new Error('renderDonut: нет #donut');
    const foodEl = document.getElementById('donut-food');
    if (!foodEl) throw new Error('renderDonut: нет #donut-food');
    const woodEl = document.getElementById('donut-wood');
    if (!woodEl) throw new Error('renderDonut: нет #donut-wood');
    return { donut, foodEl, woodEl };
}

// donutFoodPct — доля еды = people/cap (pct — единая точка, v11.48)
function donutFoodPct(foodCap) {
    return pct(state.people, foodCap);
}

// donutWoodPct — v4.0 (B33): дерево-сегмент = consumption (доля max = people, ненакапливающийся)
// clamp: сегменты монотонны всегда (v0.38-инвариант)
function donutWoodPct(foodPercent) {
    return Math.min(100 - foodPercent, (stickConsumption() / Math.max(1, state.people)) * 100);
}

// donutGradient — conic-gradient: еда/дерево/фон (математика 1:1 из renderDonut)
function donutGradient(foodPercent, woodPercent) {
    return `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
}

function renderDonut(foodCap) {
    const { donut, foodEl, woodEl } = donutEls();
    const foodPercent = donutFoodPct(foodCap);
    const woodPercent = donutWoodPct(foodPercent);
    donut.style.background = donutGradient(foodPercent, woodPercent);
    foodEl.textContent = `${Math.floor(state.people)}/${Math.floor(foodCap)}`;
    woodEl.textContent = `${stickProduction()}/${stickConsumption()}`;
}
