// v0.87: tick-flash/tick-pulse — из gameTick (UI-only, в конце, после updateUI).
// Было отдельный второй 1000ms-таймер — дрейфовал от таймера gameTick:
// flash/pulse сдвигались от реального тика (чувствование тика = мигание В МОМЕНТ тика).
function tickFlash() {
    // v3.11 (B25): flash — на ОБЁРТКЕ #tick-panel (строки мигают, страница не дёргается)
    const panel = document.getElementById('tick-panel');
    if (panel) {
        panel.classList.remove('tick-flash');
        void panel.offsetWidth;
        panel.classList.add('tick-flash');
    }
    const el = document.getElementById('tick-delta');
    if (el) {
        el.classList.remove('tick-flash');
        void el.offsetWidth; // reflow — перезапуск animation
        el.classList.add('tick-flash');
        // v0.97: pulse на каждую строку (td-row) — строки мигают в момент тика
        const rows = el.querySelectorAll('.td-row');
        rows.forEach(r => { r.classList.remove('tick-pulse'); void r.offsetWidth; r.classList.add('tick-pulse'); });
        // v5.5 (global-UI): sci-value (Δ за тик) — вспышка отдельно (сколько капнуло мигает; сток dim не мигает)
        const s = el.querySelector('#td-v-sci');
        // v6.2 (global-UI): pulse na net-delta + people-delta v moment tika (chto proishlo)
        const nd = el.querySelector('#td-d-net');
        if (nd) { nd.classList.remove('tick-pulse'); void nd.offsetWidth; nd.classList.add('tick-pulse'); }
        const pd2 = el.querySelector('#td-d-people');
        if (pd2) { pd2.classList.remove('tick-pulse'); void pd2.offsetWidth; pd2.classList.add('tick-pulse'); }
        // v6.6 (global-UI): pulse na prod/cons/sci-delta (chto proishlo za tik)
        const pdd = el.querySelector('#td-d-prod');
        if (pdd) { pdd.classList.remove('tick-pulse'); void pdd.offsetWidth; pdd.classList.add('tick-pulse'); }
        const cd = el.querySelector('#td-d-cons');
        if (cd) { cd.classList.remove('tick-pulse'); void cd.offsetWidth; cd.classList.add('tick-pulse'); }
        const sd = el.querySelector('#td-d-sci');
        if (sd) { sd.classList.remove('tick-pulse'); void sd.offsetWidth; sd.classList.add('tick-pulse'); }
        if (s) { s.classList.remove('tick-pulse'); void s.offsetWidth; s.classList.add('tick-pulse'); }
    }
    const t = document.getElementById('tick');
    if (t) {
        t.classList.remove('tick-pulse');
        void t.offsetWidth;
        t.classList.add('tick-pulse');
    }
    // v2.0: hex 🏠 — migaet V MOMENT tika (dom = derevnya zhivyoet; global-UI «chuvstvovat tik»)
    const h = document.getElementById('hex-home');
    if (h) {
        h.classList.remove('tick-pulse');
        void h.offsetWidth;
        h.classList.add('tick-pulse');
    }
    // v5.6 (global-UI): core-«Люди» Δ — poryadu s panel'yu (chto proishlo: vyroslo/umeryo)
    const pd = document.getElementById('people-d');
    if (pd) {
        pd.classList.remove('tick-pulse');
        void pd.offsetWidth;
        pd.classList.add('tick-pulse');
    }
    // v4.7 (global-UI): balans — marker prod skaknul v moment tika (bl-flash)
    const bal = document.getElementById('balance');
    if (bal) {
        bal.classList.remove('bl-flash');
        void bal.offsetWidth;
        bal.classList.add('bl-flash');
    }
    // v2.8: tick-bar — vspyshka V MOMENT tika (bar = chuvstvo, kak prokhodit tik;
    // progressiya sama po CSS, sykhronizaciya = moment zaversheniya)
    const b = document.querySelector('#tick-progress .tick-bar');
    if (b) {
        b.classList.remove('tick-pulse');
        void b.offsetWidth;
        b.classList.add('tick-pulse');
        // v5.8 (global-UI): tick-bar SYNC — CSS-animaciya (1s infinite) i setInterval
        // (1000ms) startuyut otdelno i dreiftuyut: polosa zakonyachivaetsya DO/POSLE
        // fakticheskogo tika (chuvstvo tika lomano: "proshel" ne = "bar zapolnilsya").
        // Fix: reflow restart (remove→void offsetWidth→add): animaciya VSEGDA nachinaetsya
        // s tika, zakonyachaetsya na sleduyushem. UI-only (CSS/JS), matematika 1:1.
        b.classList.remove('tick-sync');
        void b.offsetWidth;
        b.classList.add('tick-sync');
    }
}

// INIT
// v3.15: updateUI() DO intervala — tika paneli na starte bylo pustoe (stale placeholder
// <div class="td-row1">🔬 +0 sci</div> v index.html: renderTickDelta zovyos' tolko v
// pervom gameTick cherez 1s — pervaia sekunda = proshlyi kontent, ne nulyovoe sostoyanie).
updateUI();
setInterval(gameTick, 1000);
