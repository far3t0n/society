// v11.59 (refactor-ui-split): core-рендер из ui.js (CODING_RULES 8: один файл = один модуль).
// renderCore + 7 подфункций — перенос дословный, поведение 1:1.
// Ядро: люди, eff, потребление, роли, наука, палки, тик
function renderCore(food, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    renderCorePeople(noTick);
    renderCoreResources(food);
}

// v7.0: renderCorePeople — население + Δ (v5.6) + труд (v1.7/v2.6)
// v11.44: Δ — через tdDeltaCell (единая точка, baseCls 'st-delta') — дубль убран (CODING_RULES 3).
function renderCorePeople(noTick) { // v11.47: noTick — явный параметр (было: глобал noTickRender)
    const pEl = document.getElementById('people');
    if (!pEl) throw new Error('renderCorePeople: нет #people'); // v9.3: явный (CODING_RULES 12)
    pEl.textContent = state.people;
    // v5.6 (global-UI): core-«Люди» — Δ за тик вперёд (tick-panel = детали, core = что произошло)
    tdDeltaCell('people-d', state.people - lastTick.people, CONFIG.UI.EPSILON, false, 'st-delta', noTick);
    // v1.7 (B18): труд = p × eff (было: только eff)
    // v2.6 (B21): Эффективность = множитель (1.01), Человек-дни = p × eff (121.20).
    const labEl = document.getElementById('labor');
    if (!labEl) throw new Error('renderCorePeople: нет #labor'); // v9.3: явный (CODING_RULES 12)
    labEl.textContent = fmtMult(getLaborEff()); // v11.64: fmtMult
    const ldEl = document.getElementById('labor-days');
    if (!ldEl) throw new Error('renderCorePeople: нет #labor-days'); // v9.3: явный (CODING_RULES 12)
    ldEl.textContent = fmtTick(state.people * getLaborEff());
}

// v8.2: renderCoreResources — оркестратор (v7.0: 39 строк → 4 подфункции)
function renderCoreResources(food) {
    renderCoreScience();
    renderCoreEquipment();
    renderCoreMeta();
}
// v8.2: renderCoreScience — наука (floor — дробная наука не читается)
function renderCoreScience() {
    const sciEl = document.getElementById('science');
    if (!sciEl) throw new Error('renderCoreScience: нет #science'); // v9.3: явный (CODING_RULES 12)
    sciEl.textContent = Math.floor(state.science);
}
// v11.12: renderCoreRoles УБРАН — узлы #priests/#woodworkers закомментированы в index.html
// (v1.8 B19: роли = доля труда в ползунках, статик-значения, не данные) — мёртвый код.
// v8.2: renderCoreEquipment — оснащённость (v5.2 B24: eq = consumed/people, 0→100%)
function renderCoreEquipment() {
    const eq = stickConsumption() / Math.max(1, state.people);
    const eqPct = Math.round(pct(eq * 100, 100)); // v11.48: pct — единая точка (refactor-pct-dup)
    const stEl = document.getElementById('stickTicks');
    if (!stEl) throw new Error('renderCoreEquipment: нет #stickTicks'); // v9.3: явный (CODING_RULES 12)
    stEl.textContent = eqPct + '%';
    const eqFill = document.getElementById('eq-fill');
    if (!eqFill) throw new Error('renderCoreEquipment: нет #eq-fill'); // v9.3: явный (CODING_RULES 12)
    eqFill.style.width = eqPct + '%';
}
// v8.2: renderCoreMeta — оркестратор (v11.4: 12→4 строки, 3 подфункции)
function renderCoreMeta() {
    renderCorePrestige();
    renderCoreTick();
    renderCoreVersion();
}
// v11.4: renderCorePrestige — ×mult (N=n)
function renderCorePrestige() {
    const prEl = document.getElementById('prestige');
    if (!prEl) throw new Error('renderCorePrestige: нет #prestige'); // v9.3: явный (CODING_RULES 12)
    prEl.textContent = '×' + fmtMult(prestigeMult()) + ' (N=' + (state.prestige||0) + ')'; // v11.64: fmtMult
}
// v11.4: renderCoreTick — номер тика
function renderCoreTick() {
    const tickEl = document.getElementById('tick');
    if (!tickEl) throw new Error('renderCoreTick: нет #tick');
    tickEl.textContent = state.tick;
}
// v11.4: renderCoreVersion — версия: title + #version (одна точка, v0.66: CONFIG.VERSION)
// v11.72 (refactor-coreversion-title): title — через setTitle (pattern CODING_RULES 12:
// все DOM-доступы core.js — throw; document в browser всегда есть, но консистентность важнее).
function setTitle(txt) {
    if (typeof document === 'undefined' || !document.title && document === null) {
        throw new Error('setTitle: нет document');
    }
    document.title = txt;
}
function renderCoreVersion() {
    const txt = 'Society ' + CONFIG.VERSION;
    setTitle(txt);
    const verEl = document.getElementById('version');
    if (!verEl) throw new Error('renderCoreVersion: нет #version');
    verEl.textContent = txt;
}
