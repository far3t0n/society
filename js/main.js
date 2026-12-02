// v0.87: tick-flash/tick-pulse — из gameTick (UI-only, в конце, после updateUI).
// Было отдельный второй 1000ms-таймер — дрейфовал от таймера gameTick:
// flash/pulse сдвигались от реального тика (чувствование тика = мигание В МОМЕНТ тика).
function tickFlash() {
    const el = document.getElementById('tick-delta');
    if (el) {
        el.classList.remove('tick-flash');
        void el.offsetWidth; // reflow — перезапуск animation
        el.classList.add('tick-flash');
    }
    const t = document.getElementById('tick');
    if (t) {
        t.classList.remove('tick-pulse');
        void t.offsetWidth;
        t.classList.add('tick-pulse');
    }
}

// INIT
updateUI();
setInterval(gameTick, 1000);
