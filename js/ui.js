// UI (v0.99). v0.99: «произошло» — каждая строка div.td-row (👥 население был span внутри td-delta —
// pulse не мигал: только строки с td-row). v0.99: темп — 🛠 инструменты СВОЯ строка (было через · с наукой).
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
    const food = computeFood(state.sticks > 0);
    renderCore(food);
    renderNet(food);
    renderLog();
    renderTickDelta(food);
    renderDonut(food.cap);
    renderButtons(food.cap);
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
// v0.95: tdRateRows — темп за тик ПО СТРОКАМ (глобал-UI «ясно видеть что произошло»):
// добыча / потребление / net / наука / инструменты. Каждый — своя строка с меткой
// (было: каша «⏱ 🔬 x · 🌾 y · 🍽 z · net n · 🛠 t» в одну строку).
// UI-only, математика 1:1. dim = мелкая (tick-ветка: под «произошло»).
// v1.0: строка = одна величина, 2 колонки: td-row-l (метка, слева) + td-row-v (значение,
// справа, flex space-between). Было: метка внутри значения одной строкой.
// Pulse мигает СТРОКОЙ (.td-row, контейнер) — td-row-l наследует animation (index.html).
function tdRateRows(food, sr, tools, dim) {
    const net = food.netSurplus;
    const cls = dim ? 'td-rate-dim' : 'td-rate';
    const netCls = net < 0 ? 'neg' : (net > 0 ? 'pos' : '');
    // v0.97: каждая строка = td-row — pulse мигает строкой.
    // v0.99: каждая величина — СВОЯ строка (было каша через ·).
    // v1.0: td-row-l = левая колонка (метка), td-row = строка (space-between).
    return '<div class="' + cls + ' td-row"><div class="td-row-l">🌾 добыча</div><div class="td-row-v">' + fmtTick(food.produced) + '</div></div>'
        + '<div class="' + cls + ' td-row"><div class="td-row-l">🍽 потребление</div><div class="td-row-v">' + fmtTick(food.consumption) + '</div></div>'
        + '<div class="' + cls + ' td-row"><div class="td-row-l">🍞 net</div><div class="td-row-v ' + netCls + '">' + (net > 0 ? '+' : '') + fmtTick(net) + '</div></div>'
        + '<div class="' + cls + ' td-row"><div class="td-row-l">🔬 наука</div><div class="td-row-v">' + fmtSciDelta(sr) + '</div></div>'
        + '<div class="' + cls + ' td-row"><div class="td-row-l">🛠 инструменты</div><div class="td-row-v">' + fmtTick(tools) + '</div></div>';
}

// v0.96: tdDeltaRows — «произошло» ПО СТРОКАМ (глобал-UI «ясно видеть что произошло»):
// 1 величина = 1 строка: 🔬 наука / 👥 население / 🍞 net / 🌾 добыча / 🍽 потребление.
// Было v0.95: td-row1 — каша «🔬 x · 👥 y · 🍞 z» в одну строку через · — не читалось.
// Δ = изменение за последний тик (snapshot lastTick); net/добыча/потребление — ставки
// (state не хранит — дельты = изменение ставки за тик). UI-only, математика 1:1.
function tdDeltaRows(food, dSci, dPeople, dNet, dProd, dCons) {
    const sign = (v) => (v > 0 ? '+' : '') + fmtTick(v);
    const cls = (v) => v < 0 ? 'neg' : (v > 0 ? 'pos' : '');
    // v0.99: каждая строка = div.td-row (pulse мигает строкой; было: span внутри td-delta —
    // строка не мигала в момент тика). v1.0: 2 колонки — метка слева (td-row-l), значение справа.
    const pCls = dPeople > 0 ? 'pos' : (dPeople < 0 ? 'neg' : '');
    return '<div class="td-delta">'
        + '<div class="td-row"><div class="td-row-l">🔬 наука</div><div class="td-row-v">' + sign(dSci) + '</div></div>'
        + '<div class="td-row ' + pCls + '"><div class="td-row-l">👥 население</div><div class="td-row-v">' + sign(dPeople) + '</div></div>'
        + '<div class="td-row ' + cls(dNet) + '"><div class="td-row-l">🍞 net</div><div class="td-row-v">' + sign(dNet) + '</div></div>'
        + '</div>';
    // v0.97: Δдобыча/Δпотребление убраны — ставки видны в темпе ниже (дублирование;
    // дельта стабильной деревни = 0 — шум). Произошло: наука/население/net.
}

// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food) {
    document.getElementById('people').textContent = state.people;
    document.getElementById('labor').textContent = getLaborEff(state.sticks > 0).toFixed(2);
    // v0.77: B8 — еда наглядно (глобал-UI): добыча / потребление / net — 3 строки,
    // единая точка computeFood(). «Всего» (ед./тик) убрано — это был мут еда+инструменты.
    document.getElementById('produced').textContent = fmtTick(food.produced) + '/' + Math.floor(food.cap) + ' еда/тик (cap)';
    document.getElementById('consumption').textContent = fmtTick(food.consumption) + ' еда/тик';
    document.getElementById('tools').textContent = fmtTick(state.people * CONFIG.TOOL_CONSUMPTION_PER) + ' инструментов/тик';
    document.getElementById('science').textContent = Math.floor(state.science);
    document.getElementById('free').textContent = getFree();
    document.getElementById('priests').textContent = state.priests;
    document.getElementById('woodworkers').textContent = state.woodWorkers;
    document.getElementById('stickTicks').textContent = Math.floor(state.sticks) + '/' + stickCap();
    const elEl = document.getElementById('elders');
    if (elEl) elEl.textContent = elderCount() + ' (+' + Math.min(elderCount(), CONFIG.ELDER_SCI) + ' sci/тик)';
    // v0.72: prestige — permanent multiplier (meta-loop)
    const prEl = document.getElementById('prestige');
    if (prEl) prEl.textContent = '×' + prestigeMult().toFixed(2) + ' (N=' + (state.prestige||0) + ')';
    document.getElementById('tick').textContent = state.tick;
    // v0.66: версия из CONFIG.VERSION (единая точка, было hardcoded в HTML — stale)
    document.title = 'Society ' + CONFIG.VERSION;
    const verEl = document.getElementById('version');
    if (verEl) verEl.textContent = 'Society ' + CONFIG.VERSION;
}

