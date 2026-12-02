// UI (v1.2). v1.2: ДУБЛЬ убран — tdRateRows (темп) показывал 🌾/🍽/🍞 ВТОРЫЙ раз
// (они уже в «произошло»): панель = 8 строк, 6 одинаковых. Панель = 5 строк:
// 🌾 добыча / 🍽 потребление / 🍞 net (значение тика) / 🔬 наука (Δ) / 👥 население (Δ).
// «Тепа» нет: ставки = само «произошло» (изначальная схема: добыча/потребление/net
// и капает наука — это и есть поток за тик). tdRateRows удалён. UI-only, математика 1:1.
// v0.99: «произошло» — каждая строка div.td-row (pulse мигает строкой). v0.99: темп — 🛠 СВОЯ строка.
// UI-only, математика 1:1.
// v0.55: cost-текст кнопки дерева — из CONFIG.STICK_EFF (был hardcoded в HTML)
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
function fmtTick(n) { return Math.abs(n % 1) > CONFIG.EPSILON ? n.toFixed(2) : String(Math.floor(n)); }
// v11.30 (refactor-signedfmt-dup): signed format — одна формула (CODING_RULES 3): 4 дубля → 1.
function fmtSigned(n) { return (n > 0 ? '+' : '') + fmtTick(n); }

// v11.2 (refactor-balance-inline-pct): clamp-pct — одна формула (CODING_RULES 3): 6 мест (blScale ×2, tick-delta ×4)
const pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100));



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
    const max = Math.max(2 * food.consumption, food.produced, 1);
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

// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    renderCorePeople(noTick);
    renderCoreResources(food);
}

// v7.0: renderCorePeople — население + Δ (v5.6) + труд (v1.7/v2.6)
// v11.44: Δ — через tdDeltaCell (единая точка, baseCls 'st-delta') — дубль убран (CODING_RULES 3).
function renderCorePeople(noTick) { // v11.47: noTick — явный параметр (было: глобал noTickRender)
    const pEl = document.getElementById('people');
    if (!pEl) throw new Error('renderCorePeople: нет #people'); // v9.3: явный (CODING_RULES 12)
    pEl.textContent = state.people;
    // v5.6 (global-UI): core-«Люди» — Δ за тик вперёд (tick-panel = детали, core = что произошло)
    tdDeltaCell('people-d', state.people - lastTick.people, CONFIG.EPSILON, false, 'st-delta', noTick);
    // v1.7 (B18): труд = p × eff (было: только eff)
    // v2.6 (B21): Эффективность = множитель (1.01), Человек-дни = p × eff (121.20).
    const labEl = document.getElementById('labor');
    if (!labEl) throw new Error('renderCorePeople: нет #labor'); // v9.3: явный (CODING_RULES 12)
    labEl.textContent = getLaborEff().toFixed(2);
    const ldEl = document.getElementById('labor-days');
    if (!ldEl) throw new Error('renderCorePeople: нет #labor-days'); // v9.3: явный (CODING_RULES 12)
    ldEl.textContent = fmtTick(state.people * getLaborEff());
}

