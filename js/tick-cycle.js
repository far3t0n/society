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

// v12.202: initTickCycle — transition duration из CYCLE_MS, стартовое состояние.
// Reflow-restart: CSS transition управляется через JS (paint.style.transition).
function initTickCycle() {
    const paint = document.getElementById('tick-cycle-paint');
    const hand = document.getElementById('tick-cycle-hand');
    if (!paint) throw new Error('initTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('initTickCycle: нет #tick-cycle-hand');
    // Transition: dashoffset 565→0 за CYCLE_MS (дуга растёт); стрелка rotate 0→360.
    paint.style.transition = 'stroke-dashoffset ' + CYCLE_MS + 'ms linear';
    hand.style.transition = 'transform ' + CYCLE_MS + 'ms linear';
    // Начальное состояние: дуга пуста (565), стрелка на 12 (0°).
    paint.style.strokeDashoffset = '565';
    hand.style.transform = 'rotate(0deg)';
}

// v12.202: resetTickCycle — при каждом тике (360° замыкание = новый тик).
// Reflow-restart паттерн (v0.97): remove transition → сброс → reflow → restore → анимация.
function resetTickCycle() {
    const paint = document.getElementById('tick-cycle-paint');
    const hand = document.getElementById('tick-cycle-hand');
    if (!paint) throw new Error('resetTickCycle: нет #tick-cycle-paint');
    if (!hand) throw new Error('resetTickCycle: нет #tick-cycle-hand');
    // Remove transition — сброс без анимации
    paint.style.transition = 'none';
    hand.style.transition = 'none';
    // Сброс в стартовое состояние
    paint.style.strokeDashoffset = '565';
    hand.style.transform = 'rotate(0deg)';
    // Reflow (void offsetWidth) — фиксируем сброс перед рестартом
    void paint.offsetWidth;
    // Restore transition + целевое состояние (анимация заново)
    paint.style.transition = 'stroke-dashoffset ' + CYCLE_MS + 'ms linear';
    hand.style.transition = 'transform ' + CYCLE_MS + 'ms linear';
    paint.style.strokeDashoffset = '0';
    hand.style.transform = 'rotate(360deg)';
}

// v12.202: export API для тестов (singleton scope, не модуль)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CYCLE_MS, initTickCycle, resetTickCycle };
}