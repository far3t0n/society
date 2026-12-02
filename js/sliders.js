// SLIDERS (v3.7, B19/B27) — 3 ползунка труда: еда/дерево/наука (tasks/feature-sliders.md)
// Распределение труда (не новые сущности — мутация: роля = доля труда):
//   labor = p × eff (единая точка computeFood)
//   еда: pinned (📌) — весь труд до cap (start); 0 → cap
//   дерево/наука: 0 → labor, сумма ≤ labor (авто-распределение: остаток поровну)
//   priests = sci_labor, woodWorkers = wood_labor (state-поля, 1:1 со старой схемой)
// Pin-семантика (таска): pinned ползунок не меняется; остальные делят остаток поровну.
// Авто-распределение: перемещение одного ползунка уменьшает другой поровну.

function laborTotal() {
    return state.people * getLaborEff();
}

// setSlider('food'|'wood'|'sci', value) — UI-handler ползунка
function setSlider(which, value) {
    const labor = laborTotal();
    value = Math.max(0, Math.min(labor, Math.round(value)));
    if (which === 'wood' || which === 'sci') {
        const mine = which === 'wood' ? 'woodWorkers' : 'priests';
        const other = which === 'wood' ? 'priests' : 'woodWorkers';
        // v3.5 (B21): свой ползунок = value (rest в другой — было: sci=101 → wood=0).
        // v10.9 (bug-syncslidermaxvals-rounding): round ПОСЛЕ min — labor дробный (lit2 p=120: 122.4), state целые, DOM step=1.
        state[mine] = Math.round(Math.min(value, Math.max(0, labor - state[other])));
    }
    // food НЕ разпинывает: drag двигает ТОЛЬКО food; clampRoles: sum ≤ people
    clampRoles();
    saveState();
    updateUI();
}

// Pin (📌 еда): зафиксировать еду на макс (все труды еде) — остальные = 0
function pinFood() {
    state.woodWorkers = 0;
    state.priests = 0;
    saveState();
    updateUI();
}

// v9.5 (refactor-unpinfood): половина/остаток — одна формула (CODING_RULES 3).
function splitRestLabor(labor) {
    const half = Math.floor(labor / 2);
    return { wood: half, priests: Math.max(0, labor - half) };
}

function unpinFood() {
    const { wood, priests } = splitRestLabor(laborTotal());
    state.woodWorkers = wood;
    state.priests = priests;
    clampRoles(); // v9.3: был clampLabor (обёртка) → напрямую
    saveState();
    updateUI();
}

// UI: ползунки (HTML в index.html, #sliders). renderSliders() — значения + пин.
// v2.6 (B21): ползунки НЕ работали (ничего не происходило при перемещении):
// updateUI() (тик/каждое действие) делал el.innerHTML = ... — input'ы
// ПЕРЕСОЗДАВАЛИСЬ каждые 1000ms: drag не мог завершиться (input сбрасывался
// между input-событиями). Фикс: строки СОЗДАЮТСЯ ОДИН РАЗ (init), renderSliders()
// только обновляет value/pin-текст (input'ы не пересоздаются — drag работает).
// v3.8 (B9): destroySliders() — сброс slidersInit (resetGame: state = default,
// но input'ы/слушатели живые с ПРОШЛЫМ state — renderSliders обновляет только
// value/pin/max, НЕ listeners: кнопки +1/−1 дёргают stale DOM). destroy →
// re-init в renderSliders (случай 1:1, UI-only).
function destroySliders() {
    slidersInit = false;
    const el = document.getElementById('sliders');
    if (el) el.innerHTML = '';
}

let slidersInit = false;

function sliderRowHtml(w, label, pinHtml) {
    const inp = '<input type="range" id="sl-' + w + '" min="0" max="1" step="1">';
    const btns = '<button class="sl-btn" id="sl-' + w + '-m">\u2212</button>' +
        '<button class="sl-btn" id="sl-' + w + '-p">+</button>';
    return '<div class="sl-row"><span class="sl-l">' + label + '</span>' +
        pinHtml + btns + inp +
        '<span class="sl-v" id="sl-' + w + '-v"></span></div>';
}

function bindSliderListeners() {
    document.getElementById('sl-pin').addEventListener('click', () => {
        const pinnedNow = state.woodWorkers === 0 && state.priests === 0;
        if (pinnedNow) unpinFood(); else pinFood();
    });
    for (const w of ['food','wood','sci']) {
        const inp = document.getElementById('sl-' + w);
        inp.addEventListener('input', e => setSlider(w, e.target.value));
        // v3.5 (B21): +1/\u22121 = \u0422\u041e\u041b\u042c\u041a\u041e \u043a max \u043f\u043e\u043b\u0437\u0443\u043d\u043a\u0430
        document.getElementById('sl-' + w + '-p').addEventListener('click', () => {
            setSlider(w, Math.min(parseInt(inp.max, 10), (inp.valueAsNumber || 0) + 1));
        });
        document.getElementById('sl-' + w + '-m').addEventListener('click', () => {
            setSlider(w, Math.max(0, (inp.valueAsNumber || 0) - 1));
        });
    }
}

