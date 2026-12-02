// INIT
updateUI();
setInterval(gameTick, 1000);
// v0.79: tick-flash (визуализация тика: "чувствовать тик" — пульс на #tick, UI-only)
setInterval(function(){
    const tickEl = document.getElementById('tick');
    if (!tickEl) return;
    tickEl.classList.remove('tick-pulse');
    void tickEl.offsetWidth; // reflow — перезапуск animation
    tickEl.classList.add('tick-pulse');
}, 1000);
