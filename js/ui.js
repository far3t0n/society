// UI (v0.33)
// v0.33: net surplus в UI (prod - cons) — gross surplus не показывал,
// сколько еды реально идёт на рост (research: баланс 10 мин). net<0 — красный.
// v0.32: progress-видимость (research idle-design: CC-style bar): все цены/наука —
// целые (Math.floor), sciRate 2dp при <1 (late: rate 0.4 → ETA 250 тиков, не 250.0),
// "макс" когда все sinks maxed (hint молчал — игрок не понимал почему).
// v0.28: hint — два состояния: готова к покупке / ETA до покупки (research idle-design: progress-видимость, CC-style bar).
// v0.22: surplus — через computeFood() (единая точка, синхронно с game.js).
// v0.22: подсказка — science >= min(cost) → подсвечивать (v0.24: всегда, не только при нет-росте).
function updateUI() {
    const laborEff = getLaborEff(state.sticks > 0);
    const free = getFree();
    const food = computeFood(state.sticks > 0);
    const foodCap = food.cap;
    const consumption = food.consumption;
    const toolConsumption = Math.floor(state.people * CONFIG.TOOL_CONSUMPTION_PER);

    document.getElementById('people').textContent = state.people;
    document.getElementById('labor').textContent = laborEff.toFixed(2);
    // v0.48: плашка потребления наглядная (глобал-UI): единицы + суммарная строка.
    // Было: голые числа без единиц (игрок не видел, что еда+инструменты — разные ресурсы).
    document.getElementById('consumption').textContent = consumption + ' еда/тик';
    document.getElementById('tools').textContent = toolConsumption + ' инструментов/тик';
    const totalEl = document.getElementById('total-consumption');
    if (totalEl) totalEl.textContent = (consumption + toolConsumption) + ' ед./тик';
    document.getElementById('science').textContent = Math.floor(state.science);
    document.getElementById('free').textContent = free;
    document.getElementById('priests').textContent = state.priests;
    document.getElementById('woodworkers').textContent = state.woodWorkers;
    document.getElementById('stickTicks').textContent = Math.floor(state.sticks) + '/' + stickCap();
    document.getElementById('tick').textContent = state.tick;
    // v0.22: surplus — синхронно с game.js (computeFood, gross surplus)
    const sEl = document.getElementById('surplus');
    if (sEl) sEl.textContent = Math.floor(food.surplus);
    // v0.33: net = prod - cons (сколько еды реально идёт на рост, 0 = break-even).
    // Gross surplus (от eff) выше — не равен росту; net<0 = голод/потери.
    const netEl = document.getElementById('net');
    if (netEl) {
        const net = Math.floor(food.netSurplus);
        netEl.textContent = (net > 0 ? '+' : '') + net;
        netEl.style.color = net < 0 ? '#ff4a4a' : (net > 0 ? '#4aff8a' : '#888');
    }

    // v0.13: панель логов (последние события)
    const logEl = document.getElementById('event-log');
    if (logEl) logEl.innerHTML = log.map(m => `<div>${m}</div>`).join('');

    // Donut: еда/палки (доля ёмкости)
    // v0.38: фикс (UI-глобал): clamp-ы ломали monotonic-инвариант conic-gradient —
    // при p >= cap (p/cap >= 2) foodPercent = 50, woodPercent = min(50, 50-50)=0,
    // и 2-й сегмент рисовался "100% → 50%" (обратная дуга, валиден только в FF).
    // Сейчас: доля от 100% (не 50), сегменты монотонны всегда.
    const foodPercent = Math.min(100, (state.people / foodCap) * 100);
    const woodPercent = Math.min(100 - foodPercent, (state.sticks / Math.max(1, stickCap())) * 100);
    document.getElementById('donut').style.background =
        `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
    document.getElementById('donut-food').textContent = `${Math.floor(state.people)}/${Math.floor(foodCap)}`;
    document.getElementById('donut-wood').textContent = `${Math.floor(state.sticks)}/${stickCap()}`;

    // Кнопки
    const litMaxed = state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL;
    document.getElementById('btn-literacy').disabled = state.science < state.literacyCost || litMaxed;
    if (litMaxed) {
        document.getElementById('literacy-cost').textContent = 'максимальный уровень (+' + CONFIG.LITERACY_MAX_LEVEL + '% эффективности)';
    } else {
        document.getElementById('literacy-cost').textContent = `${Math.floor(state.literacyCost)} наука → +1% эффективности`; // v0.32: целая цена
    }
    document.getElementById('btn-priest').disabled = free < 1;
    document.getElementById('btn-wood').disabled = free < 1;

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
            tCost.textContent = Math.floor(cost) + ' наука → ' + Math.floor(foodCap) + ' → ' + (Math.floor(foodCap) + CONFIG.TERRITORY_STEP) + ' мест'; // v0.37: +25 → CONFIG.TERRITORY_STEP (было хардкод, v0.36: константы в конфиг) // v0.32: целая цена
        }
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

    // v0.22: подсказка — science копится, но игрок не покупает.
    // v0.28: три состояния: готова к покупке / ETA до покупки / пусто.
    // (v0.24: hint молчал, когда наука копится до ближайшей цены — "ждать 8 минут")
    const hintEl = document.getElementById('hint');
    if (hintEl) {
        let hint = '';
        // Ближайшие цели: science-sinks (купить) + роль жреца (ускорить науку)
        const options = [];
        if (!litMaxed) options.push({ name: '📚 грамотность', cost: state.literacyCost });
        if (state.yieldLevel < CONFIG.YIELD_MAX_LEVEL) {
            options.push({ name: '🌾 урожайность', cost: yieldCost(state.yieldLevel) });
        }
        if (state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL) {
            options.push({ name: '🌍 территория', cost: territoryCost(state.territoryLevel) });
        }
        options.sort((a, b) => a.cost - b.cost);
        if (options.length === 0) {
            // v0.32: все sinks maxed — hint молчал (игрок не понимал почему)
            // v0.46: + wall-состояние (research surplus-cap-wall-v0.45.md): p > cap —
            // рост невозможен (net=0), следующий шаг = territory (кнопка выше, цена).
            if (state.people > foodCap && state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL) {
                hint = '🧱 Деревня у упора: ' + Math.floor(state.people) + '/' + Math.floor(foodCap) + ' — расширь территорию ↑';
            } else {
                hint = '✅ Все апгрейды максимальны — деревня живёт сама';
            }
        } else {
            const next = options[0];
            if (state.science >= next.cost) {
                hint = '💡 ' + next.name + ' готова к покупке';
            } else {
                // v0.28: ETA — сколько тиков до ближайшей покупки (science-поток сейчас)
                // v0.32: sciRate 2dp при <1 (late: 0.4 → ETA 250, не 250.000); цена целая
                const sciRate = scienceRate();
                const rateStr = sciRate < 1 ? sciRate.toFixed(2) : Math.floor(sciRate);
                const eta = Math.ceil((next.cost - state.science) / sciRate);
                // v0.41: hint — actionable (research 10min: click-игрок копил sci без sink,
                // roles=0; жрец/дровосек = первый актив). Палки сгорают без дровосеков — зовём на 🪵.
                const roleCue = free > 0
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
}
