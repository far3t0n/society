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
    // v11.93 (test-setslider-boundary B3): NaN/Infinity из DOM input → 0 (Math.round(NaN)=NaN мигрировал в state)
    if (!Number.isFinite(value)) value = 0;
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
// v3.8 (B9): destroySliders() — очистка DOM (resetGame: state = default,
// value/pin/max, НЕ listeners: кнопки +1/−1 дёргают stale DOM). destroy →
// re-init в renderSliders (случай 1:1, UI-only).
function destroySliders() {
    // v11.32 (bug-sliders-destroy-guard): guard-silence -> yavny throw (CODING_RULES 12)
    const el = document.getElementById('sliders');
    if (!el) throw new Error('destroySliders: нет #sliders');
    el.innerHTML = '';
}

// v11.57 (refactor-sliders-dup): WORKERS — единая точка id (было: литералы x3 места)
const WORKERS = ["food","wood","sci"];
const WORKER_LABELS = { food: "🌾 еда", wood: "🌲 дерево", sci: "🔬 наука" };

function sliderRowHtml(w, label, pinHtml) {
    const inp = '<input type="range" id="sl-' + w + '" min="0" max="1" step="1">';
    const btns = '<button class="sl-btn" id="sl-' + w + '-m">\u2212</button>' +
        '<button class="sl-btn" id="sl-' + w + '-p">+</button>';
    return '<div class="sl-row"><span class="sl-l">' + label + '</span>' +
        pinHtml + btns + inp +
        '<span class="sl-v" id="sl-' + w + '-v"></span></div>';
}

// v11.40: CODING_RULES 12 — каждый getElementById → явный throw (было: без guard, молча null)
function bindSliderListeners() {
    const pin = document.getElementById('sl-pin');
    if (!pin) throw new Error('bindSliderListeners: нет #sl-pin');
    pin.addEventListener('click', () => {
        const pinnedNow = state.woodWorkers === 0 && state.priests === 0;
        if (pinnedNow) unpinFood(); else pinFood();
    });
    for (const w of WORKERS) {
        const inp = document.getElementById('sl-' + w);
        if (!inp) throw new Error('bindSliderListeners: нет #sl-' + w);
        inp.addEventListener('input', e => setSlider(w, e.target.value));
        // v3.5 (B21): +1/−1 = ТОЛЬКО до max ползунка
        const up = document.getElementById('sl-' + w + '-p');
        if (!up) throw new Error('bindSliderListeners: нет #sl-' + w + '-p');
        up.addEventListener('click', () => {
            setSlider(w, Math.min(parseInt(inp.max, 10), (inp.valueAsNumber || 0) + 1));
        });
        const dn = document.getElementById('sl-' + w + '-m');
        if (!dn) throw new Error('bindSliderListeners: нет #sl-' + w + '-m');
        dn.addEventListener('click', () => {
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
        WORKERS.map(w => sliderRowHtml(w, WORKER_LABELS[w], pin(w))).join("");
    bindSliderListeners();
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

// v11.27 (refactor-syncsliderval): syncSlider — одна точка value/max/label для слайдера (3 слайдера → 1 helper).
// v10.9: state целые (setSlider round) — round явный (defensive). CODING_RULES 12: guard → throw.
function syncSlider(id, val, max, pinnedMark) {
    const el = document.getElementById(id);
    if (!el) throw new Error('syncSlider: нет #' + id);
    el.value = val; el.max = max;
    const vEl = document.getElementById(id + '-v');
    if (!vEl) throw new Error('syncSlider: нет #' + id + '-v'); // v9.3: явный (CODING_RULES 12)
    vEl.textContent = val;
    if (pinnedMark) {
        const pinEl = document.getElementById('sl-pin');
        if (!pinEl) throw new Error('syncSlider: нет #sl-pin'); // v9.3: явный (CODING_RULES 12)
        pinEl.textContent = pinnedMark;
    }
}

// v3.10 (B31 T9): pinned food = остаток после wood/sci (cap = предел добычи, не назначения;
// eff>1 → labor>cap → sum = labor). v3.26 (B34): food max = min(labor, cap).
function sliderFoodMax(foodUsedAmt) {
    return Math.max(1, Math.round(foodUsedAmt));
}

// v3.10: pinned → labor - ww - priests; no-pin → foodUsedAmt.
function sliderFoodVal(pinned, labor, foodUsedAmt, foodMax) {
    if (pinned) return Math.min(Math.round(labor - state.woodWorkers - state.priests), foodMax);
    return Math.min(Math.round(foodUsedAmt), foodMax);
}

// v11.77 (refactor-slider-maxval): syncSliderMaxVals → оркестратор (CODING_RULES 1/2).
// v11.92 (refactor-syncslider-maxvals): 3 дубля syncSlider → loop over WORKERS (CODING_RULES 3).
// value/max — вычисленные поля sliderSpecs() (формулы не дублируются).
function sliderSpecs() {
    const labor = laborTotal();
    const foodUsedAmt = foodUsed(labor, foodCapSlots());
    const pinned = state.woodWorkers === 0 && state.priests === 0;
    const foodMax = sliderFoodMax(foodUsedAmt);
    const foodVal = sliderFoodVal(pinned, labor, foodUsedAmt, foodMax);
    // v3.9 (B29/B26): wood/sci max = labor - food (pinned: food=used; no-pin: food=0).
    const maxOther = Math.max(0, labor - (pinned ? foodUsedAmt : 0));
    return {
        food: { val: foodVal, max: foodMax, pinnedMark: pinned ? '📌' : '📍' },
        wood: { val: Math.round(state.woodWorkers), max: sliderMaxOther(maxOther, state.priests) },
        sci:  { val: Math.round(state.priests), max: sliderMaxOther(maxOther, state.woodWorkers) },
    };
}

function syncSliderMaxVals() {
    const specs = sliderSpecs();
    for (const w of WORKERS) syncSlider('sl-' + w, specs[w].val, specs[w].max, specs[w].pinnedMark);
}

// v3.8 (B28): кнопки +1/−1 — disabled при 0/max. setBtn — единственная точка.
function syncSliderBtns() {
    const setBtn = (id, v, mx) => {
        const b = document.getElementById(id);
        // v11.1 (refactor-slider-btns-throw): guard-сilence → явный throw (CODING_RULES 12)
        if (!b) throw new Error('syncSliderBtns: нет #' + id);
        b.disabled = (v <= 0) || (v >= mx);
    };
    // v11.57 (refactor-sliders-dup): 6 setBtn hardcode -> loop over WORKERS (id from constant)
    for (const w of WORKERS) {
        const inp = document.getElementById('sl-' + w);
        if (!inp) throw new Error('syncSliderBtns: net #sl-' + w);
        const v = parseInt(inp.value, 10), mx = parseInt(inp.max, 10);
        setBtn('sl-' + w + '-m', v, mx);
        setBtn('sl-' + w + '-p', v, mx);
    }
}

function renderSliders() {
    const el = document.getElementById('sliders');
    // v11.6 (refactor-sliders-throw): guard-silence -> yaunyi throw (CODING_RULES 12)
    if (!el) throw new Error('renderSliders: нет #sliders');
    if (!document.getElementById('sl-food')) initSliders(el);
    syncSliderMaxVals();
    syncSliderBtns();
}