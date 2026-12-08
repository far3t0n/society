// SLIDERS (v3.7, B19/B27) — 3 ползунка труда: еда/дерево/наука (tasks/feature-sliders.md)
// Распределение труда (не новые сущности — мутация: роля = доля труда):
//   labor = p × eff (единая точка computeFood)
//   еда: pinned (📌) — весь труд до cap (start); 0 → cap
//   дерево/наука: 0 → labor, сумма ≤ labor (авто-распределение: остаток поровну)
//   priests = sci_labor, woodWorkers = wood_labor (state-поля, 1:1 со старой схемой)
// Pin-семантика (таска): pinned ползунок не меняется; остальные делят остаток поровну.
// Авто-распределение: перемещение одного ползунка уменьшает другой поровну.

// v12.491 (task 001, шаг 2/6): foodWorkers — ЕДИНАЯ точка расчёта food-доли труда.
// food = labor - ww - pr (pinned-резерв); clamp в setSlider не трогает foodWorkers.
// computeFood (production) использует foodWorkers → starvation при food < people (шаг 5/6, task 002).
function foodLabor() {
    return Math.max(0, laborTotal() - state.woodWorkers - state.priests);
}

// v12.492 (task 002, шаг 1/5): deficit — ЕДИНАЯ точка расчёта нехватки еды.
// deficit = consumption - floor(produced). Если > 0 — люди умирают (killDeficit).
// Используется в UI (tickdelta, balance) и в killDeficit (game.js).
function computeFoodDeficit(food) {
    return Math.max(0, food.consumption - Math.floor(food.produced));
}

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
// v12.205 (ui-sliders-broken): Number.isFinite НЕ коэрсит строки — DOM input.value = string → 0.
// Фикс: Number(value) перед проверкой (string '50' → 50 → finite).
function clampSliderValue(value, labor) {
    const n = Number(value); // v12.205: коэрсия строки → число (DOM input.value = string)
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.round(Math.min(labor, n)));
}

// v12.204 (refactor-slider-validation): clamp значения роли с учётом другой роли — единая точка
// v12.7: round ПОСЛЕ min — целое в state (labor дробный при eff>1)
// v12.204: убран дубль inline-клампа в setSlider (CODING_RULES 3)
// v12.205 (ui-sliders-broken): Number.isFinite НЕ коэрсит строки — DOM input.value = string → 0.
// v12.507 (task 043): wood clamp ≤ people/4 (каждый 4-й человек делает палки).
function clampRoleValue(value, labor, otherValue, role) {
    const n = Number(value); // v12.205: коэрсия строки → число
    if (!Number.isFinite(n)) return 0;
    let max = Math.max(0, labor - otherValue);
    if (role === 'wood') max = Math.min(max, woodWorkersMax()); // v12.507: wood ≤ people/4
    return Math.max(0, Math.round(Math.min(n, max)));
}

// v12.185 (refactor-setslider-unpin): pinned-ветка → splitRestLabor (единая точка v12.9,
// CODING_RULES 3: half/ceil-формула была продублирована inline). Поведение 1:1.
function unpinAndSetFood(value, labor) {
    const { wood, priests } = splitRestLabor(Math.max(0, labor - value)); // food=value, остаток wood/sci
    state.woodWorkers = wood;
    state.priests = priests;
}

// v12.211 (refactor-setslider-split): pinned-предикат — единая точка (было: 3 дубля
// ww===0&&pr===0 в setSlider/bindSliderListeners/sliderSpecs, CODING_RULES 3).
function isPinned() {
    return state.woodWorkers === 0 && state.priests === 0;
}

// v12.211 (refactor-setslider-split): ветка food из setSlider (поведение 1:1).
// B27c: при pin food фиксирован; drag food (<labor) → unpin с новым food. else: no-op.
function setFoodSlider(value, labor, pinned) {
    if (!pinned) return; // else: no-op (food = остаток, вычисляется)
    if (value < labor) unpinAndSetFood(value, labor);
}

