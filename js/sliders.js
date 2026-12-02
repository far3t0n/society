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

// v6.9 (bug-clamplabor-dup): clampLabor — дубль clampRoles УБРАН.
// Было: 2 clamp-функции с РАЗНОЙ семантикой (clampLabor: floor по отдельности,
// clampRoles: proportional scale к people). gameTick зовёт clampRoles КАЖДЫЙ тик,
// setSlider зовёт clampLabor — при голоде (people < labor) бой двух clamp:
// setSlider ставит sum ≤ labor, next tick clampRoles перезаписывает sum = people.
// setSlider уже делает labor-clamp на входе: state[mine] = min(value, labor - other).
// clampRoles — единственная точка people-clamp (game.js, каждый тик).
function clampLabor() {
    clampRoles();
}

// v3.25 (T11b-регрессия): slider-value sync — document stub (headless-тесты) не
// обновляет input.value, слушатель живёт с ПРОШЛЫМ input: renderSliders меняет
// value DOM-но, handler setSlider(w, inp.valueAsNumber+1) — с stale input →
// setSlider('sci', 5) двигает sci=5, но слушатель видит sci=0 → T11b sci=6/тик.
// syncSliderValues() — input.value = state (единая точка, после каждого setSlider).
function syncSliderValues() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    const labor = laborTotal();
    const cap = foodCapSlots();
    set('sl-food', Math.round(state.woodWorkers === 0 && state.priests === 0 ? Math.round(labor - state.woodWorkers - state.priests) : Math.min(labor, cap)));
    set('sl-wood', state.woodWorkers);
    set('sl-sci', state.priests);
}

// setSlider('food'|'wood'|'sci', value) — UI-handler ползунка
function setSlider(which, value) {
    const labor = laborTotal();
    value = Math.max(0, Math.min(labor, Math.round(value)));
    if (which === 'wood' || which === 'sci') {
        const mine = which === 'wood' ? 'woodWorkers' : 'priests';
        const other = which === 'wood' ? 'priests' : 'woodWorkers';
        // v3.5 (B21): свой ползунок = value (rest в другой — было: sci=101 → wood=0).
        // v3.7 (B27b/d): увеличение одного → уменьшение ДРУГОГО (правило user:
        // sum = total_labor ВСЕГДА, выделенные человеко-дни не пропадают).
        // v3.7 (B27b): уменьшение другого = ТОЛЬКО при росте (value > mine).
        // value ≤ mine — свой ползунок просто двигается, другой НЕ меняется
        // (B19/T7: wood 10→5 не двигает sci; food pinned берёт остаток сам).
        // v3.9 (B29/B27): increase mine by delta -> decrease other by delta
        // (было: rest = min(labor-value, other) — при labor-value > other,
        // other НЕ уменьшался: sci 0->30, wood 50 -> wood 50, pr 30, sum 80.
        // Правильно: other -= delta, clamp 0; mine = min(value, labor - other)).
        // v3.10 (B31 T9): other -= delta, clamp 0; mine = min(value, labor - other).
        // БЫЛО: mine = min(value, labor - other) — при labor - other < value (p=120 lit2:
        // labor 122.4, wood 1, sci 1 → mine = min(1, 121.4) ок, НО wood 1→sci 1: other=wood 1→0,
        // mine = min(1, 122.4-0) = 1 — ок... НАСТОЯЩИЙ баг: value > mine и other=0 → mine=value
        // (sum > labor). Фикс: mine = min(value, labor - other) ПОСЛЕ other-=delta — уже так;
        // баг: other-=delta только при value > mine; при wood=1 sci=1: sci 0→1, wood 1→0,
        // sum=1 < labor — норм, НО wood потерял своё. Правило: sum = labor ВСЕГДА — food pinned
        // = labor - wood - sci. foodVal = pinned ? labor - used : ... (renderSliders).
        // v3.10 (B31 T9): pinned food = labor - wood - sci (food берёт остаток).
        // Увеличение mine на delta НЕ трогает other (food погашает delta) — sum = labor:
        // wood 1 → sci 1 → wood 1, sci 1 (было: sci 1 → wood 0 — food погашал wood,
        // а sci забирал: sum 1, food 121.4 — выделенные человеко-дни пропали).
        state[mine] = Math.min(value, Math.max(0, labor - state[other])); // ≤ labor - other
    }
    // v3.1 (B21): setSlider('food') НЕ разпинывает — drag ползунка еды двигает ТОЛЬКО food; wood/sci не обнуляются. clampLabor: sum ≤ labor, при голоде ≤ people.
    clampLabor();
    saveState();
    syncSliderValues(); // v3.25 (T11b): input.value = state (headless stub + живые слушатели)
    updateUI();
}

// Pin (📌 еда): зафиксировать еду на макс (все труды еде) — остальные = 0
function pinFood() {
    state.woodWorkers = 0;
    state.priests = 0;
    saveState();
    updateUI();
}

