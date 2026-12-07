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

// v12.202: initTickCycle — CSS animation infinite вместо transition.
// Bug-fix v12.274: transition не перезапускается при repeat-циклах → стрелка замирает после 1 оборота.
// Решение: CSS @keyframes animation с infinite (автоматический repeat).
function initTickCycle() {
    const paint = document.getElementById('tick-cycle-paint');
    const hand = document.getElementById('tick-cycle-hand');
    if (!paint) throw new Error('initTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('initTickCycle: нет #tick-cycle-hand');
    // CSS animation: дуга растёт 565→0 за CYCLE_MS, стрелка rotate 0→360 за CYCLE_MS, infinite repeat.
    paint.style.animation = 'tick-paint ' + CYCLE_MS + 'ms linear infinite';
    hand.style.animation = 'tick-hand ' + CYCLE_MS + 'ms linear infinite';
    // Начальное состояние (animation перезаписывает).
    paint.style.strokeDashoffset = '565';
    hand.style.transform = 'rotate(0deg)';
}

// v12.202: resetTickCycle — синхронизация с тиком (перезапуск animation).
// Bug-fix v12.274: animation-play-state:running → reset → reflow → running.
function resetTickCycle() {
    const paint = document.getElementById('tick-cycle-paint');
    const hand = document.getElementById('tick-cycle-hand');
    if (!paint) throw new Error('resetTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('resetTickCycle: нет #tick-cycle-hand');
    // Stop animation.
    paint.style.animationPlayState = 'paused';
    hand.style.animationPlayState = 'paused';
    // Сброс в стартовое состояние.
    paint.style.strokeDashoffset = '565';
    hand.style.transform = 'rotate(0deg)';
    // Reflow (void offsetWidth) — фиксируем сброс перед рестартом.
    void paint.offsetWidth;
    // Restart animation.
    paint.style.animationPlayState = 'running';
    hand.style.animationPlayState = 'running';
}

// v12.202: export API для тестов (singleton scope, не модуль)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CYCLE_MS, initTickCycle, resetTickCycle };
}