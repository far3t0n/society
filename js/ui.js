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
    noTickRender = state.tick === lastTick.tick; // v5.6: PRED renderCore (core-«Люди» Δ)
    renderCore(food);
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
function fmtTick(n) { return Math.abs(n % 1) > 1e-9 ? n.toFixed(2) : String(Math.floor(n)); }

// v0.96: tdDeltaRows — «произошло» ПО СТРОКАМ (глобал-UI «ясно видеть что произошло»):
// 1 величина = 1 строка (🌾 добыча / 🍽 потребление / 🍞 net / 🔬 наука / 👥 население).
// noTick-ветка (тика не было) — только значения (дельты не считаются). UI-only, математика 1:1.
// v7.2 (refactor-deltarows): tdDeltaRow — общая строка (DOM-skeleton sync v3.24 B25: то же HTML,
// что в index.html). tdDeltaRows = оркестратор (классы строк + вызовы tdDeltaRow).
const tdDeltaRow = (rowCls, label, valueHtml, deltaId, deltaTxtHtml, extra = '') =>
    '<div class="td-row ' + rowCls + '"><div class="td-row-l">' + label + '</div>'
    + valueHtml
    + '<span class="td-delta ' + deltaId.replace('td-d-', '') + '" id="' + deltaId + '">' + deltaTxtHtml + '</span>'
    + extra + '</div>';
function tdDeltaRows(food, d, hasTick) {
    const sign = (v) => (v > 0 ? '+' : '') + fmtTick(v);
    const cls = (v) => v < 0 ? 'neg' : (v > 0 ? 'pos' : '');
    const delta = (v) => !hasTick ? '' : (Math.abs(v) < CONFIG.EPSILON ? '' : sign(v));
    const net = food.netSurplus;
    // v3.18: net=0 — явный класс zero (серый, break-even); население Δ=0 — zero (не изменилось)
    const netCls = 'td-net ' + (net > 0 ? 'pos' : (net < 0 ? 'neg' : 'zero'));
    const pCls = 'td-people zero' + (d.people > 0 ? ' pos' : (d.people < 0 ? ' neg' : ''));
    const sciCls = 'td-sci' + (d.sci > 0 ? ' sci' : '');
    // v3.21: Δ — только дельты (🔬/👥); еда/потребление/net — чистые значения (Δ+0 = шум).
    const bar = (fillId) => '<div class="td-' + fillId + '-bar"><div class="td-' + fillId + '-fill" id="td-' + fillId + '-fill"></div></div>';
    return tdDeltaRow('td-head', '⏱ тик', '<div class="td-row-v" id="td-v-tick">#' + state.tick + '</div>', 'td-d-tick', delta(1))
        + tdDeltaRow('td-prod' + (hasTick ? ' pos' : ''), '🌾 добыча', '<div class="td-row-v" id="td-v-produced">' + fmtTick(food.produced) + '</div>', 'td-d-prod', '', bar('prod'))
        + tdDeltaRow('td-cons' + (hasTick ? ' neg' : ''), '🍽 потребление', '<div class="td-row-v" id="td-v-consumption">' + fmtTick(food.consumption) + '</div>', 'td-d-cons', '', bar('cons'))
        + tdDeltaRow(netCls, '🍞 net', '<div class="td-row-v" id="td-v-net">' + sign(net) + '</div>', 'td-d-net', '', bar('net'))
        // v7.4: sci-row sinkhronna so skeletom index.html (stavka-uzel ubran, mertvyi v6.8;
        // tdDeltaRows — tolko mirror dlya sim-testov)
        + tdDeltaRow(sciCls, '🔬 наука', '<div class="td-row-v td-v-dim" id="td-v-sci">' + Math.floor(state.science) + '</div>', 'td-d-sci', (hasTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '', bar('sci'))
        + tdDeltaRow(pCls, '👥 население', '<div class="td-row-v" id="td-v-people">' + state.people + '</div>', 'td-d-people', delta(d.people));
}

// v3.6 (B23): balans — gorizontalnaya liniya (tasks/feature-balance-line.md).
// Variant: ot consumption (centr = p = potreblenie) — bez sklada, ot proshlogo
// tika net, cap = wall (ne balans). Shkala 0 → 2×cons: centr = consumption,
// levее = gologod (krasnaya zona), pravee = surplus (zelyonaya, podsvечена).
// produced — marker (posle tika). Chislo: net (+N / -N / 0).
// UI-only, mat 1:1 (net/produced/consumption — computeFood, edinaya tochka).
function renderBalance(food) {
    const el = document.getElementById('balance');
    if (!el) throw new Error('renderBalance: нет #balance'); // v9.3: явный (CODING_RULES 12)
    const cons = food.consumption;
    const max = Math.max(2 * cons, food.produced, 1);
    const pct = (v) => Math.max(0, Math.min(100, (v / max) * 100));
    const net = food.netSurplus;
    const netCls = net > 0 ? 'pos' : (net < 0 ? 'neg' : '');
    el.innerHTML =
        '<div class="bl-scale">' +
        '<div class="bl-deficit" style="width:' + pct(cons) + '%"></div>' +
        '<div class="bl-surplus" style="left:' + pct(cons) + '%;width:' + (100 - pct(cons)) + '%"></div>' +
        '<div class="bl-center" style="left:' + pct(cons) + '%"></div>' +
        '<div class="bl-marker" style="left:' + pct(food.produced) + '%"></div>' +
        '</div>' +
        '<div class="bl-nums"><span>0</span><span class="bl-net ' + netCls + '">' +
        (net > 0 ? '+' : '') + fmtTick(net) + '</span><span>' + fmtTick(max) + '</span></div>';
}

// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food) {
    renderCorePeople();
    renderCoreResources(food);
}

