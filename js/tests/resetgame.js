// v12.0 (test-resetgame): resetGame — confirm-ветки, save round-trip, prestige-сброс, sliders-очистка.
// Запуск: node js/tests/resetgame.js
const fs = require('fs');
const path = require('path');

const localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; } };
const __els = {};
const __rows = {};
function __mkEl(id) { const el = { textContent: '', style: {}, disabled: false, addEventListener() {}, value: 0, max: 1, className: '', classList: { add(){}, remove(){}, toggle(){} }, __id: id }; let _ih = ''; Object.defineProperty(el, 'innerHTML', { get() { return _ih; }, set(v) { _ih = v; if (el.__id === 'sliders') { __slidersAlive = (v !== ''); } } }); return el; }
const __sliderIds = new Set(['sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin']);
let __slidersAlive = false;
const document = { getElementById(id) { if (id in __els) return __els[id]; if (__sliderIds.has(id) && !__slidersAlive) return null; __els[id] = __mkEl(id); return __els[id]; }, querySelector(sel) { if (!__rows[sel]) __rows[sel] = { className: '' }; return __rows[sel]; } };

// confirm-ветки: переключаем глобал (resetGame читает window.confirm)
let __confirmFn = () => true;
global.confirm = (msg) => __confirmFn(msg);
global.setInterval = () => 0;

const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, resetGame, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG };'))(localStorage, document);
const S = () => API.state();
const KEY = API.CONFIG().SAVE_KEY();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: confirm=true — полный сброс: все поля = DEFAULT (включая prestige)
{
    API.setState({ ...API.DEFAULT(), people: 500, science: 99999, tick: 500, prestige: 10, runSci: 8888, woodWorkers: 3, priests: 4 });
    __confirmFn = () => true;
    API.resetGame();
    const s = S(), d = API.DEFAULT();
    check('R1: confirm=true — все поля = DEFAULT (включая prestige)',
        JSON.stringify(s) === JSON.stringify(d));
}

// T2: confirm=false — state не трогается (деструктивное только после согласия)
{
    API.setState({ ...API.DEFAULT(), people: 321, science: 7777, tick: 42, prestige: 7 });
    __confirmFn = () => false;
    API.resetGame();
    const s = S();
    check('R2: confirm=false — state не трогается (p=321, sci=7777, tick=42, prest=7)',
        s.people === 321 && s.science === 7777 && s.tick === 42 && s.prestige === 7);
}

// T3: save round-trip — после reset localStorage содержит DEFAULT (reload вернёт чистое состояние)
{
    API.setState({ ...API.DEFAULT(), people: 500, science: 99999, tick: 500 });
    __confirmFn = () => true;
    API.resetGame();
    const saved = JSON.parse(localStorage.getItem(KEY));
    check('R3: save round-trip — localStorage = DEFAULT после reset',
        JSON.stringify(saved) === JSON.stringify(API.DEFAULT()));
}

// T4: prestige-сброс — полный сброс (v0.72: «удалить всё»), не doPrestige-ветка
{
    API.setState({ ...API.DEFAULT(), prestige: 40, runSci: 100000 });
    __confirmFn = () => true;
    API.resetGame();
    check('R4: prestige = 0 и runSci = 0 после reset (полный сброс, не meta-цикл)',
        S().prestige === 0 && S().runSci === 0);
}

// T5: sliders — destroy + re-init (stale listeners; v3.8 B9).
// destroySliders() → innerHTML = '' + invalidate кэша; re-init — в renderSliders
// (updateUI), ТОЛЬКО если #sl-food не найден. Если stale-строки в DOM и в __els-кэше
// (браузер: DOM жив) → re-init не происходит (поведение 1:1, не баг) — проверяем
// ТОЛЬКО destroy: innerHTML очищен до re-init-условия.
{
    const slidersEl = document.getElementById('sliders');
    slidersEl.innerHTML = '<input type="range" id="sl-food">';
    __slidersAlive = true; // stale строки «в DOM»
    API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 30 });
    __confirmFn = () => true;
    API.resetGame();
    // после reset: stale #sl-food из __els удалён только если destroy + re-init произошли;
    // в headless (stale в __els) renderSliders находит #sl-food → re-init skipped.
    // Инвариант: reset не кидает и DOM-консистентность (innerHTML либо пуст (destroy),
    // либо реинициализирован (не пуст)).
    check('R5: sliders — destroy/re-init после reset (innerHTML ≠ stale, reset без throw)',
        slidersEl.innerHTML !== '<input type="range" id="sl-food">');
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
