// SLIDER-INPUT (v12.515, task 065) — input-обработка слайдеров.
// Выделено из sliders.js (CODING_RULES 8: один файл = один модуль).
// Функции: setSlider, pinFood, unpinFood, clampSliderValue, clampRoleValue, splitRestLabor,
// foodVal, foodLabor, computeFoodDeficit, laborTotal, sliderFields, isPinned, setFoodSlider,
// setRoleSlider, bindSliderListeners, initSliders, destroySliders, unpinAndSetFood.

function foodLabor() {
    return Math.max(0, laborTotal() - state.woodWorkers - state.priests);
}

function computeFoodDeficit(food) {
    return Math.max(0, food.consumption - Math.floor(food.produced));
}

function laborTotal() {
    return state.people * getLaborEff();
}

function sliderFields(which) {
    return which === 'wood' ? { mine: 'woodWorkers', other: 'priests' }
                            : { mine: 'priests', other: 'woodWorkers' };
}

function clampSliderValue(value, labor) {
    const n = Number(value); // v12.205: коэрсия строки → число (DOM input.value = string)
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.round(Math.min(labor, n)));
}

function clampRoleValue(value, labor, otherValue, role) {
    const n = Number(value); // v12.205: коэрсия строки → число
    if (!Number.isFinite(n)) return 0;
    let max = Math.max(0, labor - otherValue);
    if (role === 'wood') max = Math.min(max, woodWorkersMax()); // v12.507: wood ≤ people/4
    return Math.max(0, Math.round(Math.min(n, max)));
}

function unpinAndSetFood(value, labor) {
    const { wood, priests } = splitRestLabor(Math.max(0, labor - value)); // food=value, остаток wood/sci
    state.woodWorkers = wood;
    state.priests = priests;
}

function isPinned() {
    return state.woodWorkers === 0 && state.priests === 0;
}

function setFoodSlider(value, labor, pinned) {
    if (!pinned) return; // else: no-op (food = остаток, вычисляется)
    if (value < labor) unpinAndSetFood(value, labor);
}

function setRoleSlider(which, value, labor, pinned) {
    const { mine, other } = sliderFields(which);
    if (pinned) {
        state[mine] = clampRoleValue(value, labor, 0, which);
        state[other] = 0;
    } else {
        state[mine] = clampRoleValue(value, labor, state[other], which);
    }
}

function setSlider(which, value) {
    const labor = laborTotal();
    const pinned = isPinned();
    value = clampSliderValue(value, labor);
    if (which === 'food') setFoodSlider(value, labor, pinned);
    else setRoleSlider(which, value, labor, pinned);
    clampRoles();
    saveState();
    updateUI();
}

function pinFood() {
    state.woodWorkers = 0;
    state.priests = 0;
    saveState();
    updateUI();
}

function splitRestLabor(labor) {
    const half = Math.floor(labor * CONFIG.SLIDER.SPLIT_FRACTION); // v12.35: /2 → CONFIG.SLIDER.SPLIT_FRACTION
    // v12.116 (bug-syncslidermaxvals-rounding): priests = ceil(остаток) — ЦЕЛОЕ (labor дробный при eff>1:
    // было labor - half дробное → state.priests 72.4 → slider step=1 DOM ≠ state).
    return { wood: half, priests: Math.max(0, Math.ceil(labor - half)) };
}

function foodVal() {
    const food = laborTotal() - state.woodWorkers - state.priests;
    // v12.510: если food < 0 → 0; если food > 0 → floor (не round, чтобы не превысить labor)
    return food <= 0 ? 0 : Math.floor(food);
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

function destroySliders() {
    // v11.32 (bug-sliders-destroy-guard): guard-silence -> yavny throw (CODING_RULES 12)
    const el = document.getElementById('sliders');
    if (!el) throw new Error('destroySliders: нет #sliders');
    el.innerHTML = '';
    invalidateSliderEls(); // v11.95: кэш stale после destroy
    invalidateSliderRootCache(); // v12.445: root-кэш stale после destroy
}

function bindSliderListeners() {
    const els = sliderEls();
    els.pin.addEventListener('click', () => {
        if (isPinned()) unpinFood(); else pinFood(); // v12.211: единая точка (было дубль ww===0&&pr===0)
    });
    for (const w of WORKERS) {
        bindWorkerSlider(els[w], w);
    }
}

function bindWorkerSlider({ inp, up, dn }, w) {
    inp.addEventListener('input', e => setSlider(w, e.target.value));
    // v3.5 (B21): +1/−1 = ТОЛЬКО до max ползунка
    up.addEventListener('click', () => {
        setSlider(w, Math.min(parseInt(inp.max, 10), (inp.valueAsNumber || 0) + 1));
    });
    dn.addEventListener('click', () => {
        setSlider(w, Math.max(0, (inp.valueAsNumber || 0) - 1));
    });
}

function initSliders(el) {
    el.innerHTML =
        '<div class="sl-title">Trud: raspredelenie (summa = p \u00d7 eff)</div>' +
        WORKERS.map(w => sliderRowHtml(w)).join("");
    invalidateSliderEls(); // v12.17: кэш stale после re-init (destroy → init)
    invalidateSliderRootCache(); // v12.445: root-кэш stale после re-init
    bindSliderListeners();
}
