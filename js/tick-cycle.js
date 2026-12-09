// v12.202 (ui-tick-cycle-implement P1): часы с покраской круга — макет A3.
// Базовый серый круг + синяя дуга (растёт 0→360° за CYCLE_MS) + часовая стрелка
// (rotate 0→360 за CYCLE_MS). При замыкании дуги (360°) — тик, сброс покраски.
// Reflow-restart паттерн (v0.97): JS сбрасывает dashoffset=565 в момент тика —
// синхронно с gameTick (не дрейфует как CSS animation infinite).
// Фиксированный размер 200×200 (viewBox 0 0 200 200), без цифр/слов.

// v12.206 (ui-tick-cycle-sync P0): CYCLE_MS = CONFIG.TICK_MS — единая точка (CODING_RULES 3).
// Было CYCLE_MS=4000 (4s) при тике 1s — цикл был в 4 раза длиннее тика: пользователь видел
// «часы крутятся 1 раз и все, пока катятся — проходит 4 тика». Теперь дуга рисуется за 1 тик.
const CYCLE_MS = CONFIG.TICK_MS;

// v12.417 (optimize-tickcycle-dom-cache): DOM-кэш для часов (tick-cycle-paint/hand).
// resetTickCycle вызывается каждый тик (tickFlash, main.js), но узлы статичны в index.html.
// Паттерн v12.404 (main.js) / v12.400 (formatters.js): кэш уменьшает DOM-операции.
const cycleDomCache = {};

// v12.486 (task 025): длина дуги из CONFIG (CODING_RULES 10 — нет магических чисел).
const DASH_LEN = String(CONFIG.TICK_CYCLE.DASH_LEN);

function getCycleEl(id) {
    if (!(id in cycleDomCache)) {
        cycleDomCache[id] = document.getElementById(id);
    }
    return cycleDomCache[id];
}

// v12.417: сброс кэша — вызывать при пересоздании DOM (тесты с hide(id) / throw-кейсы).
function invalidateTickCycleCache() {
    for (const k of Object.keys(cycleDomCache)) delete cycleDomCache[k];
}

// v12.202: initTickCycle — CSS animation infinite вместо transition.
// Bug-fix v12.274: transition не перезапускается при repeat-циклах → стрелка замирает после 1 оборота.
// Решение: CSS @keyframes animation с infinite (автоматический repeat).
function initTickCycle() {
    const paint = getCycleEl('tick-cycle-paint');
    const hand = getCycleEl('tick-cycle-hand');
    if (!paint) throw new Error('initTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('initTickCycle: нет #tick-cycle-hand');
    // CSS animation: дуга растёт DASH_LEN→0 за CYCLE_MS, стрелка rotate 0→360 за CYCLE_MS, infinite repeat.
    paint.style.animation = 'tick-paint ' + CYCLE_MS + 'ms linear infinite';
    hand.style.animation = 'tick-hand ' + CYCLE_MS + 'ms linear infinite';
    // Начальное состояние (animation перезаписывает).
    paint.style.strokeDashoffset = DASH_LEN;
    hand.style.transform = 'rotate(0deg)';
}

// v12.202: resetTickCycle — синхронизация с тиком (перезапуск animation).
// Bug-fix v12.274: animation-play-state:running → reset → reflow → running.
// v12.603 (task 239): разбивка resetTickCycle на resetCycleAnim + resetCycleStyle
function resetCycleAnim(paint, hand, state) {
    paint.style.animationPlayState = state;
    hand.style.animationPlayState = state;
}

function resetCycleStyle(paint, hand) {
    paint.style.strokeDashoffset = DASH_LEN;
    hand.style.transform = 'rotate(0deg)';
}

function resetTickCycle() {
    const paint = getCycleEl('tick-cycle-paint');
    const hand = getCycleEl('tick-cycle-hand');
    if (!paint) throw new Error('resetTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('resetTickCycle: нет #tick-cycle-hand');
    
    resetCycleAnim(paint, hand, 'paused');
    resetCycleStyle(paint, hand);
    void paint.offsetWidth;  // Reflow — фиксируем сброс
    resetCycleAnim(paint, hand, 'running');
}

// v12.202: export API для тестов (singleton scope, не модуль)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CYCLE_MS, DASH_LEN, initTickCycle, resetTickCycle, getCycleEl, invalidateTickCycleCache, cycleDomCache };
}