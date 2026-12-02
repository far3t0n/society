// UI (v1.2). v1.2: ДУБЛЬ убран — tdRateRows (темп) показывал 🌾/🍽/🍞 ВТОРЫЙ раз
// (они уже в «произошло»): панель = 8 строк, 6 одинаковых. Панель = 5 строк:
// 🌾 добыча / 🍽 потребление / 🍞 net (значение тика) / 🔬 наука (Δ) / 👥 население (Δ).
// «Тепа» нет: ставки = само «произошло» (изначальная схема: добыча/потребление/net
// и капает наука — это и есть поток за тик). tdRateRows удалён. UI-only, математика 1:1.
// v0.99: «произошло» — каждая строка div.td-row (pulse мигает строкой). v0.99: темп — 🛠 СВОЯ строка.
// UI-only, математика 1:1.
// v0.55: cost-текст кнопки дерева — из CONFIG.STICK_EFF (был hardcoded в HTML)
// v0.90: «🔬 за тик» — отдельная стат-строка (дельта науки за тик, fmtSciDelta):
// tick-ветка = дельта, noTick-ветка = ставка (scienceRate). UI-only, математика 1:1.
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
    // v3.21: renderNet — мёртвый (net только в тик-панели, id="net" закомментирован)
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

// v0.90: fmtSciDelta — дельта науки за тик (⊕-значок, дробная: +0.70, +2).
// Единый формат для строки «🔬 за тик» и tick-delta row1.
function fmtSciDelta(d) {
    const v = Math.abs(d % 1) > 1e-9 ? d.toFixed(2) : String(Math.floor(d));
    return (d > 0 ? '+' : '') + v;
}
// v0.96: tdDeltaRows — «произошло» ПО СТРОКАМ (глобал-UI «ясно видеть что произошло»):
// 1 величина = 1 строка. v1.1: поток еды за тик — ЗНАЧЕНИЯ (🌾 добыча / 🍽 потребление /
// 🍞 net из computeFood, единая точка) + 🔬 наука (Δ за тик) + 👥 население (Δ за тик).
// v2.1: КАЖДАЯ строка — ЗНАЧЕНИЕ + Дельта за тик (span.td-delta): сколько еды добыли,
// сколько съели, сколько науки капнуло, выросло ли население — «что произошло» на виду.
// noTick-ветка (тика не было) — только значения (дельты не считаются). UI-only, математика 1:1.
function tdDeltaRows(food, d, hasTick) {
    const sign = (v) => (v > 0 ? '+' : '') + fmtTick(v);
    const cls = (v) => v < 0 ? 'neg' : (v > 0 ? 'pos' : '');
    const net = food.netSurplus;
    // v3.18: net=0 — явный класс zero (серый, break-even); население Δ=0 — zero (не изменилось)
    const netCls = net > 0 ? 'pos' : (net < 0 ? 'neg' : 'zero');
    const pCls = d.people > 0 ? 'pos' : (d.people < 0 ? 'neg' : 'zero');
    const sciCls = d.sci > 0 ? 'sci' : '';
    // v3.21: Δ — только дельты (🔬/👥); еда/потребление/net — чистые значения (Δ+0 = шум)
    // v2.1: delta(v) — Δ за тик в скобках (только когда тик прошёл; 0 = пусто, не шум)
    const delta = (v) => !hasTick ? '' : (Math.abs(v) < 1e-9 ? '' : ' <span class="td-delta ' + cls(v) + '">' + sign(v) + '</span>');
    // v2.0: 6 чистых строк по ТЗ (глобал-UI): добыча/потребление/net/наука/население/инструменты.
    // v3.14 (глобал-UI): тик = что произошло (добыча/потребление/net/🔬 за тик/население);
    // сток 🔬 + инструменты — на фоне (td-state, dim).
    // v5.7 (global-UI): VS stroki = chto proishlo za tik (🌾 +X / 🍽 -X / 🍞 net / 🔬 +X (stok dim) / 👥 +Δ).
    // noTick — potoch (znameniya tika, Δ net). UI-only, mat 1:1.
    const prodCls = hasTick ? 'pos' : '';
    const consCls = hasTick ? 'neg' : '';
    // v6.6 (global-UI): td-d-* = DELTA za tik (chto proishlo, vpered); value/stock = fon (dim).
    // DOM-skeleton sync (v3.24 B25): to zhe HTML, chto v index.html.
    return '<div class="td-row td-head"><div class="td-row-l">⏱ тик</div><div class="td-row-v" id="td-v-tick">#' + state.tick + '</div>' + delta(1) + '</div></div>'
        + '<div class="td-row td-prod ' + prodCls + '"><div class="td-row-l">🌾 добыча</div><div class="td-row-v" id="td-v-produced">' + fmtTick(food.produced) + '</div><span class="td-delta td-d-prod" id="td-d-prod"></span><div class="td-prod-bar"><div class="td-prod-fill" id="td-prod-fill"></div></div></div>'
        + '<div class="td-row td-cons ' + consCls + '"><div class="td-row-l">🍽 потребление</div><div class="td-row-v" id="td-v-consumption">' + fmtTick(food.consumption) + '</div><span class="td-delta td-d-cons" id="td-d-cons"></span><div class="td-cons-bar"><div class="td-cons-fill" id="td-cons-fill"></div></div></div>'
        + '<div class="td-row td-net ' + netCls + '"><div class="td-row-l">🍞 net</div><div class="td-row-v" id="td-v-net">' + (net > 0 ? '+' : '') + fmtTick(net) + '</div><span class="td-delta" id="td-d-net"></span><div class="td-net-bar"><div class="td-net-fill" id="td-net-fill"></div></div></div>'
        + '<div class="td-row td-sci ' + sciCls + '"><div class="td-row-l">🔬 наука</div><div class="td-row-v td-v-dim" id="td-v-sci">' + Math.floor(state.science) + '</div><span class="td-delta td-d-sci" id="td-d-sci">' + (hasTick && d.sci > 0 ? '+' + fmtTick(d.sci) : '') + '</span><span class="td-v-dim sci-per-tick" id="td-sci-per-tick">' + (hasTick ? '' : '+' + fmtTick(scienceRate())) + '</span></div>'
        + '<div class="td-row td-people ' + pCls + '" data-tdrow="people"><div class="td-row-l">👥 население</div><div class="td-row-v" id="td-v-people">' + state.people + '</div><span class="td-delta" id="td-d-people">' + delta(d.people).replace(/<span class=\"td-delta[^>]*>/, '').replace(/<\/span>/, '').replace(/^\s*/, '') + '</span></div>'
        // v4.2 (global-UI): 🔬 сток / 🛠 инструменты — УБРАНЫ из тик-панели (дубль core-статов: Наука / мут еда+палки)
        // + '<div class="td-row td-state"><div class="td-row-l">🔬 сток</div>...'
        // + '<div class="td-row td-state"><div class="td-row-l">🛠 инструменты</div>...';
}

// v3.6 (B23): balans — gorizontalnaya liniya (tasks/feature-balance-line.md).
// Variant: ot consumption (centr = p = potreblenie) — bez sklada, ot proshlogo
// tika net, cap = wall (ne balans). Shkala 0 → 2×cons: centr = consumption,
// levее = gologod (krasnaya zona), pravee = surplus (zelyonaya, podsvечена).
// produced — marker (posle tika). Chislo: net (+N / -N / 0).
// UI-only, mat 1:1 (net/produced/consumption — computeFood, edinaya tochka).
function renderBalance(food) {
    const el = document.getElementById('balance');
    if (!el) return;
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
    document.getElementById('people').textContent = state.people;
    // v5.6 (global-UI): core-«Люди» — Δ za tik poryadu (tick-panel = detali, core = chto proishlo)
    const pdEl = document.getElementById('people-d');
    if (pdEl) {
        const pd = state.people - lastTick.people;
        pdEl.textContent = (noTickRender || Math.abs(pd) < 1e-9) ? '' : (pd > 0 ? '+' : '') + pd;
        pdEl.className = 'st-delta' + (pd > 0 ? ' pos' : (pd < 0 ? ' neg' : ''));
    }
    // v1.7 (B18): труд = p x eff (было: только eff)
    // v2.6 (B21): Эффективность = множитель (1.01), Человеко-дни = p × eff (121.20).
    // Было смешано в одну строку (B21b).
    document.getElementById('labor').textContent = getLaborEff().toFixed(2);
    document.getElementById('labor-days').textContent = fmtTick(state.people * getLaborEff());
    // v3.20 (global-UI): core-статы добыча/потребление/net/инструменты закомментированы в HTML
    // (дубль тик-панели, мут еда+палки) — guards (getElementById → null, как v2.7 science-per-tick).
    // Единая точка computeFood(): тик-панель tdDeltaRows (сердце) + баланс-линия renderBalance.
    const prodEl = document.getElementById('produced');
    if (prodEl) prodEl.textContent = fmtTick(food.produced) + '/' + Math.floor(food.cap);
    const consEl = document.getElementById('consumption');
    if (consEl) consEl.textContent = fmtTick(food.consumption);
    const toolsEl = document.getElementById('tools');
    if (toolsEl) toolsEl.textContent = fmtTick(state.people * CONFIG.TOOL_CONSUMPTION_PER);
    document.getElementById('science').textContent = Math.floor(state.science);
    // v1.8 (B19): stroki Zhretsy/Drovoseki commented out in HTML (polzunki) — guard
    const prsEl = document.getElementById('priests');
    if (prsEl) prsEl.textContent = state.priests;
    const wwEl = document.getElementById('woodworkers');
    if (wwEl) wwEl.textContent = state.woodWorkers;
    // v5.2 (B24): оснащённость — сколько людей с орудием труда (0→100%).
    // v4.0 (B33): палки ненакапливающиеся (production/consumption, стока нет) —
    // строка «Палки» (prod/cons) → «Оснащённость»: eq = consumed/people, bar = eq-fill.
    const eq = stickConsumption() / Math.max(1, state.people);
    const eqPct = Math.min(100, Math.round(eq * 100));
    document.getElementById('stickTicks').textContent = eqPct + '%';
    const eqFill = document.getElementById('eq-fill');
    if (eqFill) eqFill.style.width = eqPct + '%';
    // v0.72: prestige — permanent multiplier (meta-loop)
    const prEl = document.getElementById('prestige');
    if (prEl) prEl.textContent = '×' + prestigeMult().toFixed(2) + ' (N=' + (state.prestige||0) + ')';
    document.getElementById('tick').textContent = state.tick;
    // v0.66: версия из CONFIG.VERSION (единая точка, было hardcoded в HTML — stale)
    document.title = 'Society ' + CONFIG.VERSION;
    const verEl = document.getElementById('version');
    if (verEl) verEl.textContent = 'Society ' + CONFIG.VERSION;
}

// v3.21 (global-UI): renderNet — мёртвый (id=net закомментирован в index.html v3.20).
// net = сердце тика — только в тик-панели (tdDeltaRows, td-net). Единая точка computeFood.
// function renderNet(food) {
//     const netEl = document.getElementById('net');
//     if (!netEl) return;
//     const net = food.netSurplus;
//     netEl.textContent = (net > 0 ? '+' : '') + fmtTick(net);
//     netEl.style.color = net < 0 ? '#ff4a4a' : (net > 0 ? '#4aff8a' : '#888');
// }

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
    // Дёрганье страницы / невозможность выделить текст при тике — устранено:
    // DOM-узлы строк живут, пересоздание innerHTML убивало selection.
    const noTick = state.tick === lastTick.tick;
    noTickRender = noTick; // v5.6: core-«Люди» Δ — tolko kogda tik proshel
    // v3.21: дельты — только sci/people (еда/потребление/net — чистые значения, Δ+0 = шум)
    const d = {
        sci: state.science - lastTick.science,
        people: state.people - lastTick.people
    };
    const net = food.netSurplus;
    // v3.18: net=0 — явный класс zero (серый, break-even); население Δ=0 — zero (не изменилось)
    const netCls = net > 0 ? 'pos' : (net < 0 ? 'neg' : 'zero');
    const pCls = d.people > 0 ? 'pos' : (d.people < 0 ? 'neg' : 'zero');
    // v4.7 (global-UI): stall — palka: tik proshel, no dvizheniya net (net<=0, lyudi ne vyrosli, sci ne kapnulo).
    // Bylo: net<=0 && d.people<=0 (sci vsegda kapet -> stall tolko pri smerti).
    const stalled = !noTick && net <= 0 && d.people <= 0 && d.sci <= 0;
    // v2.1: Δ за тик в скобках (только когда тик прошёл; 0 = пусто, не шум)
    const deltaTxt = (v) => !noTick && Math.abs(v) > 1e-9 ? ' <span class="td-delta ' + (v < 0 ? 'neg' : 'pos') + '">' + (v > 0 ? '+' : '') + fmtTick(v) + '</span>' : '';
    const set = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    // v5.0 (global-UI): sci-строка = «за тик» ВПЕРЁД (value = d.sci — сколько капнуло),
// сток — dim (td-v-sci-stock, паттерн td-state). science-per-tick — мёртв (HTML v2.7).
    const sCls = d.sci > 0 ? 'pos' : (d.sci < 0 ? 'neg' : '');
    // v5.5 (global-UI): sci-stroka — value = Δ za tik (skolko kapnulo, vpered) + stok dim (td-v-sci-stock).
    // v5.4: stok = value (1422 dominiruet, «+1.00» na fone ne chitalos). Pattern net: value = chto proishlo.
    // v6.6 (global-UI): sci — DELTA za tik VPRED (td-d-sci, chto kapnulo), stok = fon (dim).
    // Bylo v5.5: value = Δ v td-v-sci (v6.5: className td-row-v — sci-bar zhiv v stroke).
    // Teper' Δ v svoem span (pattern td-d-net/td-d-people), value/stock = kontekst.
    // v6.7 (global-UI): sci-row = паттерн v6.6 prod/cons — value = СТОК (фон, dim),
    // td-d-sci = Δ за тик (вперёд, «сколько капнуло»). td-v-sci-stock УБРАН (дубль value).
    // sci-bar (td-sci-bar absolute bottom:1px) живёт в СТРОКЕ .td-sci — td-v-sci =
    // td-row-v td-v-dim (фон), sci-bar не роняется. UI-only, мат 1:1.
    set('td-v-sci', String(Math.floor(state.science)));
    set('td-d-sci', (!noTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '');
    // v6.7: stavka (ed/lik) — vidna do pervogo tika (noTick: scienceRate), posle tika = D za tik
    set('td-sci-per-tick', noTick ? '+' + fmtTick(scienceRate()) : '');
    const sVal = document.getElementById('td-v-sci');
    // className = 'td-row-v td-v-dim' (фон); sci-row держит base-классы td-sci,
    // sci-bar живёт в строке (absolute bottom:1px) — не перезаписываем td-sci.
    if (sVal) sVal.className = 'td-row-v td-v-dim';
    // тик-ветка = дельта, noTick-ветка = ставка (scienceRate). UI-only, математика 1:1.
    // v5.3 (global-UI): tik-signal — "#N" + Δ+1 (chetny signal chto tik proshel; bylo chistoe chislo — statichnoe)
    set('td-v-tick', '#' + state.tick);
    set('td-d-tick', !noTick ? '+1' : '');
    const tickD = document.getElementById('td-d-tick');
    if (tickD) tickD.className = 'td-delta ' + (noTick ? '' : 'pos');
    // v5.7 (global-UI): stroki edy = chto proishlo za tik (🌾 +106.05 dobito / 🍽 -100 s'edeno) + kassy strok (pos/neg)
    // v6.6 (global-UI): prod/cons/sci — DELTA za tik VPRED (chto proishlo), value = fon (dim).
    // Pattern td-d-net v6.2 / td-d-people v6.3: delta v svoem span, pulse v moment tika.
    const prodD = food.produced - lastTick.produced;
    set('td-v-produced', fmtTick(food.produced));
    set('td-d-prod', (!noTick && Math.abs(prodD) > 1e-9) ? (prodD > 0 ? '+' : '') + fmtTick(prodD) : '');
    const consD = food.consumption - lastTick.consumption;
    set('td-v-consumption', fmtTick(food.consumption));
    set('td-d-cons', (!noTick && Math.abs(consD) > 1e-9) ? (consD > 0 ? '+' : '') + fmtTick(consD) : '');
    set('td-v-net', (net > 0 ? '+' : '') + fmtTick(net));
    // v6.2 (global-UI): net-delta — chto proishlo s net za tik (d = current - lastTick).
    // Bylo: chistoe znachenie (statichno: net ne menyaetsya bez upgrade). UI-only, mat 1:1.
    const netD = net - lastTick.net;
    set('td-d-net', (!noTick && Math.abs(netD) > 1e-9) ? (netD > 0 ? '+' : '') + fmtTick(netD) : '');
    // v6.1 (global-UI): flow-polozy dorycha/potreblenie — value / max(prod,cons)
    // (dvizhenie tika vidno glazom: kol'sko polnyh polos = kto bol'shij, otrel = chto
    // oshtalos' na rast). Pattern net-flow v5.9 / sci-flow v6.0. UI-only, mat 1:1.
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const prodBar = document.getElementById('td-prod-fill');
    if (prodBar) prodBar.style.width = Math.max(0, Math.min(100, (food.produced / flowShare) * 100)) + '%';
    const consBar = document.getElementById('td-cons-fill');
    if (consBar) consBar.style.width = Math.max(0, Math.min(100, (food.consumption / flowShare) * 100)) + '%';
    // v6.2 (global-UI): net-flow bar (v5.9: |net|/max(prod,cons) — убран: net-полоса
    // дублировала prod/cons-полосы; теперь = growth, см. ниже). UI-only, mat 1:1.
    const netBar = document.getElementById('td-net-fill');
    if (netBar) {
        // v6.2 (global-UI): net-flow = GROWTH bar — growth = min(1%*p, net), to zhe
        // chto applyGrowth (game.js, edinaia tochka). share = 1%*p (max growth pri p).
        // Pri net>=1%*p — 100% (rastut na maksimal'nom); pri net=0.7 (p=100) — 70%:
        // medlen'kaya iskhozhniai shema vidna glazom. UI-only, mat 1:1.
        const share = Math.max(state.people * CONFIG.GROWTH_RATE, 1e-9);
        netBar.style.width = Math.max(0, Math.min(100, (Math.max(0, Math.min(state.people * CONFIG.GROWTH_RATE, net)) / share) * 100)) + '%';
    }

    // v6.0 (global-UI): sci-flow — polosya = (D sci/lik) / scienceRate() (dolya nauki ot naseleniya;
    // zhretsy = nadbavka verkh rate — polosa ~100% pri p=100. Pattern net-flow v5.9. UI-only, mat 1:1.)
    const sciBar = document.getElementById('td-sci-fill');
    if (sciBar) {
        const rate = scienceRate();
        sciBar.style.width = Math.max(0, Math.min(100, (Math.abs(d.sci) / Math.max(rate, 1e-9)) * 100)) + '%';
    }
    // v5.7: kassy strok dobycha/potreblenie (pos/neg) — chto proishlo vidno tsvetom
    const prodRow = (typeof document.querySelector === 'function') ? document.querySelector('#tick-delta .td-prod') : null;
    if (prodRow) prodRow.className = 'td-row td-prod' + (!noTick ? ' pos' : '');
    const consRow = (typeof document.querySelector === 'function') ? document.querySelector('#tick-delta .td-cons') : null;
    if (consRow) consRow.className = 'td-row td-cons' + (!noTick ? ' neg' : '');
    // v3.24 (B25-регрессия): td-v-people / td-d-people — СИБЛИНГИ в статичном скелете (index.html).
    // Было: set(people + deltaTxt(...)) — в реальном DOM в td-v-people влезал экранированный
    // <span>-текст, Δ населения не рендерилось. Теперь: value и delta — в свои узлы, textContent.
    set('td-v-people', String(state.people));
    set('td-d-people', deltaTxt(d.people).replace(/^\s*/, ''));
    const dEl = document.getElementById('td-d-people');
    if (dEl) dEl.className = 'td-delta ' + (d.people > 0 ? 'pos' : (d.people < 0 ? 'neg' : ''));
    // v4.2: 🔬 сток / 🛠 инструменты — узлы закомментированы в HTML (дубль core) — guard
    // v4.2: 🔬 сток / 🛠 инструменты — узлы закомментированы в HTML (дубль core) — не рендерим
    // const sciStock = document.getElementById('td-v-sci-stock');
    // if (sciStock) sciStock.textContent = String(Math.floor(state.science));
    // const toolsTd = document.getElementById('td-v-tools');
    // v4.5 (global-UI): палка — тик прошёл, но движения нет (net<=0, люди не выросли) →
    // панель гаснет (.td-stall, opacity 0.55). Флеш/пульс работают как есть: тик
    // ЧУВСТВУЕТСЯ (вспышка), но видно, что движения нет. Класс уходит, когда тик дал движение.
    const panelEl = document.getElementById('tick-panel');
    if (panelEl && panelEl.classList && panelEl.classList.toggle) panelEl.classList.toggle('td-stall', stalled);

    // if (toolsTd) toolsTd.textContent = fmtTick(state.people * CONFIG.TOOL_CONSUMPTION_PER);
    // классы строк (pos/neg/zero) — без пересоздания узлов
    // v3.22: querySelector — guard (headless sim document без querySelector)
    const netRow = (typeof document.querySelector === 'function') ? document.querySelector('#tick-delta .td-net') : null;
    if (netRow) netRow.className = 'td-row td-net ' + netCls;
    const pRow = (typeof document.querySelector === 'function') ? document.querySelector('#tick-delta .td-people') : null;
    if (pRow) pRow.className = 'td-row ' + pCls;
    // v3.24 (B25-регрессия): innerHTML mirror в renderTickDelta УБРАН — render = ТОЛЬКО
    // textContent в td-v-*/td-d-* узлы статичного скелета (v3.22: DOM не пересоздаётся,
    // selection жив). Headless-тесты: tdDeltaRows() — чистая функция (тот же HTML, что
    // рендерится в браузер) — доступна через globalThis.__tdRows (factory, sim.js).
    // snapshot для следующего тика
    lastTick = snapshot(food);
}

// v0.13: панель логов (последние события)
function renderLog() {
    const logEl = document.getElementById('event-log');
    if (logEl) logEl.innerHTML = log.map(m => `<div>${m}</div>`).join('');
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
function renderButtons(foodCap) {
    const litMaxed = state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL;
    document.getElementById('btn-literacy').disabled = state.science < state.literacyCost || litMaxed;
    if (litMaxed) {
        document.getElementById('literacy-cost').textContent = 'максимальный уровень (+' + CONFIG.LITERACY_MAX_LEVEL + '% эффективности)';
    } else {
        document.getElementById('literacy-cost').textContent = `${Math.floor(state.literacyCost)} наука → +1% эффективности`; // v0.32: целая цена
    }
// v1.3 (B16): btn-priest/btn-wood/wood-cost убраны (заменят ползунки B18)

    // Территория
    const tBtn = document.getElementById('btn-territory');
    const tCost = document.getElementById('territory-cost');
    if (tBtn && tCost) {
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
    const pBtn = document.getElementById('btn-prestige');
    const pCost = document.getElementById('prestige-cost');
    if (pBtn && pCost) {
        const info = prestigeInfo();
        pBtn.disabled = !info.canPrestige;
        pCost.textContent = info.canPrestige
            ? Math.floor(state.runSci) + ' за run → +' + info.n + ' (×' + info.currentMult.toFixed(2) + ' → ×' + info.nextMult.toFixed(2) + (info.capped ? ' (макс)' : '') + ' навсегда)'
            : Math.floor(state.runSci) + '/' + PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
    }

    // Урожайность (v0.12)
    const yBtn = document.getElementById('btn-yield');
    const yCost = document.getElementById('yield-cost');
    if (yBtn && yCost) {
        if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) {
            yBtn.disabled = true;
            yCost.textContent = 'максимальный уровень (+' + Math.round(CONFIG.YIELD_MAX_LEVEL * CONFIG.YIELD_STEP * 100) + '% ёмкости)';
        } else {
            const cost = yieldCost(state.yieldLevel);
            yBtn.disabled = state.science < cost;
            yCost.textContent = Math.floor(cost) + ' наука → +' + Math.round(CONFIG.YIELD_STEP * 100) + '% ёмкости (' + Math.floor(foodCap) + ' → ' + Math.floor(foodCap * (1 + CONFIG.YIELD_STEP)) + ')'; // v0.32: целая цена; v2.2: +1% из CONFIG.YIELD_STEP
        }
    }
}

// v0.22: подсказка — science копится, но игрок не покупает.
// v0.28: три состояния: готова к покупке / ETA до покупки / пусто.
// v0.32: sciRate 2dp при <1; v0.41: actionable cue (🧙/🪵 при free>0);
// v0.46: wall-состояние (p>cap, territory не max → зовём на расширение).
function renderHint(foodCap) {
    const hintEl = document.getElementById('hint');
    if (!hintEl) return;
    let hint = '';
    // v0.68: nextTarget() — единая точка (было дублирование в renderHint).
    const next = nextTarget();
    if (next === null) {
        if (state.people > foodCap && state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL) {
            hint = '🧱 Деревня у упора: ' + Math.floor(state.people) + '/' + Math.floor(foodCap) + ' — расширь территорию ↑';
        } else {
            hint = '✅ Все апгрейды максимальны — деревня живёт сама';
        }
    } else {
        if (state.science >= next.cost) {
            hint = '💡 ' + next.name + ' готова к покупке';
        } else {
            const sciRate = scienceRate();
            const rateStr = sciRate < 1 ? sciRate.toFixed(2) : Math.floor(sciRate);
            const eta = Math.ceil((next.cost - state.science) / sciRate);
            // v1.3 (B16): roleCue убран — кнопок назначения нет (ползунки B18)
            const roleCue = '';
            hint = '🔬 ' + next.name + ' через ~' + eta + ' тиков (' + Math.floor(state.science) + '/' + Math.floor(next.cost) + ') '
                + rateStr + '/т' + roleCue;
        }
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
