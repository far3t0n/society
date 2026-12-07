// progresslabel_boundary: renderProgress() label-логика — 0 direct unit-покрытия.
// progresslabel_boundary.js B1-B5: label → 'До ' + next.name / 'Апгрейды', idempotent, throw.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: next != null → label = 'До ' + next.name (default: lit cheapest)
let API = makeAPI(null, '{ renderProgress, nextTarget }');
API.renderProgress();
let labelEl = API.document.getElementById('progress-label');
let next = API.nextTarget();
check('B1: next != null → label = До <name>', labelEl.textContent === 'До ' + next.name);
check('B1b: label содержит имя апгрейда', labelEl.textContent.includes('грамотность'));

// B2: next = null (все maxed) → label = 'Апгрейды'
API = makeAPI(null, 'state.literacyLevel=400;state.yieldLevel=40;state.territoryLevel=10;return { renderProgress };', true);
API.renderProgress();
labelEl = API.document.getElementById('progress-label');
check('B2: все maxed → label = Апгрейды', labelEl.textContent === 'Апгрейды');

// B3: повторный вызов — label идемпотентен
API = makeAPI(null, '{ renderProgress }');
API.renderProgress();
let firstLabel = API.document.getElementById('progress-label').textContent;
API.renderProgress();
let secondLabel = API.document.getElementById('progress-label').textContent;
check('B3: idempotent (×2)', firstLabel === secondLabel);

// B4: DOM-нода #progress-label существует (AUTO_IDS в test_env.js)
API = makeAPI(null, '{ renderProgress }');
labelEl = API.document.getElementById('progress-label');
check('B4: #progress-label существует', labelEl !== null);

// B5: throw если #progress-label отсутствует (noAuto mode)
API = makeAPI(null, '{ renderProgress }');
API.noAuto(true);
let threw = false;
try {
    API.renderProgress();
} catch (e) {
    threw = e.message.includes('renderProgress');
}
check('B5: throw если #progress-label отсутствует', threw);

// B6: partial throw — #progress-bar отсутствует
API = makeAPI(null, '{ renderProgress }');
API.noAuto(true);
API.el('progress-label'); // создаём только label
threw = false;
try {
    API.renderProgress();
} catch (e) {
    threw = e.message.includes('renderProgress: нет #progress-bar');
}
check('B6: throw если #progress-bar отсутствует', threw);

// B7: partial throw — #progress-pct отсутствует
API = makeAPI(null, '{ renderProgress }');
API.noAuto(true);
API.el('progress-label');
API.el('progress-bar');
threw = false;
try {
    API.renderProgress();
} catch (e) {
    threw = e.message.includes('renderProgress: нет #progress-pct');
}
check('B7: throw если #progress-pct отсутствует', threw);

// B8: label не мутируется после gameTick
API = makeAPI(null, '{ renderProgress, gameTick }');
API.renderProgress();
let beforeTick = API.document.getElementById('progress-label').textContent;
API.gameTick();
API.renderProgress();
let afterTick = API.document.getElementById('progress-label').textContent;
check('B8: label стабилен после gameTick', beforeTick === afterTick);

// B9: label зависит от state (lit maxed → yld)
API = makeAPI(null, 'state.literacyLevel=400;return { renderProgress };', true);
API.renderProgress();
labelEl = API.document.getElementById('progress-label');
check('B9: lit maxed → label = До урожайность', labelEl.textContent.includes('урожайность'));

// B10: чистая функция (label не зависит от side-effects)
API = makeAPI(null, '{ renderProgress }');
API.renderProgress();
let first = API.document.getElementById('progress-label').textContent;
API.renderProgress();
let second = API.document.getElementById('progress-label').textContent;
check('B10: label pure (нет side-effects)', first === second);

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('progresslabel_boundary: ALL PASS');