// v12.211 (refactor-setslider-split): ветка wood/sci из setSlider (поведение 1:1).
// B27c: при pin food фиксирован = labor, первый drag wood/sci → food = labor-value, other=0.
// B27d: no-pin — увеличение одного уменьшает другие (clamp с учётом state[other]).
// v12.507 (task 043): role → clampRoleValue (wood ≤ people/4).
function setRoleSlider(which, value, labor, pinned) {
    const { mine, other } = sliderFields(which);
    if (pinned) {
        state[mine] = clampRoleValue(value, labor, 0, which);
        state[other] = 0;
    } else {
        state[mine] = clampRoleValue(value, labor, state[other], which);
    }
}

// setSlider('food'|'wood'|'sci', value) — UI-handler ползунка
// v3.5 (B21): свой ползунок = value (rest в другой). v10.9: round ПОСЛЕ min (labor дробный).
// v12.205 (ui-sliders-broken): B27 pin semantics — food фиксирован при pin, wood/sci делят остаток.
// v12.211 (refactor-setslider-split): 28→14 строк — ветки food/role в хелперах (CODING_RULES 2).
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
// v12.510 (task 051, шаг 1/4): foodVal() — clamp sum > labor (bug 038: 281 > 280.80)
// labor - ww - pr может быть дробным (eff>1) → round() может превысить labor (201.2 → 201)
// Фикс: Math.floor() — food = остаток labor после ww+pr, но не больше labor (floor, не round/ceil)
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
    invalidateSliderRootCache(); // v12.445: root-кэш stale после destroy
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
// v12.445 (optimize-sliders-root-cache): кэш root-элементов (#sliders, #sl-food) — 
// getElementById ×2/тик в renderSliders → кэш ×1 на id. Паттерн v12.400/v12.404/v12.441/v12.444.
const SLIDER_ROOT_CACHE = { sliders: null, foodInput: null, __missing__: false };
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
// v12.445: getCachedSliderRoot — ленивое заполнение кэша root-элементов.
// Кэшируется только #sliders (throw-контракт: null → renderSliders throw).
// #sl-food не кэшируется как null: initSliders() инвалидирует кэш → следующий
// вызов заполнит foodInput уже созданным (поведение 1:1 со старым getElementById).
function getCachedSliderRoot() {
    if (SLIDER_ROOT_CACHE.sliders) return SLIDER_ROOT_CACHE;
    const sliders = document.getElementById('sliders');
    if (!sliders) return null;
    SLIDER_ROOT_CACHE.sliders = sliders;
    SLIDER_ROOT_CACHE.foodInput = document.getElementById('sl-food');
    return SLIDER_ROOT_CACHE;
}
// v12.445: invalidateSliderRootCache — сброс кэша при destroy/re-init.
function invalidateSliderRootCache() {
    SLIDER_ROOT_CACHE.sliders = null;
    SLIDER_ROOT_CACHE.foodInput = null;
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
        if (isPinned()) unpinFood(); else pinFood(); // v12.211: единая точка (было дубль ww===0&&pr===0)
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
    invalidateSliderRootCache(); // v12.445: root-кэш stale после re-init
    bindSliderListeners();
}

// value/pin/max — каждый render (input-ы живые, не пересоздаются)
// v11.21: sliderMaxOther — единая точка max для wood/sci (2 дубля Math.max(1, round(maxOther-X)) → 1)
function sliderMaxOther(maxOther, other) {
    return Math.max(CONFIG.SLIDER.MIN_MAX, Math.round(maxOther - other)); // v12.35: 1 → CONFIG.SLIDER.MIN_MAX
}

// v12.507 (task 043, шаг 1/5): лимит wood workers — каждый WOOD_DIV-й человек делает палки.
// people=100 → wood_max=25. Используется в clampRoleValue (setSlider) и sliderSpecs (UI max).
function woodWorkersMax() {
    return Math.floor(state.people / CONFIG.SLIDER.WOOD_DIV);
}

// v12.381 (refactor-sliders-audit): foodUsed(labor, cap) УДАЛЁН — мёртвый код (CODING_RULES 11).
// С v12.286 sliderFoodVal игнорирует foodUsedAmt (обе ветки считают residual labor−ww−pr),
// единственная цепочка foodUsed(labor, foodCapSlots()) → sliderFoodVal(...) давала 1:1 тот же результат.
// Аудит sliders.js v12.381: функций >20 строк нет, мёртвый код найден только здесь.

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