// v7.0: renderCorePeople — население + Δ (v5.6) + труд (v1.7/v2.6)
function renderCorePeople() {
    document.getElementById('people').textContent = state.people;
    // v5.6 (global-UI): core-«Люди» — Δ за тик вперёд (tick-panel = детали, core = что произошло)
    const pdEl = document.getElementById('people-d');
    if (!pdEl) throw new Error('renderCorePeople: нет #people-d'); // v9.3: явный (CODING_RULES 12)
    const pd = state.people - lastTick.people;
    pdEl.textContent = (noTickRender || Math.abs(pd) < 1e-9) ? '' : (pd > 0 ? '+' : '') + pd;
    pdEl.className = 'st-delta' + (pd > 0 ? ' pos' : (pd < 0 ? ' neg' : ''));
    // v1.7 (B18): труд = p × eff (было: только eff)
    // v2.6 (B21): Эффективность = множитель (1.01), Человек-дни = p × eff (121.20).
    document.getElementById('labor').textContent = getLaborEff().toFixed(2);
    document.getElementById('labor-days').textContent = fmtTick(state.people * getLaborEff());
}

// v8.2: renderCoreResources — оркестратор (v7.0: 39 строк → 4 подфункции)
function renderCoreResources(food) {
    renderCoreScience();
    renderCoreRoles();
    renderCoreEquipment();
    renderCoreMeta();
}
// v8.2: renderCoreScience — наука (floor — дробная наука не читается)
function renderCoreScience() {
    document.getElementById('science').textContent = Math.floor(state.science);
}
// v8.2: renderCoreRoles — жрецы/дровосеки. Guards ОСОЗНАНЫ (v9.3): строки priests/woodworkers
// закомментированы в index.html (v1.8 B19: роли = доля труда в ползунках) — throw здесь бы
// ломал init на валидном HTML. Рендер только когда строки вернутся в скелет.
function renderCoreRoles() {
    const prsEl = document.getElementById('priests');
    if (prsEl) prsEl.textContent = state.priests;
    const wwEl = document.getElementById('woodworkers');
    if (wwEl) wwEl.textContent = state.woodWorkers;
}
// v8.2: renderCoreEquipment — оснащённость (v5.2 B24: eq = consumed/people, 0→100%)
function renderCoreEquipment() {
    const eq = stickConsumption() / Math.max(1, state.people);
    const eqPct = Math.min(100, Math.round(eq * 100));
    document.getElementById('stickTicks').textContent = eqPct + '%';
    const eqFill = document.getElementById('eq-fill');
    if (!eqFill) throw new Error('renderCoreEquipment: нет #eq-fill'); // v9.3: явный (CODING_RULES 12)
    eqFill.style.width = eqPct + '%';
}
// v8.2: renderCoreMeta — prestige/тик/версия (v0.66: версия из CONFIG.VERSION)
function renderCoreMeta() {
    const prEl = document.getElementById('prestige');
    if (!prEl) throw new Error('renderCoreMeta: нет #prestige'); // v9.3: явный (CODING_RULES 12)
    prEl.textContent = '×' + prestigeMult().toFixed(2) + ' (N=' + (state.prestige||0) + ')';
    const tickEl = document.getElementById('tick');
    if (!tickEl) throw new Error('renderCoreMeta: нет #tick');
    tickEl.textContent = state.tick;
    document.title = 'Society ' + CONFIG.VERSION;
    const verEl = document.getElementById('version');
    if (!verEl) throw new Error('renderCoreMeta: нет #version');
    verEl.textContent = 'Society ' + CONFIG.VERSION;
}
// v0.85: lastTick init — people из state (было 70 — первый тик после loadState показывал фейковую дельту при p!=70).
// v0.84: tick-delta — 2 строки (визуализация тика: чувствовать тик, ясно видеть
// что произошло). Строка 1 «произошло» — ДЕЛЬТЫ за последний тик (sci/люди/net):
// при медленной изначальной схеме дельта sci = 0.7, net = 0 — тик не читался
// (v0.80-0.83: каша из 6+ фрагментов, net дублировался, «за тик» = ставка).
// Строка 2 «темп» — СТАВКА (единые точки scienceRate/computeFood): сколько
// капает/тратится каждый тик: 🔬 sci · 🌾 добыча · 🍽 потребление · net · 🛠.
// updateUI() в КОНЦЕ gameTick — lastTick = snapshot предыдущего renderTickDelta,
// delta = изменение за тик. UI-only, состояние не сейвится.
let lastTick = { science: 0, people: state.people, net: 0, produced: 0, consumption: 0, tick: state.tick };
// v5.6 (global-UI): noTickRender — true vkul renderTickDelta bez tika (updateUI iz actions/init) —
// core-«Люди» Δ ne pisem (delta eshcho ot proshlogo tika, ne ot tebya).
// v2.1: snapshot() — единая точка snapshot (было дублирование в noTick/tick-ветках).
// v3.0: snapshot(food) — полные значения (net/produced/consumption — не 0):
// snapshot держит полные значения (дельты = изменение за тик); noTick = сигнал tick.
const snapshot = (food) => ({ science: state.science, people: state.people, net: food.netSurplus, produced: food.produced, consumption: food.consumption, tick: state.tick });
function renderTickDelta(food) {
    // v3.22 (B25): innerHTML перестройка УБРАНА — статичный скелет строк в index.html
    // (id td-v-*/td-d-*). Каждый тик меняется ТОЛЬКО textContent + классы строк.
    const noTick = state.tick === lastTick.tick;
    noTickRender = noTick; // v5.6: core-«Люди» Δ — tolko kogda tik proshel
    const d = { sci: state.science - lastTick.science, people: state.people - lastTick.people };
    const net = food.netSurplus;
    renderTickDeltaFood(food, d, noTick);
    renderTickDeltaScience(d, noTick);
    // v3.24 (B25-регрессия): td-v-people / td-d-people — СИБЛИНГИ в статичном скелете
    set('td-v-people', String(state.people));
    set('td-d-people', deltaTxt(d.people).replace(/^\s*/, ''));
    const dEl = document.getElementById('td-d-people');
    if (!dEl) throw new Error('renderTickDelta: нет #td-d-people'); // v9.3: явный (CODING_RULES 12)
    dEl.className = 'td-delta ' + (d.people > 0 ? 'pos' : (d.people < 0 ? 'neg' : ''));
    const stalled = !noTick && net <= 0 && d.people <= 0 && d.sci <= 0; // v4.7: tik proshel, no dvizheniya net
    const panelEl = document.getElementById('tick-panel');
    if (!panelEl) throw new Error('renderTickDelta: нет #tick-panel');
    panelEl.classList.toggle('td-stall', stalled);
    // v6.9: кассы строк (pos/neg/zero) — в renderTickDeltaPanel
    renderTickDeltaPanel(net, d, noTick);
    lastTick = snapshot(food); // snapshot для следующего тика
}

