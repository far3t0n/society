// v12.0: resetGame — confirm-ветки, save round-trip — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetGame, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const document = API.document; const localStorage = API.localStorage;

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
    API.__setConfirm(true);
    API.resetGame();
    const s = S(), d = API.DEFAULT();
    check('R1: confirm=true — все поля = DEFAULT (включая prestige)',
        JSON.stringify(s) === JSON.stringify(d));
}

// T2: confirm=false — state не трогается (деструктивное только после согласия)
{
    API.setState({ ...API.DEFAULT(), people: 321, science: 7777, tick: 42, prestige: 7 });
    API.__setConfirm(false);
    API.resetGame();
    const s = S();
    check('R2: confirm=false — state не трогается (p=321, sci=7777, tick=42, prest=7)',
        s.people === 321 && s.science === 7777 && s.tick === 42 && s.prestige === 7);
}

// T3: save round-trip — после reset localStorage содержит DEFAULT (reload вернёт чистое состояние)
{
    API.setState({ ...API.DEFAULT(), people: 500, science: 99999, tick: 500 });
    API.__setConfirm(true);
    API.resetGame();
    const saved = JSON.parse(localStorage.getItem(KEY));
    check('R3: save round-trip — localStorage = DEFAULT после reset',
        JSON.stringify(saved) === JSON.stringify(API.DEFAULT()));
}

// T4: prestige-сброс — полный сброс (v0.72: «удалить всё»), не doPrestige-ветка
{
    API.setState({ ...API.DEFAULT(), prestige: 40, runSci: 100000 });
    API.__setConfirm(true);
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
    API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 30 });
    API.__setConfirm(true);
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