function unpinFood() {
    // Разпин: остаток (labor) делится поровну между деревом и наукой
    const labor = laborTotal();
    const half = Math.floor(labor / 2);
    state.woodWorkers = half;
    state.priests = Math.max(0, labor - half);
    clampLabor();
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
function renderSliders() {
    const el = document.getElementById('sliders');
    if (!el) return;
    const labor = laborTotal();
    const cap = foodCapSlots();
    const foodUsed = Math.min(labor, cap);
    const pinned = state.woodWorkers === 0 && state.priests === 0;
    // v3.9 (B29): pin -> food = min(labor, cap) (было Math.round(labor) — >cap при eff>1)
    // v3.10 (B31 T9): pinned food = labor (cap не душит: cap = предел добычи в computeFood,
    // не предел назначения труда; eff>1 → labor>cap → wood/sci должны иметь место, sum = labor).
    // v3.10 (B31 T9): pinned food = labor - used (остаток после wood/sci; cap = предел добычи
    // в computeFood, не предел назначения; eff>1 → labor>cap → wood/sci имеют место, sum = labor).
    const woodVal = state.woodWorkers;
    const sciVal = state.priests;
    // v2.6 (B21): init — строки + listeners ОДИН РАЗ (input-ы не пересоздаются,
    // drag работает: renderSliders() ниже только value/pin/max).
    if (!slidersInit) {
        const mk = (id) =>
            '<input type="range" id="' + id + '" min="0" max="1" step="1">';
        const btns = (w) =>
            '<button class="sl-btn" id="sl-' + w + '-m">−</button>' +
            '<button class="sl-btn" id="sl-' + w + '-p">+</button>';
        el.innerHTML =
            '<div class="sl-title">Trud: raspredelenie (summa = p × eff)</div>' +
            '<div class="sl-row"><span class="sl-l">🌾 еда</span>' +
            '<button class="sl-pin" id="sl-pin" title="📌 еда = весь труд">📌</button>' +
            btns('food') + mk('sl-food') +
            '<span class="sl-v" id="sl-food-v"></span></div>' +
            '<div class="sl-row"><span class="sl-l">🌲 дерево</span><span class="sl-pin"></span>' +
            btns('wood') + mk('sl-wood') + '<span class="sl-v" id="sl-wood-v"></span></div>' +
            '<div class="sl-row"><span class="sl-l">🔬 наука</span><span class="sl-pin"></span>' +
            btns('sci') + mk('sl-sci') + '<span class="sl-v" id="sl-sci-v"></span></div>';
        document.getElementById('sl-pin').addEventListener('click', () => {
            const pinnedNow = state.woodWorkers === 0 && state.priests === 0;
            if (pinnedNow) unpinFood(); else pinFood();
        });
        document.getElementById('sl-food').addEventListener('input', e => setSlider('food', e.target.value));
        document.getElementById('sl-wood').addEventListener('input', e => setSlider('wood', e.target.value));
        document.getElementById('sl-sci').addEventListener('input', e => setSlider('sci', e.target.value));
        // v2.6 (B21): кнопки +1/−1 (слева/справа ползунка).
        // v3.5 (B21): +1/−1 = ТОЛЬКО к max ползунка (было valueAsNumber + 1: при p=100 lit1
        // food slider max=120 (cap), но +1 в 121 (valueAsNumber+1 > max) → input clamps к 120
        // → + не двигает ползунок (B21: «+1/-1 кнопки делают хуйню»). Сейчас: value + 1 ≤ max.
        for (const w of ['food','wood','sci']) {
            const inp = document.getElementById('sl-' + w);
            document.getElementById('sl-' + w + '-p').addEventListener('click', () => {
                const max = parseInt(inp.max, 10);
                setSlider(w, Math.min(max, (inp.valueAsNumber || 0) + 1));
            });
            document.getElementById('sl-' + w + '-m').addEventListener('click', () => {
                setSlider(w, Math.max(0, (inp.valueAsNumber || 0) - 1));
            });
        }
        slidersInit = true;
    }
    // value/pin/max — каждый render (input-ы живые, не пересоздаются)
    document.getElementById('sl-pin').textContent = pinned ? '📌' : '📍';
    const sf = document.getElementById('sl-food');
    // v3.26 (B34): food max = min(labor, cap) — cap = предел мест (120).
    // БЫЛО (v3.10): max = labor (122 при p=120 lit2) — слайдер еды > cap.
    // User: «Слайдер еды все ещё больше, чем количество мест в капе, больше 120».
    // pinned: food = min(labor, cap) (не labor — cap душит: 120, не 122).
    // no-pin: food = min(labor, cap) (тоже ≤ cap).
    const foodMax = Math.max(1, Math.round(Math.min(labor, cap)));
    const foodVal = pinned ? Math.min(Math.round(labor - state.woodWorkers - state.priests), foodMax) : Math.min(Math.round(foodUsed), foodMax);
    sf.value = foodVal; sf.max = foodMax;
    document.getElementById('sl-food-v').textContent = foodVal;
    // v3.9 (B29/B26): wood/sci max = labor - food (pinned: food=min(labor,cap);
    // no-pin: food=0, wood+sci = labor). (было: max = labor - other — не учитывал cap)
    const foodReserve = pinned ? Math.min(labor, cap) : 0;
    const maxOther = Math.max(0, labor - foodReserve);
    const sw = document.getElementById('sl-wood');
    sw.value = woodVal; sw.max = Math.max(1, Math.round(maxOther - sciVal));
    document.getElementById('sl-wood-v').textContent = woodVal;
    const ss = document.getElementById('sl-sci');
    ss.value = sciVal; ss.max = Math.max(1, Math.round(maxOther - woodVal));
    document.getElementById('sl-sci-v').textContent = sciVal;
    // v3.8 (B28): кнопки +1/−1 — disabled при 0/max (B28: min 0 / max).
    const setBtn = (id, v, mx) => {
        const b = document.getElementById(id);
        if (b) b.disabled = (v <= 0) || (v >= mx);
    };
    setBtn('sl-food-m', foodVal, Math.round(cap));
    setBtn('sl-food-p', foodVal, Math.round(cap));
    setBtn('sl-wood-m', woodVal, Math.round(labor - sciVal));
    setBtn('sl-wood-p', woodVal, Math.round(labor - sciVal));
    setBtn('sl-sci-m', sciVal, Math.round(labor - woodVal));
    setBtn('sl-sci-p', sciVal, Math.round(labor - woodVal));
}