// v6.9: growthPerTick — единая точка growth (applyGrowth game.js: min(1%*p, net)) —
// дубль формулы в UI-баре убран (CODING_RULES: одна формула = одно место).
function growthPerTick(net) {
    return Math.max(0, Math.min(state.people * CONFIG.GROWTH_RATE, net));
}


const set = (id, txt) => { const e = document.getElementById(id); if (!e) throw new Error('set: нет #' + id); e.textContent = txt; }; // v9.3: явный (CODING_RULES 12)

// v6.9: строки еды — добыча/потребление/net + flow-полосы (prod/cons + net=growth).
function renderTickDeltaFood(food, noTick) {
    set('td-v-produced', fmtTick(food.produced));
    const prodD = food.produced - lastTick.produced;
    set('td-d-prod', (!noTick && Math.abs(prodD) > 1e-9) ? (prodD > 0 ? '+' : '') + fmtTick(prodD) : '');
    set('td-v-consumption', fmtTick(food.consumption));
    const consD = food.consumption - lastTick.consumption;
    set('td-d-cons', (!noTick && Math.abs(consD) > 1e-9) ? (consD > 0 ? '+' : '') + fmtTick(consD) : '');
    const net = food.netSurplus;
    set('td-v-net', (net > 0 ? '+' : '') + fmtTick(net));
    const netD = net - lastTick.net;
    set('td-d-net', (!noTick && Math.abs(netD) > 1e-9) ? (netD > 0 ? '+' : '') + fmtTick(netD) : '');
    // v6.1: flow-polozy — value / max(prod,cons) (dvizhenie tika vidno glazom)
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const prodBar = document.getElementById('td-prod-fill');
    if (!prodBar) throw new Error('renderTickDeltaFood: нет #td-prod-fill'); // v9.3: явный (CODING_RULES 12)
    prodBar.style.width = Math.max(0, Math.min(100, (food.produced / flowShare) * 100)) + '%';
    const consBar = document.getElementById('td-cons-fill');
    if (!consBar) throw new Error('renderTickDeltaFood: нет #td-cons-fill');
    consBar.style.width = Math.max(0, Math.min(100, (food.consumption / flowShare) * 100)) + '%';
    // v6.2: net-flow = GROWTH bar — growth = growthPerTick (v6.9: единая точка = applyGrowth)
    const share = Math.max(state.people * CONFIG.GROWTH_RATE, 1e-9);
    const netBar = document.getElementById('td-net-fill');
    if (!netBar) throw new Error('renderTickDeltaFood: нет #td-net-fill'); // v9.3: явный (CODING_RULES 12)
    netBar.style.width = Math.max(0, Math.min(100, (Math.max(0, Math.min(state.people * CONFIG.GROWTH_RATE, net)) / share) * 100)) + '%';
}

