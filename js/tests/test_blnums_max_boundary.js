// test-blnums-max-boundary (v12.448, P3 generated): blNums() max-параметр boundary M1-M15.
// Gap после balance_render.js B1-B5 (net-классы) и blnum_blsc_boundary.js B11-B15 (fmtSigned/fmtTick).
// 0 прямых тестов на max-значения: 0, дробные, Infinity, NaN, отрицательные, структура 3-span.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ blNums, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// M1: max=0 → fmtTick(0)="0"
(function () {
    const n = API.blNums({ consumption: 0, produced: 0, netSurplus: 0 }, 0);
    check('M1 blNums: max=0 → "0"', n.includes('>0</span>') && n.includes('>0<'));
})();

// M2: max=0.5 → fmtTick(0.5)="0.50" (2dp)
(function () {
    const n = API.blNums({ consumption: 0, produced: 0.5, netSurplus: 0.5 }, 0.5);
    check('M2 blNums: max=0.5 → "0.50"', n.includes('>0.50<'));
})();

// M3: max=1 → fmtTick(1)="1"
(function () {
    const n = API.blNums({ consumption: 0, produced: 1, netSurplus: 1 }, 1);
    check('M3 blNums: max=1 → "1"', n.includes('>1<') && !n.includes('>1.00<'));
})();

// M4: max=99.99 → fmtTick(99.99)="99.99"
(function () {
    const n = API.blNums({ consumption: 50, produced: 99.99, netSurplus: 49.99 }, 99.99);
    check('M4 blNums: max=99.99 → "99.99"', n.includes('>99.99<'));
})();

// M5: max=100 → fmtTick(100)="100"
(function () {
    const n = API.blNums({ consumption: 50, produced: 100, netSurplus: 50 }, 100);
    check('M5 blNums: max=100 → "100"', n.includes('>100<'));
})();

// M6: max=1e6 → fmtTick(1000000)="1000000"
(function () {
    const n = API.blNums({ consumption: 500000, produced: 1000000, netSurplus: 500000 }, 1000000);
    check('M6 blNums: max=1e6 → "1000000"', n.includes('>1000000<'));
})();

// M7: max=0.001 → fmtTick(0.001)="0" (floor < 0.01, DECIMALS_TICK=2)
(function () {
    const n = API.blNums({ consumption: 0, produced: 0.001, netSurplus: 0.001 }, 0.001);
    check('M7 blNums: max=0.001 → "0" (floor)', n.includes('>0</span>') || n.includes('>0.00<'));
})();

// M8: max=Infinity → fmtTick(Infinity)="—" или "Infinity" (проверяем что не throw)
(function () {
    try {
        const n = API.blNums({ consumption: 0, produced: Infinity, netSurplus: Infinity }, Infinity);
        check('M8 blNums: max=Infinity → не throw, строка содержит "Infinity" или "—" или "∞"',
            n.includes('Infinity') || n.includes('—') || n.includes('∞'));
    } catch (e) {
        check('M8 blNums: max=Infinity → throw', false);
    }
})();

// M9: max=-5 → fmtTick(-5)="-5" (отрицательный max — edge case, blScale guard не вызван)
(function () {
    const n = API.blNums({ consumption: 0, produced: -5, netSurplus: -5 }, -5);
    check('M9 blNums: max=-5 → "-5"', n.includes('>-5<'));
})();

// M10: max=NaN → fmtTick(NaN)="NaN" или "—" (проверяем что не throw)
(function () {
    try {
        const n = API.blNums({ consumption: 0, produced: NaN, netSurplus: NaN }, NaN);
        check('M10 blNums: max=NaN → не throw, строка содержит "NaN" или "—" или "0"',
            n.includes('NaN') || n.includes('—') || n.includes('>0<'));
    } catch (e) {
        check('M10 blNums: max=NaN → throw', false);
    }
})();

// M11: структура blNums — 3 span в порядке 0/net/max
(function () {
    const n = API.blNums({ consumption: 40, produced: 60, netSurplus: 20 }, 80);
    const parts = n.split('</span>');
    check('M11 blNums: структура — 3 span', parts.length === 4); // 3 </span> → 4 parts
    check('M11 blNums: первый span "0"', parts[0].includes('>0</span>') || parts[0].endsWith('>0'));
    // после split: parts[2]="<span>80" (начало 3-го span с его контентом)
    check('M11 blNums: третий span max "80"', parts[2] && parts[2].includes('>80'));
})();

// M12: blNums не мутирует food-объект
(function () {
    const food = { consumption: 40, produced: 60, netSurplus: 20 };
    const before = JSON.stringify(food);
    API.blNums(food, 80);
    const after = JSON.stringify(food);
    check('M12 blNums: не мутирует food', before === after);
})();

// M13: blNums idempotent ×2
(function () {
    const food = { consumption: 40, produced: 60, netSurplus: 20 };
    const n1 = API.blNums(food, 80);
    const n2 = API.blNums(food, 80);
    check('M13 blNums: idempotent ×2', n1 === n2);
})();

// M14: max-число всегда в третьем span (net во втором)
(function () {
    const n = API.blNums({ consumption: 30, produced: 50, netSurplus: 20 }, 70);
    const spans = n.match(/<span[^>]*>([^<]+)<\/span>/g);
    check('M14 blNums: max в третьем span', spans && spans[2] && spans[2].includes('>70<'));
})();

// M15: max через CONFIG.UI.BALANCE_MULT (косвенно: max=2×cons при cons>produced)
(function () {
    const food = { consumption: 50, produced: 80, netSurplus: 30 };
    const max = Math.max(API.CONFIG.UI.BALANCE_MULT * food.consumption, food.produced, 1);
    check('M15 blNums: max=2×cons=100 при cons=50', max === 100);
    const n = API.blNums(food, max);
    check('M15 blNums: max=100 в третьем span', n.includes('>100<'));
})();

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);