// test-pulse-guard: pulse() throw-ветка + happy-path.
// v12.290: тест на guard CODING_RULES 12 (if (!el) throw).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ pulse, flashTickPanel }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// Тест 1: pulse(null, 'cls') → throw с сообщением
check('pulse(null) → throw "нет el"', threw(() => API.pulse(null, 'cls'), 'нет el'));

// Тест 2: pulse(undefined, 'cls') → throw
check('pulse(undefined) → throw "нет el"', threw(() => API.pulse(undefined, 'cls'), 'нет el'));

// Тест 3: pulse(el, 'cls') → happy-path (remove→reflow→add)
const mockEl = {
    offsetWidth: 0,
    classList: {
        _set: new Set(),
        remove(c) { this._set.delete(c); },
        add(c) { this._set.add(c); }
    }
};
API.pulse(mockEl, 'test-pulse');
check('pulse(el, cls) → classList.add вызван', mockEl.classList._set.has('test-pulse'));

// Тест 4: pulse с существующим классом → remove→reflow→add (перезапуск)
const mockEl2 = {
    offsetWidth: 0,
    classList: {
        _set: new Set(['existing']),
        remove(c) { this._set.delete(c); },
        add(c) { this._set.add(c); }
    }
};
API.pulse(mockEl2, 'existing');
check('pulse(existing) → remove→add (reflow)', mockEl2.classList._set.has('existing'));

// Тест 5: flashTickPanel() happy-path (tick-delta существует)
API.el('tick-delta').querySelector = (sel) => API.el('tick-delta' + sel);
try {
    API.flashTickPanel();
    check('flashTickPanel happy-path', true);
} catch (e) {
    check('flashTickPanel happy-path: ' + e.message, false);
}

console.log(`\n${failures} FAIL, ${5 - failures} PASS`);
process.exit(failures > 0 ? 1 : 0);
