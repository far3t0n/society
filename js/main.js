// INIT
updateUI();
setInterval(gameTick, 1000);
// v0.80: tick-flash (визуализация тика: «последний тик» мигает — чувствование тика, UI-only)
setInterval(function(){
    const el = document.getElementById('tick-delta');
    if (!el) return;
    el.classList.remove('tick-flash');
    void el.offsetWidth; // reflow — перезапуск animation
    el.classList.add('tick-flash');
}, 1000);
