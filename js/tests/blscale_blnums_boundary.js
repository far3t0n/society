// test-blscale-blnums-boundary: blScale/blNums direct boundary S1-S8/N1-N8
// v12.315 (P3): прямые boundary-тесты для blScale/blNums (js/ui.js:56,67)
// Gap: balance_render.js B1-B5 покрывает renderBalance (оркестратор), но НЕ blScale/blNums напрямую
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ blScale, blNums, pct }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === blScale (S1-S8) ===

// S1: cons=50, prod=50, max=100 → c=50% (center/marker на 50%)
const s1 = API.blScale({ consumption: 50, produced: 50, netSurplus: 0 }, 100);
check('S1: cons=50,prod=50,max=100 → c=50%',
    s1.includes('bl-center" style="left:50%') && s1.includes('bl-marker" style="left:50%'));

// S2: cons=0, prod=40, max=40 → c=0% (deficit width:0%, surplus left:0%)
const s2 = API.blScale({ consumption: 0, produced: 40, netSurplus: 40 }, 40);
check('S2: cons=0 → deficit width:0%, surplus left:0%',
    s2.includes('bl-deficit" style="width:0%') && s2.includes('bl-surplus" style="left:0%'));

// S3: cons=40, prod=150, max=150 → c=26.67% (marker 100%)
const s3 = API.blScale({ consumption: 40, produced: 150, netSurplus: 110 }, 150);
check('S3: cons=40,prod=150,max=150 → marker 100%',
    s3.includes('bl-marker" style="left:100%'));

// S4: cons=0, prod=0, max=1 → c=0% (guard max=1, нет /0)
const s4 = API.blScale({ consumption: 0, produced: 0, netSurplus: 0 }, 1);
check('S4: cons=0,prod=0,max=1 → c=0% (guard)',
    s4.includes('bl-deficit" style="width:0%'));

// S5: cons=100, prod=0, max=200 → c=50%, marker 0%
const s5 = API.blScale({ consumption: 100, produced: 0, netSurplus: -100 }, 200);
check('S5: cons=100,prod=0,max=200 → c=50%,marker=0%',
    s5.includes('bl-center" style="left:50%') && s5.includes('bl-marker" style="left:0%'));

// S6: cons=200, prod=250, max=400 → c=50%, marker 62.5%
const s6 = API.blScale({ consumption: 200, produced: 250, netSurplus: 50 }, 400);
check('S6: cons=200,prod=250,max=400 → c=50%,marker=62.5%',
    s6.includes('bl-center" style="left:50%') && s6.includes('bl-marker" style="left:62.5%'));

// S7: idempotent ×2 (тот же HTML при повторном вызове)
const s7a = API.blScale({ consumption: 60, produced: 80, netSurplus: 20 }, 120);
const s7b = API.blScale({ consumption: 60, produced: 80, netSurplus: 20 }, 120);
check('S7: idempotent ×2', s7a === s7b);

// S8: чистая функция (не мутирует food/max)
const food = { consumption: 50, produced: 75, netSurplus: 25 };
const foodBefore = JSON.stringify(food);
API.blScale(food, 100);
check('S8: не мутирует food', JSON.stringify(food) === foodBefore);

// === blNums (N1-N8) ===

// N1: net=10 → class pos, "+10"
const n1 = API.blNums({ consumption: 40, produced: 50, netSurplus: 10 }, 80);
check('N1: net=10 → class pos, "+10"',
    n1.includes('bl-net pos') && n1.includes('+10'));

// N2: net=0 → class '', "0" (fmtSigned(0)="0")
const n2 = API.blNums({ consumption: 40, produced: 40, netSurplus: 0 }, 80);
check('N2: net=0 → class "", "0"',
    n2.includes('bl-net "0"') || /bl-net ">0</.test(n2));

// N3: net=-5 → class neg, "-5"
const n3 = API.blNums({ consumption: 50, produced: 45, netSurplus: -5 }, 95);
check('N3: net=-5 → class neg, "-5"',
    n3.includes('bl-net neg') && n3.includes('-5'));

// N4: net=2.5 → class pos, "+2.50" (fmtTick 2dp)
const n4 = API.blNums({ consumption: 40, produced: 42.5, netSurplus: 2.5 }, 82.5);
check('N4: net=2.5 → class pos, "+2.50"',
    n4.includes('bl-net pos') && n4.includes('+2.50'));

// N5: net=-1e6 → class neg, fmtSigned(-1000000)
const n5 = API.blNums({ consumption: 1, produced: -999999, netSurplus: -1000000 }, 1000000);
check('N5: net=-1e6 → class neg',
    n5.includes('bl-net neg'));

// N6: max=400 → fmtTick(400)="400"
const n6 = API.blNums({ consumption: 200, produced: 250, netSurplus: 50 }, 400);
check('N6: max=400 → "400"',
    n6.includes('400</span>'));

// N7: max=2.5 → fmtTick(2.5)="2.50"
const n7 = API.blNums({ consumption: 1, produced: 1.5, netSurplus: 0.5 }, 2.5);
check('N7: max=2.5 → "2.50"',
    n7.includes('2.50</span>'));

// N8: idempotent ×2
const n8a = API.blNums({ consumption: 60, produced: 80, netSurplus: 20 }, 120);
const n8b = API.blNums({ consumption: 60, produced: 80, netSurplus: 20 }, 120);
check('N8: idempotent ×2', n8a === n8b);

if (failures) {
    console.log(failures + ' FAIL');
    process.exit(1);
} else {
    console.log('ALL PASS');
}
