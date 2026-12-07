// v12.242 (test-confirm-boundary): confirmAction + resetConfirmText — расширенные boundary-тесты.
// Gap: confirm_logic.js T1-T3 — только happy-path (confirm=true, точный текст).
// Не покрыты: confirm=false ветка, idempotency, пустой message, unicode message.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ confirmAction, resetConfirmText }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: confirmAction — confirm=true (happy-path, message проброшен)
{
    let captured = null;
    const orig = global.confirm;
    global.confirm = m => { captured = m; return true; };
    const r = API.confirmAction('test message');
    global.confirm = orig;
    check('C1: confirmAction(true) — message проброшен, результат true', r === true && captured === 'test message');
}

// C2: confirmAction — confirm=false (user отменил)
{
    const orig = global.confirm;
    global.confirm = m => false;
    const r = API.confirmAction('test cancel');
    global.confirm = orig;
    check('C2: confirmAction(false) — результат false', r === false);
}

// C3: confirmAction — пустой message
{
    let captured = 'NOT_SET';
    const orig = global.confirm;
    global.confirm = m => { captured = m; return true; };
    API.confirmAction('');
    global.confirm = orig;
    check('C3: confirmAction(empty) — пустая строка проброшена', captured === '');
}

// C4: confirmAction — unicode message (emoji)
{
    let captured = null;
    const orig = global.confirm;
    const msg = '🌳 Реродиться? '+ 'Test';
    global.confirm = m => { captured = m; return true; };
    API.confirmAction(msg);
    global.confirm = orig;
    check('C4: confirmAction(unicode) — emoji проброшен', captured === msg);
}

// C5: confirmAction — idempotent (2 вызова подряд)
{
    let calls = 0;
    const orig = global.confirm;
    global.confirm = m => { calls++; return true; };
    API.confirmAction('first');
    API.confirmAction('second');
    global.confirm = orig;
    check('C5: confirmAction ×2 — оба вызова сработали', calls === 2);
}

// C6: resetConfirmText — точный текст (регрессия confirm_logic T3)
{
    check('C6: resetConfirmText — точный текст', 
        API.resetConfirmText() === 'Ресет? Весь прогресс будет удалён.');
}

// C7: resetConfirmText — idempotent (2 вызова = тот же текст)
{
    const t1 = API.resetConfirmText();
    const t2 = API.resetConfirmText();
    check('C7: resetConfirmText ×2 — идемпотентен', t1 === t2);
}

// C8: resetConfirmText — содержит ключевые слова
{
    const text = API.resetConfirmText();
    check('C8: resetConfirmText — содержит "Ресет"', text.includes('Ресет'));
    check('C8: resetConfirmText — содержит "прогресс"', text.includes('прогресс'));
    check('C8: resetConfirmText — содержит "удалён"', text.includes('удалён'));
}

// C9: confirmAction — message = resetConfirmText() (integration pattern)
{
    let captured = null;
    const orig = global.confirm;
    const resetText = API.resetConfirmText();
    global.confirm = m => { captured = m; return true; };
    API.confirmAction(resetText);
    global.confirm = orig;
    check('C9: confirmAction(resetConfirmText()) — текст совпадает', captured === resetText);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
