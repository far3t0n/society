// test-progress-throw: progress.js throw-пути — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждый throw. v12.17: фабрика из test_env.js (был свой mkEl/document/files).
// v12.495: progressEls кэш — сбрасывать перед throw-тестом (monkey-patch getElementById).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderProgress, nextTarget, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, invalidateProgressEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    const ok = fn();
    API.document.getElementById = r;
    return ok;
}

API.setState({ ...API.DEFAULT(), people: 100, science: 10 });

// progressEl (через renderProgress): missing #progress-label → throw
// v12.495: progressEls кэш сбрасывать перед throw-тестом (monkey-patch)
check('throw: renderProgress нет #progress-label',
  hide('progress-label', () => threw(() => { if (API.invalidateProgressEls) API.invalidateProgressEls(); API.renderProgress(); }, 'нет #progress-label')));
// missing #progress-bar → throw (label найден, bar — нет)
check('throw: renderProgress нет #progress-bar',
  hide('progress-bar', () => threw(() => { if (API.invalidateProgressEls) API.invalidateProgressEls(); API.renderProgress(); }, 'нет #progress-bar')));
// missing #progress-pct → throw
check('throw: renderProgress нет #progress-pct',
  hide('progress-pct', () => threw(() => { if (API.invalidateProgressEls) API.invalidateProgressEls(); API.renderProgress(); }, 'нет #progress-pct')));
// все maxed: missing #progress-bar → throw (макс-ветка)
const s = API.DEFAULT();
s.literacyLevel = 400; s.yieldLevel = 40; s.territoryLevel = 10;
API.setState(s);
check('throw: renderProgress (все maxed) нет #progress-bar',
  hide('progress-bar', () => threw(() => { if (API.invalidateProgressEls) API.invalidateProgressEls(); API.renderProgress(); }, 'нет #progress-bar')));
// nextTarget: все maxed → null (нет throw)
check('nextTarget: все maxed → null', API.nextTarget() === null);

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
