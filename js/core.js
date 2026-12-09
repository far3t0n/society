// v11.59 (refactor-ui-split): core-рендер из ui.js (CODING_RULES 8: один файл = один модуль).
// renderCore + 7 подфункций — перенос дословный, поведение 1:1.
// Ядро: люди, eff, потребление, роли, наука, палки, тик
// v12.475: accept pre-computed stickCons (optimization — avoid duplicate stickConsumption() call)
function renderCore(food, noTick, d, stickCons) { // v12.87: d = Δ за тик (единая точка, updateUI)
    renderCorePeople(noTick, d);
    renderCoreResources(food, noTick, stickCons);
}

// v7.0: renderCorePeople — население + Δ (v5.6) + труд (v1.7/v2.6)
// v12.87: d — из updateUI (единая точка), не lastTick (stale).
// v12.270 (refactor-dom-query-cache-corepeople): кэш DOM-элементов (паттерн sliders.js SLIDER_ELS)
// v12.441 (optimize-core-resources-dom-cache): CORE_ELS — единый кэш всех core-узлов
// (люди/труд/наука/оснащение/тик/версия). Все id статичны в index.html.
// Паттерн v12.400 (formatters.js) / v12.404 (main.js) / v12.416 (tickdelta.js).
const CORE_ELS = {};
// v12.441: id-таблица core-узлов (CODING_RULES 3: единая точка id) — используется coreEl().
const CORE_EL_IDS = {
    people: 'people', labor: 'labor', laborDays: 'labor-days',
    science: 'science', stickTicks: 'stickTicks', eqFill: 'eq-fill',
    tick: 'tick', version: 'version',
};
// v12.472 (refactor-coreels-use-coreel): coreEls() через coreEl() — дедуп getElementById + throw-guard.
// Было: 3 прямых getElementById + 3 inline-throw (дубль coreEl v12.441). Стало: coreEl('people','coreEls') ×3.
// Поведение 1:1: throw-тексты 'coreEls: нет #<id>' (fnName='coreEls'), кэш CORE_ELS, ключи = CORE_EL_IDS.
function coreEls() {
    if (CORE_ELS.people) return CORE_ELS;
    CORE_ELS.people = coreEl('people', 'coreEls');
    CORE_ELS.labor = coreEl('labor', 'coreEls');
    CORE_ELS.laborDays = coreEl('laborDays', 'coreEls');
    return CORE_ELS;
}
// v12.441 (optimize-core-resources-dom-cache): coreEl(key, fnName) — getElementById ×1 на ключ
// (кэш CORE_ELS); throw-guard с ЯВНЫМ именем функции (CODING_RULES 12 + layout.js v9.3
// проверяет точный текст throw'а). Поведение 1:1 с getElementById + throw; кэш даёт
// повторный вызов без getElementById.
function coreEl(key, fnName) {
    if (key in CORE_ELS) return CORE_ELS[key];
    const el = document.getElementById(CORE_EL_IDS[key]);
    if (!el) throw new Error(fnName + ': нет #' + CORE_EL_IDS[key]);
    CORE_ELS[key] = el;
    return el;
}

function renderCorePeople(noTick, d) {
    const els = coreEls();
    els.people.textContent = fmtTick(state.people); // v12.92 (bug-donut-static): дробный people видно
    tdDeltaCell('people-d', d.people, CONFIG.UI.EPSILON, false, 'st-delta', noTick);
    els.labor.textContent = fmtMult(getLaborEff());
    // v12.505 (task 040): laborDays = people×eff + stickBonusLabor (палки = bonus labor)
    els.laborDays.textContent = fmtTick(state.people * getLaborEff() + stickBonusLabor());
}
function invalidateCoreEls() {
    for (const k of Object.keys(CORE_ELS)) delete CORE_ELS[k];
}