// v8.2: renderCoreResources — оркестратор (v7.0: 39 строк → 4 подфункции)
function renderCoreResources(food) {
    renderCoreScience();
    renderCoreEquipment();
    renderCoreMeta();
}
// v8.2: renderCoreScience — наука (floor — дробная наука не читается)
function renderCoreScience() {
    const sciEl = document.getElementById('science');
    if (!sciEl) throw new Error('renderCoreScience: нет #science'); // v9.3: явный (CODING_RULES 12)
    sciEl.textContent = Math.floor(state.science);
}
// v11.12: renderCoreRoles УБРАН — узлы #priests/#woodworkers закомментированы в index.html
// (v1.8 B19: роли = доля труда в ползунках, статик-значения, не данные) — мёртвый код.
// v8.2: renderCoreEquipment — оснащённость (v5.2 B24: eq = consumed/people, 0→100%)
function renderCoreEquipment() {
    const eq = stickConsumption() / Math.max(1, state.people);
    const eqPct = Math.round(pct(eq * 100, 100)); // v11.48: pct — единая точка (refactor-pct-dup)
    const stEl = document.getElementById('stickTicks');
    if (!stEl) throw new Error('renderCoreEquipment: нет #stickTicks'); // v9.3: явный (CODING_RULES 12)
    stEl.textContent = eqPct + '%';
    const eqFill = document.getElementById('eq-fill');
    if (!eqFill) throw new Error('renderCoreEquipment: нет #eq-fill'); // v9.3: явный (CODING_RULES 12)
    eqFill.style.width = eqPct + '%';
}
// v8.2: renderCoreMeta — оркестратор (v11.4: 12→4 строки, 3 подфункции)
function renderCoreMeta() {
    renderCorePrestige();
    renderCoreTick();
    renderCoreVersion();
}
// v11.4: renderCorePrestige — ×mult (N=n)
function renderCorePrestige() {
    const prEl = document.getElementById('prestige');
    if (!prEl) throw new Error('renderCorePrestige: нет #prestige'); // v9.3: явный (CODING_RULES 12)
    prEl.textContent = '×' + prestigeMult().toFixed(2) + ' (N=' + (state.prestige||0) + ')';
}
// v11.4: renderCoreTick — номер тика
function renderCoreTick() {
    const tickEl = document.getElementById('tick');
    if (!tickEl) throw new Error('renderCoreTick: нет #tick');
    tickEl.textContent = state.tick;
}
// v11.4: renderCoreVersion — версия: title + #version (одна точка, v0.66: CONFIG.VERSION)
function renderCoreVersion() {
    document.title = 'Society ' + CONFIG.VERSION;
    const verEl = document.getElementById('version');
    if (!verEl) throw new Error('renderCoreVersion: нет #version');
    verEl.textContent = 'Society ' + CONFIG.VERSION;
}
// v11.5 (refactor-tickdelta-people): Δ-клетка — одна формула (CODING_RULES 3):
// textContent '+N'/N + class pos/neg/zero. Было: 4 дубля (core-people, td-people, td-tick, panel-net).
// v11.44 (refactor-deltacell-people): baseCls — 5-й аргумент (def 'td-delta'):
// renderCorePeople — 'st-delta' (core), td-строки — 'td-delta'. Одна точка Δ-клетки (CODING_RULES 3).
function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    const cls = baseCls || 'td-delta';
    const el = document.getElementById(id);
    if (!el) throw new Error('tdDeltaCell: нет #' + id); // v9.3: явный (CODING_RULES 12)
    const on = !noTick && Math.abs(v) > eps && (!posOnly || v > 0);
    el.textContent = on ? fmtSigned(v) : '';
    el.className = on ? cls + ' ' + deltaCls(v) : cls;
    return on;
}

// v11.5: td-v-people + td-d-people (было в renderTickDelta — 28 строк, >20 лимита).
function renderTickDeltaPeople(d, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    set('td-v-people', String(state.people));
    tdDeltaCell('td-d-people', d.people, CONFIG.EPSILON, false, null, noTick);
}

function renderTickDelta(food) {
    // v3.22 (B25): innerHTML перестройка УБРАНА — статичный скелет строк в index.html
    // (id td-v-*/td-d-*). Каждый тик меняется ТОЛЬКО textContent + классы строк.
    const noTick = state.tick === lastTick.tick;
    const d = { sci: state.science - lastTick.science, people: state.people - lastTick.people };
    const net = food.netSurplus;
    renderTickDeltaFood(food, d, noTick);
    renderTickDeltaScience(d, noTick);
    renderTickDeltaTick(noTick);
    renderTickDeltaPeople(d, noTick);
    // v4.7: tik proshel, no dvizheniya net
    const stalled = !noTick && net <= 0 && d.people <= 0 && d.sci <= 0;
    const panelEl = document.getElementById('tick-panel');
    if (!panelEl) throw new Error('renderTickDelta: нет #tick-panel');
    panelEl.classList.toggle('td-stall', stalled);
    renderTickDeltaPanel(net, d, noTick);
    lastTick = snapshot(food); // snapshot для следующего тика
}


