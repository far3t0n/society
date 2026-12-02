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
    const food = computeFood(state.sticks > 0);
    renderCore(food);
    renderNet(food);
    renderLog();
    renderTickDelta(food);
    renderDonut(food.cap);
    renderButtons(food.cap);
    renderSliders(); // v1.8 (B19): polzunki truda (eda/derevo/nauka)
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
// Было v1.0: Δnet/Δдобыча/Δпотребление = дельты СТАВОК — в стабильной деревне 0/0/0,
// не читалось как «что произошло за тик». UI-only, математика 1:1.
function tdDeltaRows(food, dSci, dPeople) {
    const sign = (v) => (v > 0 ? '+' : '') + fmtTick(v);
    const cls = (v) => v < 0 ? 'neg' : (v > 0 ? 'pos' : '');
    const net = food.netSurplus;
    // v0.99: каждая строка = div.td-row (pulse мигает строкой). v1.0: 2 колонки.
    const pCls = dPeople > 0 ? 'pos' : (dPeople < 0 ? 'neg' : '');
    // v1.5: 🔬 наука — класс sci (pulse не сбрасывает цвет); + 🛠 инструменты (изначальная схема: 1/4 чел/тик)
    const sciCls = dSci > 0 ? 'sci' : '';
    // v1.7 (B18): 🧑‍🌾 труд = p x eff — полоса (зелёный = еда, серый = свободно) + подпись
    const labor = state.people * food.eff;
    const laborUsed = Math.min(labor, food.cap);
    const laborFree = Math.max(0, labor - food.cap);
    const lPct = Math.min(100, (laborUsed / Math.max(1, food.cap)) * 100);
    const lW = '<div class="td-lab-w"><div class="td-lab-used" style="width:' + lPct.toFixed(1) + '%"></div></div>';
    const lFree = laborFree > 0 ? ' · ' + fmtTick(laborFree) + ' свободно' : '';
    const lRow = '<div class="td-row"><div class="td-row-l">' + '🧑‍🌾' + ' труд</div><div class="td-row-v">' + fmtTick(labor) + ' <span class="td-lab-dim">(' + state.people + ' × ' + food.eff.toFixed(2) + lFree + ')</span>' + lW + '</div></div>';
    return lRow + '<div class="td-row"><div class="td-row-l">🌾 добыча</div><div class="td-row-v">' + fmtTick(food.produced) + '</div></div>'
        + '<div class="td-row"><div class="td-row-l">🍽 потребление</div><div class="td-row-v">' + fmtTick(food.consumption) + '</div></div>'
        + '<div class="td-row ' + cls(net) + '"><div class="td-row-l">🍞 net</div><div class="td-row-v">' + (net > 0 ? '+' : '') + fmtTick(net) + '</div></div>'
        + '<div class="td-row ' + sciCls + '"><div class="td-row-l">🔬 наука</div><div class="td-row-v">' + sign(dSci) + '</div></div>'
        + '<div class="td-row ' + pCls + '"><div class="td-row-l">👥 население</div><div class="td-row-v">' + sign(dPeople) + '</div></div>'
        + '<div class="td-row"><div class="td-row-l">🛠 инструменты</div><div class="td-row-v">' + fmtTick(state.people * CONFIG.TOOL_CONSUMPTION_PER) + '</div></div>';
}

// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food) {
    document.getElementById('people').textContent = state.people;
    // v1.7 (B18): труд = p x eff (было: только eff)
    document.getElementById('labor').textContent = state.people + ' × ' + getLaborEff(state.sticks > 0).toFixed(2) + ' = ' + fmtTick(state.people * getLaborEff(state.sticks > 0));
    // v0.77: B8 — еда наглядно (глобал-UI): добыча / потребление / net — 3 строки,
    // единая точка computeFood(). «Всего» (ед./тик) убрано — это был мут еда+инструменты.
    document.getElementById('produced').textContent = fmtTick(food.produced) + '/' + Math.floor(food.cap);
    document.getElementById('consumption').textContent = fmtTick(food.consumption);
    document.getElementById('tools').textContent = fmtTick(state.people * CONFIG.TOOL_CONSUMPTION_PER);
    document.getElementById('science').textContent = Math.floor(state.science);
    // v1.8 (B19): stroki Zhretsy/Drovoseki commented out in HTML (polzunki) — guard
    const prsEl = document.getElementById('priests');
    if (prsEl) prsEl.textContent = state.priests;
    const wwEl = document.getElementById('woodworkers');
    if (wwEl) wwEl.textContent = state.woodWorkers;
    document.getElementById('stickTicks').textContent = Math.floor(state.sticks) + '/' + stickCap();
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
        const sr0 = scienceRate();
        const el0 = document.getElementById('tick-delta');
        // v0.90: «🔬 за тик» = ставка (тика не было — дельты не считаются)
        const spt0 = document.getElementById('science-per-tick');
        if (spt0) spt0.textContent = fmtSciDelta(sr0);
        // v1.2: панель = «произошло» (5 строк); темп-дубль удалён
        if (el0) el0.innerHTML = tdDeltaRows(food, 0, 0);
        // v0.86: snapshot и здесь — иначе next render посчитает дельту от старого lastTick
        // (смена state без тика: people/science другие → фейковая дельта)
        lastTick = { science: state.science, people: state.people, net: food.netSurplus, produced: food.produced, consumption: food.consumption, tick: state.tick };
        return;
    }
    const dPeople = state.people - lastTick.people;
    // v1.1: Δnet/Δдобыча/Δпотребление убраны — значения тика видны в «произошло»
    // (tdDeltaRows: food из computeFood, единая точка), дельты ставок = шум.
    // v0.90: «🔬 за тик» = дельта науки за тик (snapshot в начале renderCore — дельта к прошлому)
    const spt1 = document.getElementById('science-per-tick');
    if (spt1) spt1.textContent = fmtSciDelta(dSci);
    const el = document.getElementById('tick-delta');
    if (el) {
        // v1.2: «произошло» = поток за тик (5 строк, единая точка computeFood/sci)
        el.innerHTML = tdDeltaRows(food, dSci, dPeople);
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
            // v1.3 (B16): roleCue убран — кнопок назначения нет (ползунки B18)
            const roleCue = '';
            hint = '🔬 ' + next.name + ' через ~' + eta + ' тиков (' + Math.floor(state.science) + '/' + Math.floor(next.cost) + ') '
                + rateStr + '/т' + roleCue;
        }
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