// v0.33: net = prod - cons (сколько еды реально идёт на рост, 0 = break-even).
// Gross surplus (от eff) выше — не равен росту; net<0 = голод/потери.
function renderNet(food) {
    const netEl = document.getElementById('net');
    if (!netEl) return;
    // v0.89: net — дробный (0.7/тик не читался в floor: было 0)
    const net = food.netSurplus;
    netEl.textContent = (net > 0 ? '+' : '') + fmtTick(net);
    netEl.style.color = net < 0 ? '#ff4a4a' : (net > 0 ? '#4aff8a' : '#888');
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
function renderTickDelta(food) {
    const dSci = state.science - lastTick.science;
    // v0.86: tick не прошёл (первый render / действия игрока) — без фальшивых «произошло»:
    // строка 1 = темп (ставка), тик-бар бежит, следующий тик даст настоящие дельты.
    // v0.86: нет прошедшего тика (init / действия игрока) — и люди/наука не менялись.
    // (state.tick равен, но people/science другие = state сменился, не тик — дельты считаются)
    const noTick = state.tick === lastTick.tick
        && state.people === lastTick.people && state.science === lastTick.science;
    if (noTick) {
        // v0.89: дробные значения (fmtTick) — изначальная схема медленная,
        // 0.7/тик не читался в floor
        const net0 = food.netSurplus;
        const sr0 = scienceRate();
        const tools0 = state.people * CONFIG.TOOL_CONSUMPTION_PER;
        const el0 = document.getElementById('tick-delta');
        // v0.90: «🔬 за тик» = ставка (тика не было — дельты не считаются)
        const spt0 = document.getElementById('science-per-tick');
        if (spt0) spt0.textContent = fmtSciDelta(sr0);
        // v0.95: темп — по строкам (глобал-UI: не каша через ·)
        if (el0) el0.innerHTML = tdRateRows(food, sr0, tools0);
        // v0.86: snapshot и здесь — иначе next render посчитает дельту от старого lastTick
        // (смена state без тика: people/science другие → фейковая дельта)
        lastTick = { science: state.science, people: state.people, net: food.netSurplus, produced: food.produced, consumption: food.consumption, tick: state.tick };
        return;
    }
    const dPeople = state.people - lastTick.people;
    // v0.89: Δnet — дробная дельта (net 0→0.7 = +0.70/тик, не 0 в floor)
    const dNet = food.netSurplus - lastTick.net;
    // v0.96: Δдобыча / Δпотребление — изменение ставок за тик (state не хранит —
    // snapshot lastTick). Стабильная деревня: 0; апгрейд/рост: +X видно в «произошло».
    const dProd = food.produced - lastTick.produced;
    const dCons = food.consumption - lastTick.consumption;
    // v0.90: «🔬 за тик» = дельта науки за тик (snapshot в начале renderCore — дельта к прошлому)
    const spt1 = document.getElementById('science-per-tick');
    if (spt1) spt1.textContent = fmtSciDelta(dSci);
    const el = document.getElementById('tick-delta');
    if (el) {
        // v0.96: «произошло» — по строкам (1 величина = 1 строка с Δ),
        // было v0.95: td-row1 — каша через · (глобал-UI «ясно видеть что произошло»)
        // Строка 2 (v0.95): темп — по строкам (единая точка scienceRate/computeFood)
        const sr = scienceRate();
        const tools = state.people * CONFIG.TOOL_CONSUMPTION_PER;
        el.innerHTML = tdDeltaRows(food, dSci, dPeople, dNet, dProd, dCons)
            + tdRateRows(food, sr, tools, true);
    }
    // snapshot для следующего тика (v0.86: + tick — без тика дельты не считаются, только темп)
    if (!noTick) lastTick = { science: state.science, people: state.people, net: food.netSurplus, produced: food.produced, consumption: food.consumption, tick: state.tick };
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
    const woodPercent = Math.min(100 - foodPercent, (state.sticks / Math.max(1, stickCap())) * 100);
    document.getElementById('donut').style.background =
        `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
    document.getElementById('donut-food').textContent = `${Math.floor(state.people)}/${Math.floor(foodCap)}`;
    document.getElementById('donut-wood').textContent = `${Math.floor(state.sticks)}/${stickCap()}`;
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
    document.getElementById('btn-priest').disabled = getFree() < 1;
    document.getElementById('btn-wood').disabled = getFree() < 1;
    const wc = document.getElementById('wood-cost');
    if (wc) wc.textContent = '1 свободный → 1 палка/тик (сток даёт +' + CONFIG.STICK_EFF.toFixed(1) + ' к еде)';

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
            yCost.textContent = 'максимальный уровень (+' + (CONFIG.YIELD_MAX_LEVEL * 2) + '% ёмкости)';
        } else {
            const cost = yieldCost(state.yieldLevel);
            yBtn.disabled = state.science < cost;
            yCost.textContent = Math.floor(cost) + ' наука → +' + (2) + '% ёмкости (' + Math.floor(foodCap) + ' → ' + Math.floor(foodCap * (1 + CONFIG.YIELD_STEP)) + ')'; // v0.32: целая цена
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
            const roleCue = getFree() > 0
                ? (state.woodWorkers === 0 && state.sticks > 0
                    ? ' · 🪵 дровосек (палки сгорают)'
                    : ' · 🧙 жрец ускорит')
                : '';
            hint = '🔬 ' + next.name + ' через ~' + eta + ' тиков (' + Math.floor(state.science) + '/' + Math.floor(next.cost) + ') '
                + rateStr + '/т' + roleCue;
        }
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