const set = (id, txt) => { const e = document.getElementById(id); if (!e) throw new Error('set: нет #' + id); e.textContent = txt; }; // v9.3: явный (CODING_RULES 12)

// v11.14 (refactor-tickdeltafood): Δ-текст строки — одна формула (было: 3 дубля в renderTickDeltaFood).
function tdDeltaTxt(noTick, d) {
    return (!noTick && Math.abs(d) > CONFIG.EPSILON) ? fmtSigned(d) : '';
}

// v11.16 (refactor-deltapd): Δ-класс — одна формула (CODING_RULES 3).
// tdDeltaCell и renderCorePeople (people-d) — дублировали pos/neg/zero.
function deltaCls(v) {
    return v > 0 ? 'pos' : (v < 0 ? 'neg' : '');
}

// v11.20 (refactor-tickdelta-panel-dup): row cls — одна формула (CODING_RULES 3): 4 дубля → 1.
function tdRowCls(cls, v) {
    return 'td-row ' + cls + ' ' + (v > 0 ? 'pos' : (v < 0 ? 'neg' : 'zero'));
}

// v6.9: строки еды — добыча/потребление/net + flow-полосы (prod/cons + net=growth).
function renderTickDeltaFood(food, d, noTick) { // v11.37: (food, d, noTick) — v11.15 вызов с 3 аргументами, 2-й (noTick) был в d
    set('td-v-produced', fmtTick(food.produced));
    set('td-d-prod', tdDeltaTxt(noTick, food.produced - lastTick.produced));
    set('td-v-consumption', fmtTick(food.consumption));
    set('td-d-cons', tdDeltaTxt(noTick, food.consumption - lastTick.consumption));
    const net = food.netSurplus;
    set('td-v-net', fmtSigned(net));
    set('td-d-net', tdDeltaTxt(noTick, net - lastTick.net));
    // v6.1: flow-polozy — value / max(prod,cons) (dvizhenie tika vidno glazom)
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const prodBar = document.getElementById('td-prod-fill');
    if (!prodBar) throw new Error('renderTickDeltaFood: нет #td-prod-fill'); // v9.3: явный (CODING_RULES 12)
    prodBar.style.width = pct(food.produced, flowShare) + '%';
    const consBar = document.getElementById('td-cons-fill');
    if (!consBar) throw new Error('renderTickDeltaFood: нет #td-cons-fill');
    consBar.style.width = pct(food.consumption, flowShare) + '%';
    // v9.7 (refactor-growth-single): net-flow = GROWTH bar — growthPerTick (единая точка game.js)
    const share = Math.max(growthPerTick(net), CONFIG.EPSILON); // v11.5: Infinity -> net (min(1%p,net)<=net, net<=0 -> 0)
    const netBar = document.getElementById('td-net-fill');
    if (!netBar) throw new Error('renderTickDeltaFood: нет #td-net-fill'); // v9.3: явный (CODING_RULES 12)
    netBar.style.width = pct(growthPerTick(net), share) + '%';
}

// v11.19 (refactor-tickdelta-tickrow): тик-строка — td-v-tick + td-d-tick (не наука; CODING_RULES 8: функция = одна задача).
function renderTickDeltaTick(noTick) {
    set('td-v-tick', '#' + state.tick);
    tdDeltaCell('td-d-tick', 1, CONFIG.EPSILON, true, null, noTick); // Δ = +1 за прошедший тик
}