// v8.2: renderCoreResources — оркестратор (v7.0: 39 строк → 4 подфункции)
// v12.475: accept pre-computed stickCons (optimization — avoid duplicate stickConsumption() call)
function renderCoreResources(food, noTick, stickCons) { // v12.150: noTick (renderCoreTick)
    renderCoreScience();
    renderCoreEquipment(stickCons);
    renderCoreMeta(noTick); // v12.150: noTick в цепочку
}
// v12.110: renderCoreScience — дробный сток fmtTick (was fmtFloor: остаток <1 скрывался)
// v12.441 (optimize-core-resources-dom-cache): coreEl('science') — кэш #science (было getElementById ×тик)
function renderCoreScience() {
    const sciEl = coreEl('science', 'renderCoreScience');
    sciEl.textContent = fmtTick(state.science); // v12.110 (ui-science-stock-fmt): дробный сток (tickScience += rate — дробный, паттерн v12.106 td-v-sci)
}
// v11.12: renderCoreRoles УБРАН — узлы #priests/#woodworkers закомментированы в index.html
// (v1.8 B19: роли = доля труда в ползунках, статик-значения, не данные) — мёртвый код.
// v8.2: renderCoreEquipment — оснащённость (v5.2 B24: eq = consumed/people, 0→100%)
// v12.475: stickCons — pre-computed из food.stickConsumption (или live stickConsumption())
function renderCoreEquipment(stickCons) {
    if (stickCons === undefined) stickCons = stickConsumption();
    const eq = stickCons / Math.max(1, state.people);
    const eqPct = Math.round(pct(eq * CONFIG.UI.PERCENT, CONFIG.UI.PERCENT)); // v11.48: pct — единая точка (refactor-pct-dup); v12.554 (task 135): 100 → CONFIG.UI.PERCENT
    const stEl = coreEl('stickTicks', 'renderCoreEquipment'); // v12.441: кэш
    stEl.textContent = eqPct + '%';
    const eqFill = coreEl('eqFill', 'renderCoreEquipment'); // v12.441: кэш
    eqFill.style.width = eqPct + '%';
    // v12.92 (bug-donut-static): eq-0 — тонкая пульсирующая линия при 0% (не мёртвая полоса)
    eqFill.classList.toggle('eq-0', eqPct <= 0);
}
// v8.2: renderCoreMeta — оркестратор (v11.4: 12→4 строки, 3 подфункции)
function renderCoreMeta(noTick) { // v12.150: noTick в цепочку
    // v12.175 (ui-remove-prestige): renderCorePrestige убран (stat удалён из index.html).
    // v12.187 (refactor-dead-prestige-render): функция удалена (CODING_RULES 11 — мёртвый код).
    // Бэкенд (prestigeMult) — НЕ тронут (не ломает тесты).
    renderCoreTick(noTick); // v12.150: noTick (было: undefined → stale pos-бейдж)
    renderCoreVersion();
}
// v11.4: renderCoreTick — номер тика + Δ-бейдж (v12.148 ui-tick-delta-signals, паттерн renderCorePeople):
// #tick = tdDeltaCell (Δ=1 pos-бейдж — сигнал тика v11.19, noTick → ''), номер тика = state.tick (fmtTick).
function renderCoreTick(noTick) {
    const tickEl = coreEl('tick', 'renderCoreTick'); // v12.441: кэш
    tdDeltaCell('tick', 1, CONFIG.UI.EPSILON, true, 'st-delta', noTick);
    tickEl.textContent = fmtTick(state.tick); // v11.19: signal = className (pos), text = номер тика (паттерн tickdelta_signals T1: '5' + st-delta pos)
}
// v11.4: renderCoreVersion — версия: title + #version (одна точка, v0.66: CONFIG.VERSION)
// v11.72 (refactor-coreversion-title): title — через setTitle (pattern CODING_RULES 12:
// все DOM-доступы core.js — throw; document в browser всегда есть, но консистентность важнее).
function setTitle(txt) {
    if (typeof document === 'undefined') {
        throw new Error('setTitle: нет document');
    }
    document.title = txt;
}
function renderCoreVersion() {
    const txt = 'Society ' + CONFIG.VERSION;
    setTitle(txt);
    const verEl = coreEl('version', 'renderCoreVersion'); // v12.441: кэш
    verEl.textContent = txt;
}

if (typeof module !== 'undefined') module.exports = { CORE_ELS, CORE_EL_IDS, coreEls, coreEl, invalidateCoreEls };