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

// v12.3 (refactor-slider-which-dup): поля ролей — одна точка (было: 2 тернарки в setSlider, CODING_RULES 3)
function sliderFields(which) {
    return which === 'wood' ? { mine: 'woodWorkers', other: 'priests' }
                            : { mine: 'priests', other: 'woodWorkers' };
}

// v12.3: clamp значения ползунка — 0 ≤ v ≤ labor (1 функция: NaN-guard + min/max)
// v12.7: round ПОСЛЕ min — min(labor=10.7, 11)=10.7 → round=11 целое (было: дробное в state)
function clampSliderValue(value, labor) {
    if (!Number.isFinite(value)) value = 0; // v11.93 (B3): NaN/Infinity из DOM → 0
    return Math.max(0, Math.round(Math.min(labor, value)));
}

// v12.204 (refactor-slider-validation): clamp значения роли с учётом другой роли — единая точка
// v12.7: round ПОСЛЕ min — целое в state (labor дробный при eff>1)
// v12.204: убран дубль inline-клампа в setSlider (CODING_RULES 3)
function clampRoleValue(value, labor, otherValue) {
    if (!Number.isFinite(value)) value = 0; // v11.93: NaN/Infinity из DOM → 0
    return Math.max(0, Math.round(Math.min(value, Math.max(0, labor - otherValue))));
}

// v12.185 (refactor-setslider-unpin): pinned-ветка → splitRestLabor (единая точка v12.9,
// CODING_RULES 3: half/ceil-формула была продублирована inline). Поведение 1:1.
function unpinAndSetFood(value, labor) {
    const { wood, priests } = splitRestLabor(Math.max(0, labor - value)); // food=value, остаток wood/sci
    state.woodWorkers = wood;
    state.priests = priests;
}