// v6.9: строка науки — value = сток (dim), td-d-sci = Δ за тик, sci-bar = Δ/rate.
function renderTickDeltaScience(d, noTick) {
    set('td-v-sci', String(Math.floor(state.science)));
    set('td-d-sci', (!noTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '');
    const rate = scienceRate();
    const sciBar = document.getElementById('td-sci-fill');
    if (!sciBar) throw new Error('renderTickDeltaScience: нет #td-sci-fill'); // v9.3: явный (CODING_RULES 12)
    sciBar.style.width = pct(Math.abs(d.sci), Math.max(rate, CONFIG.EPSILON)) + '%';
}

// v11.20 (refactor-tickdelta-panel-dup): кассы строк (pos/neg/zero) — tdRowCls (CODING_RULES 3).
function renderTickDeltaPanel(food, d, noTick) {
    const rowCls = (sel, cls) => { const r = document.querySelector(sel); if (!r) throw new Error('renderTickDeltaPanel: нет ' + sel); r.className = cls; }; // v9.3: явный (CODING_RULES 12)
    rowCls('#tick-delta .td-prod', tdRowCls('td-prod', !noTick ? 1 : 0));
    rowCls('#tick-delta .td-cons', tdRowCls('td-cons', !noTick ? -1 : 0));
    rowCls('#tick-delta .td-net', tdRowCls('td-net', food.netSurplus));
    rowCls('#tick-delta .td-people', tdRowCls('', d.people));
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
function renderDonut(foodCap) {
    // v11.23 (bug-donut-noguard): guard-сilence → throw (CODING_RULES 12) — 5× getElementById молчал
    const donut = document.getElementById('donut');
    if (!donut) throw new Error('renderDonut: нет #donut');
    const foodEl = document.getElementById('donut-food');
    if (!foodEl) throw new Error('renderDonut: нет #donut-food');
    const woodEl = document.getElementById('donut-wood');
    if (!woodEl) throw new Error('renderDonut: нет #donut-wood');
    const foodPercent = pct(state.people, foodCap); // v11.48: pct — единая точка (refactor-pct-dup)
    // v4.0 (B33): дерево-сегмент = consumption (доля max = people, ненакапливающийся)
    const woodPercent = Math.min(100 - foodPercent, (stickConsumption() / Math.max(1, state.people)) * 100);
    donut.style.background =
        `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
    foodEl.textContent = `${Math.floor(state.people)}/${Math.floor(foodCap)}`;
    woodEl.textContent = `${stickProduction()}/${stickConsumption()}`;
}

// Кнопки: disabled-состояния + текст цен (v0.32: целые цены, "макс" при max level)
// v7.1: renderButtons (53 строки) → 4 функции (таска refactor-buttons: 1 функция = 1 группа кнопок)
function renderButtons(foodCap) {
    renderButtonsLiteracy();
    renderButtonsTerritory(foodCap);
    renderButtonsPrestige();
    renderButtonsYield(foodCap);
}

// v11.7 (refactor-buttons-maxed): maxed-ветка 3 кнопки → одна точка (было 3 дубля disabled+textContent)
function markMaxed(btn, costEl, text) {
    if (!btn) throw new Error('markMaxed: нет btn');
    if (!costEl) throw new Error('markMaxed: нет costEl');
    btn.disabled = true;
    costEl.textContent = text;
}

function renderButtonsLiteracy() {
    const btn = document.getElementById('btn-literacy');
    if (!btn) throw new Error('renderButtonsLiteracy: нет #btn-literacy'); // v11.24: guard (CODING_RULES 12)
    const costEl = document.getElementById('literacy-cost');
    if (!costEl) throw new Error('renderButtonsLiteracy: нет #literacy-cost');
    if (state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL) {
        markMaxed(btn, costEl, 'максимальный уровень (+' + CONFIG.LITERACY_MAX_LEVEL + '% эффективности)');
    } else {
        btn.disabled = state.science < state.literacyCost;
        costEl.textContent = `${Math.floor(state.literacyCost)} наука → +1% эффективности`; // v0.32: целая цена
    }
}

function renderButtonsTerritory(foodCap) {
    const tBtn = document.getElementById('btn-territory');
    if (!tBtn) throw new Error('renderButtonsTerritory: нет #btn-territory'); // v11.24: guard (CODING_RULES 12)
    const tCost = document.getElementById('territory-cost');
    if (!tCost) throw new Error('renderButtonsTerritory: нет #territory-cost');
    if (state.territoryLevel >= CONFIG.TERRITORY_MAX_LEVEL) {
        markMaxed(tBtn, tCost, 'максимальный уровень (' + (100 + CONFIG.TERRITORY_MAX_LEVEL * CONFIG.TERRITORY_STEP) + ' мест)');
    } else {
        const cost = territoryCost(state.territoryLevel);
        tBtn.disabled = state.science < cost;
        tCost.textContent = Math.floor(cost) + ' наука → ' + Math.floor(foodCap) + ' → ' + (Math.floor(foodCap) + CONFIG.TERRITORY_STEP) + ' мест'; // v0.37: +25 → CONFIG.TERRITORY_STEP
    }
}

// v0.72: prestige — кнопка активна при N>=1 (CC-style: прогноз, игрок решает сам)
function renderButtonsPrestige() {
    const pBtn = document.getElementById('btn-prestige');
    if (!pBtn) throw new Error('renderButtonsPrestige: нет #btn-prestige'); // v11.24: guard (CODING_RULES 12)
    const pCost = document.getElementById('prestige-cost');
    if (!pCost) throw new Error('renderButtonsPrestige: нет #prestige-cost');
    const info = prestigeInfo();
    pBtn.disabled = !info.canPrestige;
    pCost.textContent = info.canPrestige
        ? Math.floor(state.runSci) + ' за run → +' + info.n + ' (×' + info.currentMult.toFixed(2) + ' → ×' + info.nextMult.toFixed(2) + (info.capped ? ' (макс)' : '') + ' навсегда)'
        : Math.floor(state.runSci) + '/' + CONFIG.PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
}

// Урожайность (v0.12)
function renderButtonsYield(foodCap) {
    const yBtn = document.getElementById('btn-yield');
    if (!yBtn) throw new Error('renderButtonsYield: нет #btn-yield'); // v11.24: guard (CODING_RULES 12)
    const yCost = document.getElementById('yield-cost');
    if (!yCost) throw new Error('renderButtonsYield: нет #yield-cost');
    if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) {
        markMaxed(yBtn, yCost, 'максимальный уровень (+' + Math.round(CONFIG.YIELD_MAX_LEVEL * CONFIG.YIELD_STEP * 100) + '% ёмкости)');
    } else {
        const cost = yieldCost(state.yieldLevel);
        yBtn.disabled = state.science < cost;
        yCost.textContent = Math.floor(cost) + ' наука → +' + Math.round(CONFIG.YIELD_STEP * 100) + '% ёмкости (' + Math.floor(foodCap) + ' → ' + Math.floor(foodCap * (1 + CONFIG.YIELD_STEP)) + ')'; // v0.32: целая цена; v2.2: +1% из CONFIG.YIELD_STEP
    }
}
function hintMaxedAll() {
    return '✅ Все апгрейды максимальны — деревня живёт сама';
}

function hintCapReached(foodCap) {
    // u упора по еде и есть куда расти по территории — cue расширяется
    return '🧱 Деревня у упора: ' + Math.floor(state.people) + '/' + Math.floor(foodCap) + ' — расширь территорию ↑';
}

function hintReady(next) {
    return '💡 ' + next.name + ' готова к покупке';
}

// v11.20: renderHint 3 ветки = 3 функции (hintCapReached/hintReady/hintMaxedAll). hintEta удалена: мёртвая ветка (science>=cost всегда после тика).
function renderHint(foodCap) {
    const hintEl = document.getElementById('hint');
    if (!hintEl) throw new Error('renderHint: нет #hint'); // v9.3: явный (CODING_RULES 12)
    let hint = '';
    const next = nextTarget();
    if (next === null) {
        hint = state.people > foodCap && state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL
            ? hintCapReached(foodCap) : hintMaxedAll();
    } else {
        hint = hintReady(next); // v11.20: hintEta мёртвая (science>=cost всегда)
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