// v10.8 (refactor-initsliders): initSliders 40 \u2192 sliderRowHtml + bindSliderListeners.
function initSliders(el) {
    const pin = w => w === 'food' ?
        '<button class="sl-pin" id="sl-pin" title="\📌 \u0435\u0434\u0430 = \u0432\u0435\u0441\u044c \u0442\u0440\u0443\u0434">\📌</button>' :
        '<span class="sl-pin"></span>';
    el.innerHTML =
        '<div class="sl-title">Trud: raspredelenie (summa = p \u00d7 eff)</div>' +
        sliderRowHtml('food', '\🌾 \u0435\u0434\u0430', pin('food')) +
        sliderRowHtml('wood', '\🌲 \u0434\u0435\u0440\u0435\u0432\u043e', pin('wood')) +
        sliderRowHtml('sci', '\🔬 \u043d\u0430\u0443\u043a\u0430', pin('sci'));
    bindSliderListeners();
    slidersInit = true;
}

// value/pin/max — каждый render (input-ы живые, не пересоздаются)
// v11.21: sliderMaxOther — единая точка max для wood/sci (2 дубля Math.max(1, round(maxOther-X)) → 1)
function sliderMaxOther(maxOther, other) {
    return Math.max(1, Math.round(maxOther - other));
}

// v11.25 (refactor-foodused-dup): foodUsed — единая точка min(labor, cap) (было: 2 дубля в syncSliderMaxVals)
function foodUsed(labor, cap) {
    return Math.min(labor, cap);
}

function syncSliderMaxVals() {
    const labor = laborTotal();
    const cap = foodCapSlots();
    const foodUsedAmt = foodUsed(labor, cap);
    const pinned = state.woodWorkers === 0 && state.priests === 0;
    // v3.10 (B31 T9): pinned food = labor - used (остаток после wood/sci; cap = предел
    // добычи в computeFood, не предел назначения; eff>1 → labor>cap → sum = labor).
    // v3.26 (B34): food max = min(labor, cap) — cap = предел мест (120).
    const foodMax = Math.max(1, Math.round(foodUsedAmt));
    const foodVal = pinned ? Math.min(Math.round(labor - state.woodWorkers - state.priests), foodMax) : Math.min(Math.round(foodUsedAmt), foodMax);
    const sf = document.getElementById('sl-food');
    sf.value = foodVal; sf.max = foodMax;
    document.getElementById('sl-food-v').textContent = foodVal;
    document.getElementById('sl-pin').textContent = pinned ? '📌' : '📍';
    // v3.9 (B29/B26): wood/sci max = labor - food (pinned: food=min(labor,cap);
    // no-pin: food=0, wood+sci = labor). (было: max = labor - other — не учитывал cap)
    const foodReserve = pinned ? foodUsed(labor, cap) : 0; // v11.25: foodUsed — одна точка
    const maxOther = Math.max(0, labor - foodReserve);
    const sw = document.getElementById('sl-wood');
    // v10.9 (bug-syncslidermaxvals-rounding): state целые (setSlider round) — round явный (defensive).
    sw.value = Math.round(state.woodWorkers); sw.max = sliderMaxOther(maxOther, state.priests); // v11.21: sliderMaxOther
    document.getElementById('sl-wood-v').textContent = sw.value;
    const ss = document.getElementById('sl-sci');
    ss.value = Math.round(state.priests); ss.max = sliderMaxOther(maxOther, state.woodWorkers); // v11.21: sliderMaxOther
    document.getElementById('sl-sci-v').textContent = ss.value;
}

// v3.8 (B28): кнопки +1/−1 — disabled при 0/max. setBtn — единственная точка.
function syncSliderBtns() {
    const setBtn = (id, v, mx) => {
        const b = document.getElementById(id);
        // v11.1 (refactor-slider-btns-throw): guard-сilence → явный throw (CODING_RULES 12)
        if (!b) throw new Error('syncSliderBtns: нет #' + id);
        b.disabled = (v <= 0) || (v >= mx);
    };
    const f = document.getElementById('sl-food');
    const w = document.getElementById('sl-wood');
    const s = document.getElementById('sl-sci');
    setBtn('sl-food-m', parseInt(f.value, 10), parseInt(f.max, 10));
    setBtn('sl-food-p', parseInt(f.value, 10), parseInt(f.max, 10));
    setBtn('sl-wood-m', parseInt(w.value, 10), parseInt(w.max, 10));
    setBtn('sl-wood-p', parseInt(w.value, 10), parseInt(w.max, 10));
    setBtn('sl-sci-m', parseInt(s.value, 10), parseInt(s.max, 10));
    setBtn('sl-sci-p', parseInt(s.value, 10), parseInt(s.max, 10));
}

function renderSliders() {
    const el = document.getElementById('sliders');
    // v11.6 (refactor-sliders-throw): guard-silence -> yaunyi throw (CODING_RULES 12)
    if (!el) throw new Error('renderSliders: net #sliders');
    if (!slidersInit) initSliders(el);
    syncSliderMaxVals();
    syncSliderBtns();
}