// setSlider('food'|'wood'|'sci', value) — UI-handler ползунка
// v3.5 (B21): свой ползунок = value (rest в другой). v10.9: round ПОСЛЕ min (labor дробный).
function setSlider(which, value) {
    const labor = laborTotal();
    value = clampSliderValue(value, labor);
    if (which !== 'food') {
        const { mine, other } = sliderFields(which);
        state[mine] = clampRoleValue(value, labor, state[other]); // v12.204: clampRoleValue — единая точка
    } else {
        // v12.180 (bug-ui-slider-state-sync): setSlider('food', N) при pinned=true должен мутировать state.
        // pinned = ww===0 && pr===0; food-labor = labor (весь труд на еду).
        // v12.185: unpin-логика → unpinAndSetFood (splitRestLabor единая точка)
        const pinned = state.woodWorkers === 0 && state.priests === 0;
        if (pinned && value < labor) unpinAndSetFood(value, labor);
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

// v12.203 (bug-ui-pin-button-broken): unpinFood — food остаётся на текущем значении,
// остаток делится wood/sci (было: весь labor пополам → slider=100, wood/sci=50/50, сумма 200).
// v9.5 (refactor-unpinfood): половина/остаток — одна формула (CODING_RULES 3).
function splitRestLabor(labor) {
    const half = Math.floor(labor * CONFIG.SLIDER.SPLIT_FRACTION); // v12.35: /2 → CONFIG.SLIDER.SPLIT_FRACTION
    // v12.116 (bug-syncslidermaxvals-rounding): priests = ceil(остаток) — ЦЕЛОЕ (labor дробный при eff>1:
    // было labor - half дробное → state.priests 72.4 → slider step=1 DOM ≠ state).
    return { wood: half, priests: Math.max(0, Math.ceil(labor - half)) };
}

// v12.203: еда = остаток после wood/sci (единая точка, тот же контракт что sliderFoodVal при pinned).
function foodVal() {
    return Math.max(0, Math.round(laborTotal() - state.woodWorkers - state.priests));
}

function unpinFood() {
    const food = foodVal(); // v12.203: food остаётся на текущем значении (не весь labor)
    const { wood, priests } = splitRestLabor(Math.max(0, laborTotal() - food));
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
    invalidateSliderEls(); // v11.95: кэш stale после destroy
}

// v11.57 (refactor-sliders-dup): WORKERS — единая точка id (было: литералы x3 места)
const WORKERS = ["food","wood","sci"];

// v12.27 (refactor-initSliders-loop): label+pin — внутренняя таблица (CODING_RULES 3, был 3-й аргумент)
const WORKER_ROW = {
    food: { label: "🌾 еда", pin: '<button class="sl-pin" id="sl-pin" title="📌 еда = весь труд">📌</button>' },
    wood: { label: "🌲 дерево", pin: '<span class="sl-pin"></span>' },
    sci:  { label: "🔬 наука", pin: '<span class="sl-pin"></span>' },
};
function sliderRowHtml(w) {
    const r = WORKER_ROW[w];
    if (!r) throw new Error('sliderRowHtml: нет ' + w);
    const inp = '<input type="range" id="sl-' + w + '" min="0" max="1" step="1">';
    const btns = '<button class="sl-btn" id="sl-' + w + '-m">\u2212</button>' +
        '<button class="sl-btn" id="sl-' + w + '-p">+</button>';
    return '<div class="sl-row"><span class="sl-l">' + r.label + '</span>' +
        r.pin + btns + inp +
        '<span class="sl-v" id="sl-' + w + '-v"></span></div>';
}

// v11.40: CODING_RULES 12 — каждый getElementById → явный throw (было: без guard, молча null)
// v11.95 (refactor-sliderdom-cache): кэш DOM-элементов (было: 15 getElementById/тик).
// Ленивое заполнение (sliders создаются в initSliders); destroySliders() → invalidate.
// CODING_RULES 3: DOM-query не дублируются каждый тик.
const SLIDER_ELS = {};
function sliderEls() {
    if (SLIDER_ELS.pin) return SLIDER_ELS;
    const pin = document.getElementById('sl-pin');
    if (!pin) throw new Error('sliderEls: нет #sl-pin');
    SLIDER_ELS.pin = pin;
    for (const w of WORKERS) {
        const inp = document.getElementById('sl-' + w);
        if (!inp) throw new Error('sliderEls: нет #sl-' + w);
        SLIDER_ELS[w] = { inp, v: sliderLabelEl(w), up: sliderBtnEl('sl-' + w + '-p'), dn: sliderBtnEl('sl-' + w + '-m') };
    }
    return SLIDER_ELS;
}
function sliderLabelEl(w) {
    const el = document.getElementById('sl-' + w + '-v');
    if (!el) throw new Error('sliderEls: нет #sl-' + w + '-v');
    return el;
}
function sliderBtnEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error('sliderEls: нет #' + id);
    return el;
}
function invalidateSliderEls() {
    for (const k of Object.keys(SLIDER_ELS)) delete SLIDER_ELS[k];
}

function bindSliderListeners() {
    const els = sliderEls();
    els.pin.addEventListener('click', () => {
        const pinnedNow = state.woodWorkers === 0 && state.priests === 0;
        if (pinnedNow) unpinFood(); else pinFood();
    });
    for (const w of WORKERS) {
        const { inp, up, dn } = els[w];
        inp.addEventListener('input', e => setSlider(w, e.target.value));
        // v3.5 (B21): +1/−1 = ТОЛЬКО до max ползунка
        up.addEventListener('click', () => {
            setSlider(w, Math.min(parseInt(inp.max, 10), (inp.valueAsNumber || 0) + 1));
        });
        dn.addEventListener('click', () => {
            setSlider(w, Math.max(0, (inp.valueAsNumber || 0) - 1));
        });
    }
}

// v10.8 (refactor-initsliders): initSliders 40 \u2192 sliderRowHtml + bindSliderListeners.
// v12.27 (refactor-initSliders-loop): label+pin → WORKER_ROW (3 аргумента → 1, pin-helper убран).
function initSliders(el) {
    el.innerHTML =
        '<div class="sl-title">Trud: raspredelenie (summa = p \u00d7 eff)</div>' +
        WORKERS.map(w => sliderRowHtml(w)).join("");
    invalidateSliderEls(); // v12.17: кэш stale после re-init (destroy → init)
    bindSliderListeners();
}

// value/pin/max — каждый render (input-ы живые, не пересоздаются)
// v11.21: sliderMaxOther — единая точка max для wood/sci (2 дубля Math.max(1, round(maxOther-X)) → 1)
function sliderMaxOther(maxOther, other) {
    return Math.max(CONFIG.SLIDER.MIN_MAX, Math.round(maxOther - other)); // v12.35: 1 → CONFIG.SLIDER.MIN_MAX
}

// v11.25 (refactor-foodused-dup): foodUsed — единая точка min(labor, cap) (было: 2 дубля в syncSliderMaxVals)
function foodUsed(labor, cap) {
    return Math.min(labor, cap);
}

// v11.27 (refactor-syncsliderval): syncSlider — одна точка value/max/label для слайдера (3 слайдера → 1 helper).
// v10.9: state целые (setSlider round) — round явный (defensive). CODING_RULES 12: guard → throw.
// v11.95: кэш — w без префикса (sliderEls() хранит по worker); DOM-query только при заполнении.
function syncSlider(w, val, max, pinnedMark) {
    const els = sliderEls();
    els[w].inp.value = val; els[w].inp.max = max;
    els[w].v.textContent = val;
    if (pinnedMark) els.pin.textContent = pinnedMark;
}

// v3.10 (B31 T9): pinned food = остаток после wood/sci (cap = предел добычи, не назначения;
// eff>1 → labor>cap → sum = labor). v3.26 (B34): food max = min(labor, cap).
function sliderFoodMax(foodUsedAmt) {
    return Math.max(CONFIG.SLIDER.MIN_MAX, Math.round(foodUsedAmt)); // v12.35: 1 → CONFIG.SLIDER.MIN_MAX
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
        ...otherSliderSpec(maxOther, state.woodWorkers, state.priests),
    };
}

// v12.71 (refactor-slider-specs-dup): wood/sci specs — одна точка (2 симметричных вызова sliderMaxOther в 1 helper).
function otherSliderSpec(maxOther, ww, pr) {
    return {
        wood: { val: Math.round(ww), max: sliderMaxOther(maxOther, pr) },
        sci:  { val: Math.round(pr), max: sliderMaxOther(maxOther, ww) },
    };
}

function syncSliderMaxVals() {
    const specs = sliderSpecs();
    for (const w of WORKERS) syncSlider(w, specs[w].val, specs[w].max, specs[w].pinnedMark);
}

// v3.8 (B28): кнопки +1/−1 — disabled при 0/max. setBtn — единственная точка.
// v11.95: кэш (было: 6 getElementById/тик)
function syncSliderBtns() {
    const els = sliderEls();
    for (const w of WORKERS) {
        const v = parseInt(els[w].inp.value, 10), mx = parseInt(els[w].inp.max, 10);
        els[w].dn.disabled = v <= 0;
        els[w].up.disabled = v >= mx;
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