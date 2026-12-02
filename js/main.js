// INIT
updateUI();
setInterval(gameTick, 1000);
// v0.80: tick-flash (визуализация тика: «последний тик» мигает — чувствование тика, UI-only)
setInterval(function(){
    // v0.83: + tick-pulse на счётчике тиков (v0.79 добавил CSS, но class никто не добавлял — мёртвый код)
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
}, 1000);
