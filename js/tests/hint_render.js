// v12.60 (refactor-testfile-split): hint.js: renderHint-ветки + hintCapReached. v12.60: split из refactored.js.
// Файл: js/tests/hint_render.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintCapReached }');
const document = API.document;
const __els = API.__els;
const __rows = API.__rowsData;
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T5: hint — 4 ветки (v8.3 refactor-hint) ---
{
    const base = API.DEFAULT();
    // v11.20: hintEta удалена (мёртвая ветка) — sci=0 при живом state всё равно hintReady
    API.setState({ ...base, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(200);
    check('T5 hintEta убрана: sci=0 → hintReady (нет ~N тиков)', /готова к покупке/.test(__els['hint'].textContent) && !/через ~\d+ тиков/.test(__els['hint'].textContent));

    API.setState({ ...base, science: 100000, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(200);
    check('T5 hintReady: sci>=cost — готова к покупке', /готова к покупке/.test(__els['hint'].textContent));

    API.setState({ ...base, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, people: 10 });
    API.renderHint(200);
    check('T5 hintMaxedAll: все max — живёт сама', /живёт сама/.test(__els['hint'].textContent));

    // hintCapReached — чистая функция (ветка renderHint p>cap && terr<max; в живом state nextTarget() не null при terr<max — ветка на unit-уровне)
    API.setState({ ...base, people: 1200 });
    check('T5 hintCapReached: text p/cap + расширь территорию', /1200\/200 — расширь территорию/.test(API.hintCapReached(200)));
}


console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
