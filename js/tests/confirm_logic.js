// v12.68 (refactor-confirm-logic): confirmAction + resetConfirmText.
// v12.175 (ui-remove-prestige): prestigeConfirmText удалён (prestige UI убран).
// T1: confirmAction — пробрасывает message в confirm() (headless: confirm=true).
// T3: resetConfirmText — точный текст.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const API = makeAPI(null, '{ confirmAction, resetConfirmText, prestigeInfo, state: () => state, setState: s => { state = s; } }');

// T1: confirmAction — message → confirm() (headless stub возвращает true, но аргумент важен)
{
    let captured = null;
    const orig = global.confirm;
    global.confirm = m => { captured = m; return true; };
    const r = API.confirmAction('test msg');
    global.confirm = orig;
    check('T1: confirmAction — message проброшен в confirm, результат true', r === true && captured === 'test msg');
}

// v12.175: T2 prestigeConfirmText — УДАЛЁН (prestige UI убран из index.html).
// Бэкенд (prestigeN/prestigeMult) не тронут.

// T3: resetConfirmText — точный текст
{
    process.on('exit', () => process.exit(failures ? 1 : 0));
}
{
    check('T3: resetConfirmText — точный текст', API.resetConfirmText() === 'Ресет? Весь прогресс будет удалён.');
}