// v6.9: строка науки — value = сток (dim), td-d-sci = Δ за тик, sci-bar = Δ/rate.
function renderTickDeltaScience(d, noTick) {
    set('td-v-sci', String(Math.floor(state.science)));
    set('td-d-sci', (!noTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '');
    set('td-v-tick', '#' + state.tick);
    set('td-d-tick', !noTick ? '+1' : '');
    const tickD = document.getElementById('td-d-tick');
    if (!tickD) throw new Error('renderTickDeltaScience: нет #td-d-tick'); // v9.3: явный (CODING_RULES 12)
    tickD.className = 'td-delta ' + (noTick ? '' : 'pos');
    const rate = scienceRate();
    const sciBar = document.getElementById('td-sci-fill');
    if (!sciBar) throw new Error('renderTickDeltaScience: нет #td-sci-fill'); // v9.3: явный (CODING_RULES 12)
    sciBar.style.width = Math.max(0, Math.min(100, (Math.abs(d.sci) / Math.max(rate, 1e-9)) * 100)) + '%';
}

// v2.1: Δ за тик (только когда тик прошёл; 0 = пусто, не шум)
const deltaTxt = (v) => !noTickRender && Math.abs(v) > 1e-9 ? ' <span class="td-delta ' + (v < 0 ? 'neg' : 'pos') + '">' + (v > 0 ? '+' : '') + fmtTick(v) + '</span>' : '';

// v6.9: кассы строк (pos/neg/zero) + stall (тик прошёл, но движения нет).
function renderTickDeltaPanel(food, d, noTick) {
    const rowCls = (sel, cls) => { const r = document.querySelector(sel); if (!r) throw new Error('renderTickDeltaPanel: нет ' + sel); r.className = cls; }; // v9.3: явный (CODING_RULES 12)
    rowCls('#tick-delta .td-prod', 'td-row td-prod' + (!noTick ? ' pos' : ''));
    rowCls('#tick-delta .td-cons', 'td-row td-cons' + (!noTick ? ' neg' : ''));
    const net = food.netSurplus;
    rowCls('#tick-delta .td-net', 'td-row td-net ' + (net > 0 ? 'pos' : (net < 0 ? 'neg' : 'zero')));
    rowCls('#tick-delta .td-people', 'td-row ' + (d.people > 0 ? 'pos' : (d.people < 0 ? 'neg' : 'zero')));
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
    const foodPercent = Math.min(100, (state.people / foodCap) * 100);
    // v4.0 (B33): дерево-сегмент = consumption (доля max = people, ненакапливающийся)
    const woodPercent = Math.min(100 - foodPercent, (stickConsumption() / Math.max(1, state.people)) * 100);
    document.getElementById('donut').style.background =
        `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
    document.getElementById('donut-food').textContent = `${Math.floor(state.people)}/${Math.floor(foodCap)}`;
    document.getElementById('donut-wood').textContent = `${stickProduction()}/${stickConsumption()}`;
}

// Кнопки: disabled-состояния + текст цен (v0.32: целые цены, "макс" при max level)
// v7.1: renderButtons (53 строки) → 4 функции (таска refactor-buttons: 1 функция = 1 группа кнопок)
function renderButtons(foodCap) {
    renderButtonsLiteracy();
    renderButtonsTerritory(foodCap);
    renderButtonsPrestige();
    renderButtonsYield(foodCap);
}

function renderButtonsLiteracy() {
    const litMaxed = state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL;
    const btn = document.getElementById('btn-literacy');
    const costEl = document.getElementById('literacy-cost');
    btn.disabled = state.science < state.literacyCost || litMaxed;
    costEl.textContent = litMaxed
        ? 'максимальный уровень (+' + CONFIG.LITERACY_MAX_LEVEL + '% эффективности)'
        : `${Math.floor(state.literacyCost)} наука → +1% эффективности`; // v0.32: целая цена
}

function renderButtonsTerritory(foodCap) {
    const tBtn = document.getElementById('btn-territory');
    const tCost = document.getElementById('territory-cost');
    if (state.territoryLevel >= CONFIG.TERRITORY_MAX_LEVEL) {
        tBtn.disabled = true;
        tCost.textContent = 'максимальный уровень (' + (100 + CONFIG.TERRITORY_MAX_LEVEL * CONFIG.TERRITORY_STEP) + ' мест)';
    } else {
        const cost = territoryCost(state.territoryLevel);
        tBtn.disabled = state.science < cost;
        tCost.textContent = Math.floor(cost) + ' наука → ' + Math.floor(foodCap) + ' → ' + (Math.floor(foodCap) + CONFIG.TERRITORY_STEP) + ' мест'; // v0.37: +25 → CONFIG.TERRITORY_STEP
    }
}

// v0.72: prestige — кнопка активна при N>=1 (CC-style: прогноз, игрок решает сам)
function renderButtonsPrestige() {
    const pBtn = document.getElementById('btn-prestige');
    const pCost = document.getElementById('prestige-cost');
    const info = prestigeInfo();
    pBtn.disabled = !info.canPrestige;
    pCost.textContent = info.canPrestige
        ? Math.floor(state.runSci) + ' за run → +' + info.n + ' (×' + info.currentMult.toFixed(2) + ' → ×' + info.nextMult.toFixed(2) + (info.capped ? ' (макс)' : '') + ' навсегда)'
        : Math.floor(state.runSci) + '/' + PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
}

// Урожайность (v0.12)
function renderButtonsYield(foodCap) {
    const yBtn = document.getElementById('btn-yield');
    const yCost = document.getElementById('yield-cost');
    if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) {
        yBtn.disabled = true;
        yCost.textContent = 'максимальный уровень (+' + Math.round(CONFIG.YIELD_MAX_LEVEL * CONFIG.YIELD_STEP * 100) + '% ёмкости)';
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

function hintEta(next) {
    const sciRate = scienceRate();
    const rateStr = sciRate < 1 ? sciRate.toFixed(2) : Math.floor(sciRate);
    const eta = Math.ceil((next.cost - state.science) / sciRate);
    return '🔬 ' + next.name + ' через ~' + eta + ' тиков (' + Math.floor(state.science) + '/' + Math.floor(next.cost) + ') ' + rateStr + '/т';
}

// v8.3: renderHint разбит (37→12): 4 ветки = 4 функции (hintCapReached/hintReady/hintEta/hintMaxedAll).
function renderHint(foodCap) {
    const hintEl = document.getElementById('hint');
    if (!hintEl) throw new Error('renderHint: нет #hint'); // v9.3: явный (CODING_RULES 12)
    let hint = '';
    const next = nextTarget();
    if (next === null) {
        hint = state.people > foodCap && state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL
            ? hintCapReached(foodCap) : hintMaxedAll();
    } else {
        hint = state.science >= next.cost ? hintReady(next) : hintEta(next);
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
