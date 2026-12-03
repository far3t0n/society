// test-buttonsprestige: renderButtonsPrestige — 4 behavior-теста (4 ветки:
// locked, open, capped, missing-DOM throw). v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderButtonsPrestige, CONFIG }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }
function threw(fn, msgPart) { try { fn(); return false; } catch (e) { return e.message.includes(msgPart); } }

// P1: runSci=0 → locked, текст "0/5000 науки за run (потом)"
{ API.setState({ ...API.DEFAULT() });
  API.renderButtonsPrestige();
  check('P1: runSci=0 → disabled=true', __els['btn-prestige'].disabled === true);
  check('P1: locked-text = 0/5000 науки за run (потом)',
    __els['prestige-cost'].textContent === '0/' + API.CONFIG.PRESTIGE.SCIENCE_DIV + ' науки за run (потом)',
    __els['prestige-cost'].textContent); }

// P2: runSci=9999 → open, +1 очко, ×1.00 → ×1.25
{ API.setState({ ...API.DEFAULT(), runSci: 9999 });
  API.renderButtonsPrestige();
  check('P2: runSci=9999 → disabled=false', __els['btn-prestige'].disabled === false);
  check('P2: open-text "9999 за run → +1 (×1.00 → ×1.25 навсегда)"',
    __els['prestige-cost'].textContent === '9999 за run → +1 (×1.00 → ×1.25 навсегда)',
    __els['prestige-cost'].textContent); }

// P3: capped (prestige=40) → "(макс)" в тексте, nextMult = CAP-мульт (не выше)
{ API.setState({ ...API.DEFAULT(), runSci: 9999, prestige: API.CONFIG.PRESTIGE.CAP });
  API.renderButtonsPrestige();
  const txt = __els['prestige-cost'].textContent;
  check('P3: capped → "(макс)" в тексте', txt.includes('(макс)'), txt);
  const capMult = 1 + API.CONFIG.PRESTIGE.CAP * API.CONFIG.PRESTIGE.MULT_STEP;
  check('P3: capped → nextMult = CAP-мульт', txt.includes('→ ×' + capMult.toFixed(2) + ' (макс)'), txt); }

// P4: нет #btn-prestige → throw (CODING_RULES 12: явно, не молча)
{ API.noAuto(true); delete __els['btn-prestige'];
  check('P4: нет #btn-prestige → throw "renderButtonsPrestige: нет #btn-prestige"',
    threw(() => API.renderButtonsPrestige(), 'renderButtonsPrestige: нет #btn-prestige'));
  API.noAuto(false); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
