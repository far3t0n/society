// SLIDERS (v1.8, B19) — 3 ползунка труда: еда/дерево/наука (tasks/feature-sliders.md)
// Распределение труда (не новые сущности — мутация: роля = доля труда):
//   labor = p × eff (единая точка computeFood)
//   еда: pinned (📌) — весь труд до cap (start); 0 → cap
//   дерево/наука: 0 → labor, сумма ≤ labor (авто-распределение: остаток поровну)
//   priests = sci_labor, woodWorkers = wood_labor (state-поля, 1:1 со старой схемой)
// Pin-семантика (таска): pinned ползунок не меняется; остальные делят остаток поровну.
// Авто-распределение: перемещение одного ползунка уменьшает другой поровну.

function laborTotal() {
    return state.people * getLaborEff(state.sticks > 0);
}

// Clamp назначений к labor: sum ≤ labor (остаток — еде, pinned)
function clampLabor() {
    const labor = laborTotal();
    let used = state.priests + state.woodWorkers;
    if (used > labor) {
        const scale = labor / used;
        state.priests = Math.floor(state.priests * scale);
        state.woodWorkers = Math.floor(state.woodWorkers * scale);
    }
    // люди не уменьшились — clamp к people (при голоде)
    if (state.priests + state.woodWorkers > state.people) {
        const overflow = state.priests + state.woodWorkers - state.people;
        state.woodWorkers = Math.max(0, state.woodWorkers - overflow);
        state.priests = Math.max(0, state.priests - (overflow - state.woodWorkers));
    }
}

// setSlider('food'|'wood'|'sci', value) — UI-handler ползунка
function setSlider(which, value) {
    const labor = laborTotal();
    value = Math.max(0, Math.min(labor, Math.round(value)));
    if (which === 'wood' || which === 'sci') {
        const other = which === 'wood' ? 'priests' : 'woodWorkers';
        const mine = which === 'wood' ? 'woodWorkers' : 'priests';
        let rest = labor - value;
        if (rest < 0) rest = 0;
        if (rest > state[other]) {
            state[other] = rest;           // освобождаем поровну (единственный другой)
        }
        state[mine] = Math.min(value, rest);
    }
    // 'food' — pinned: весь труд еде, остальные = 0
    if (which === 'food') {
        state.woodWorkers = 0;
        state.priests = 0;
    }
    clampLabor();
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
function renderSliders() {
    const el = document.getElementById('sliders');
    if (!el) return;
    const labor = laborTotal();
    const cap = foodCapSlots();
    const foodUsed = Math.min(labor, cap);
    const pinned = state.woodWorkers === 0 && state.priests === 0;
    const foodVal = pinned ? Math.round(labor) : Math.round(foodUsed);
    const woodVal = state.woodWorkers;
    const sciVal = state.priests;
    const mk = (id, val, max, extra) =>
        '<input type="range" id="' + id + '" min="0" max="' + Math.max(1, Math.round(max)) +
        '" value="' + val + '" step="1"' + (extra || '') + '>';
    el.innerHTML =
        '<div class="sl-row"><span class="sl-l">🌾 еда</span>' +
        '<button class="sl-pin" id="sl-pin" title="📌 еда = весь труд">' + (pinned ? '📌' : '📍') + '</button>' +
        mk('sl-food', pinned ? Math.round(labor) : Math.round(foodUsed), cap) +
        '<span class="sl-v">' + foodVal + '</span></div>' +
        '<div class="sl-row"><span class="sl-l">🌲 дерево</span><span class="sl-pin"></span>' +
        mk('sl-wood', woodVal, labor) + '<span class="sl-v">' + woodVal + '</span></div>' +
        '<div class="sl-row"><span class="sl-l">🔬 наука</span><span class="sl-pin"></span>' +
        mk('sl-sci', sciVal, labor) + '<span class="sl-v">' + sciVal + '</span></div>';
    document.getElementById('sl-pin').addEventListener('click', () => (pinned ? unpinFood() : pinFood()));
    document.getElementById('sl-food').addEventListener('input', e => setSlider('food', e.target.value));
    document.getElementById('sl-wood').addEventListener('input', e => setSlider('wood', e.target.value));
    document.getElementById('sl-sci').addEventListener('input', e => setSlider('sci', e.target.value));
}
