// UI (v0.50). v0.55: cost-текст кнопки дерева — из CONFIG.STICK_EFF (был hardcoded в HTML)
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

// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food) {
    document.getElementById('people').textContent = state.people;
    document.getElementById('labor').textContent = getLaborEff(state.sticks > 0).toFixed(2);
    // v0.77: B8 — еда наглядно (глобал-UI): добыча / потребление / net — 3 строки,
    // единая точка computeFood(). «Всего» (ед./тик) убрано — это был мут еда+инструменты.
    document.getElementById('produced').textContent = Math.floor(food.produced) + ' еда/тик';
    document.getElementById('consumption').textContent = food.consumption + ' еда/тик';
    document.getElementById('tools').textContent = Math.floor(state.people * CONFIG.TOOL_CONSUMPTION_PER) + ' инструментов/тик';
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
    const net = Math.floor(food.netSurplus);
    netEl.textContent = (net > 0 ? '+' : '') + net;
    netEl.style.color = net < 0 ? '#ff4a4a' : (net > 0 ? '#4aff8a' : '#888');
}

// v0.80: tick-delta — «последний тик» (визуализация тика: читаемая строка событий).
// v0.81: + «за тик» (наука/ед на тик) — при изначальной схеме (sci 1%, рост floor(net×0.01))
// дельта 1-го тика = 0/0 — тик не читался. «За тик» = scienceRate() (единая точка
// с game.js/hint) + netSurplus (food) — статика, честна при медленной схеме.
// updateUI() вызывается в КОНЦЕ gameTick — lastTick = snapshot предыдущего updateUI,
// delta = изменение за последний тик. UI-only, состояние не сейвится.
let lastTick = { science: 0, people: 70 };
function renderTickDelta(food) {
    const dSci = state.science - lastTick.science;
    const dPeople = state.people - lastTick.people;
    const parts = [];
    // Наука за тик (всегда, 1 dp при <1)
    parts.push({ cls: '', txt: '🔬 +' + (dSci < 1 ? dSci.toFixed(1) : Math.floor(dSci)) + ' sci' });
    // Население за тик: выросло/умерло/не изменилось
    if (dPeople > 0) parts.push({ cls: 'pos', txt: '👶 +' + dPeople });
    else if (dPeople < 0) parts.push({ cls: 'neg', txt: '💀 ' + dPeople });
    else parts.push({ cls: '', txt: '👥 ' + state.people });
    // Net за тик (статика: сколько еды уходит на рост в этот тик)
    const net = Math.floor(food.netSurplus);
    parts.push({ cls: net > 0 ? 'pos' : (net < 0 ? 'neg' : ''), txt: '🍞 net ' + (net > 0 ? '+' : '') + net });
    // v0.81: «за тик» — наука и еда на тик (изначальная схема: медленно, дельта 1-го
    // тика = 0/0 — тик не «виделся»). Единая точка: scienceRate() (game.js + hint),
    // netSurplus (food) — статика, честна при медленной схеме. UI-only.
    // v0.82: + добыча/потребление (food.produced/food.consumption — та же data, что в
    // строках Добыча/Потребление выше; единая точка computeFood). Глобал-UI: видеть всю еду за тик.
    // v0.83: + 🛠 инструменты (p×0.25 — та же ставка, что в строке «Инструменты»; единая точка CONFIG)
    const sr = scienceRate();
    const tools = Math.floor(state.people * CONFIG.TOOL_CONSUMPTION_PER);
    parts.push({ cls: '', txt: '⏱ за тик: 🔬 ' + (sr < 1 ? sr.toFixed(2) : Math.floor(sr)) + ' · 🌾 ' + Math.floor(food.produced) + ' · 🍽 ' + Math.floor(food.consumption) + ' · 🛠 ' + tools + ' · net ' + (net > 0 ? '+' : '') + net });
    const el = document.getElementById('tick-delta');
    if (el) {
        el.innerHTML = parts.map(p => '<span class="' + p.cls + '">' + p.txt + '</span>').join('<span class="td-sep">·</span>');
    }
    // snapshot для следующего тика
    lastTick = { science: state.science, people: state.people };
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
