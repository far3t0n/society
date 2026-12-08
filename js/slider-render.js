// SLIDER-RENDER (v12.514, task 065) — рендер слайдеров: HTML-строки, sync, specs.
// Выделено из sliders.js (CODING_RULES 8: один файл = один модуль).
// Функции: sliderRowHtml, syncSlider, sliderSpecs, otherSliderSpec, syncSliderMaxVals,
// syncSliderBtns, ensureSliderRoot, renderSliders, sliderMaxOther, woodWorkersMax,
// sliderFoodMax, sliderFoodVal.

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

// v11.21: sliderMaxOther — единая точка max для wood/sci (2 дубля Math.max(1, round(maxOther-X)) → 1)
function sliderMaxOther(maxOther, other) {
    return Math.max(CONFIG.SLIDER.MIN_MAX, Math.round(maxOther - other)); // v12.35: 1 → CONFIG.SLIDER.MIN_MAX
}

// v12.507 (task 043, шаг 1/5): лимит wood workers — каждый WOOD_DIV-й человек делает палки.
// people=100 → wood_max=25. Используется в clampRoleValue (setSlider) и sliderSpecs (UI max).
function woodWorkersMax() {
    return Math.floor(state.people / CONFIG.SLIDER.WOOD_DIV);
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
// v12.296 (refactor-sliderfoodmax-labor): переименован параметр foodUsedAmt → labor (аргумент уже labor из sliderSpecs:267).
function sliderFoodMax(labor) {
    // v12.443: food max = min(labor, territory cap).
    // rules.md: "Еда: кап = территория". Food не может превышать territory cap.
    // v12.277 (bug-slider-sum-exceed-labor): B27 invariant — sum = labor ВСЕГДА.
    // При cap < labor: food.max = cap (не labor), но sum <= labor через no-pin residual.
    const cap = foodCapSlots();
    return Math.max(CONFIG.SLIDER.MIN_MAX, Math.min(Math.round(labor), Math.round(cap))); // v12.35: 1 → CONFIG.SLIDER.MIN_MAX
}

// v3.10: pinned → labor - ww - priests; no-pin → residual.
// v12.286 (playtest-compare-rules): no-pin → residual (labor - ww - pr), не foodUsedAmt.
// Баг: при cap < labor foodUsedAmt = cap (644), но sum = cap + ww + pr = 1288 > labor (676).
// Правило B27: sum слайдеров = labor ВСЕГДА. no-pin: food = остаток после wood/sci.
// v12.381 (refactor-sliders-audit): параметр foodUsedAmt УДАЛЁН — мёртвый аргумент (CODING_RULES 11):
// обе ветки (pinned/no-pin) считали identical residual, foodUsedAmt не использовался в теле.
function sliderFoodVal(pinned, labor, foodMax) {
    if (pinned) return Math.min(Math.round(labor - state.woodWorkers - state.priests), foodMax);
    // v12.286: no-pin → residual (не production cap, а allocation residual)
    return Math.max(0, Math.min(Math.round(labor - state.woodWorkers - state.priests), foodMax));
}

// v11.77 (refactor-slider-maxval): syncSliderMaxVals → оркестратор (CODING_RULES 1/2).
// v11.92 (refactor-syncslider-maxvals): 3 дубля syncSlider → loop over WORKERS (CODING_RULES 3).
// value/max — вычисленные поля sliderSpecs() (формулы не дублируются).
// v12.205 (ui-sliders-broken): pinned → wood/sci max = labor (drag wood освобождает еду: food = остаток).
// Было: maxOther = labor - foodUsedAmt = 0 при pinned → max=1 (MIN_MAX) → drag клампится на 1 («DOM прыгает на 0»).
function sliderSpecs() {
    const labor = laborTotal();
    const pinned = isPinned(); // v12.211: единая точка (было дубль ww===0&&pr===0)
    // v12.277 (bug-slider-sum-exceed-labor): food.max = labor (B27 rule).
    // cap ограничивает ДОБЫЧУ (production), не РАСПРЕДЕЛЕНИЕ. При cap < labor
    // food max = labor (люди могут «пыжиться» на еду сверх cap — это механика).
    const foodMax = sliderFoodMax(labor);
    const foodVal = sliderFoodVal(pinned, labor, foodMax);
    // v12.205: pinned → maxOther = labor (wood/sci могут взять весь труд, food = остаток)
    // no-pin → maxOther = labor (как было: food не учитывается в max wood/sci)
    const maxOther = labor;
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

// v12.481 (refactor-renderSliders-split): init-guard → отдельная функция (CODING_RULES 1/2).
// 1:1 с inline-версией: throw при missing #sliders, init при missing #sl-food.
function ensureSliderRoot() {
    const root = getCachedSliderRoot();
    // v11.6 (refactor-sliders-throw): guard-silence -> yavny throw (CODING_RULES 12)
    if (!root) throw new Error('renderSliders: нет #sliders');
    if (!root.foodInput) initSliders(root.sliders);
    return root;
}

function renderSliders() {
    ensureSliderRoot();
    syncSliderMaxVals();
    syncSliderBtns();
}