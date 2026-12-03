// v12.68 (refactor-confirm-logic): confirmAction + prestigeConfirmText + resetConfirmText.
// T1: confirmAction — пробрасывает message в confirm() (headless: confirm=true).
// T2: prestigeConfirmText — точный текст (181 символ, как было inline).
// T3: resetConfirmText — точный текст.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const API = makeAPI(null, '{ confirmAction, prestigeConfirmText, resetConfirmText, prestigeInfo, state: () => state, setState: s => { state = s; } }');

// T1: confirmAction — message → confirm() (headless stub возвращает true, но аргумент важен)
{
    let captured = null;
    const orig = global.confirm;
    global.confirm = m => { captured = m; return true; };
    const r = API.confirmAction('test msg');
    global.confirm = orig;
    check('T1: confirmAction — message проброшен в confirm, результат true', r === true && captured === 'test msg');
}

// T2: prestigeConfirmText — точный текст (N=2, M: 1 → 1.5)
{
    const txt = API.prestigeConfirmText({ n: 2, currentMult: 1, nextMult: 1.5 });
    const expected = '🌳 Дерево переродилось?\n+2 очков (×1.00 → ×1.50 навсегда).\nВесь прогресс run будет удалён.';
    check('T2: prestigeConfirmText — точный текст (N=2, ×1→×1.5)', txt === expected);
}

// T3: resetConfirmText — точный текст
{
    process.on('exit', () => process.exit(failures ? 1 : 0));
}
{
    check('T3: resetConfirmText — точный текст', API.resetConfirmText() === 'Ресет? Весь прогресс будет удалён.');
}
