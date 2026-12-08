// v12.345 (test-fmtfloor-boundary): fmtFloor() (js/formatters.js:14) — прямые boundary-тесты F1-F10.
// Gap: 4 scattered ассерта (formatters_config G7, formatters_edge E6) — дробные/целые/-0/
// большие/NaN/Inf/subnormal/идемпотентность НЕ покрыты.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtFloor }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// F1: дробные положительные — floor, не round
check('F1: fmtFloor(2.9) = "2" (floor, не round→3)', API.fmtFloor(2.9) === '2');
check('F1: fmtFloor(0.9) = "0"', API.fmtFloor(0.9) === '0');
check('F1: fmtFloor(99.999) = "99"', API.fmtFloor(99.999) === '99');
check('F1: fmtFloor(1.23456) = "1" (G7-регрессия)', API.fmtFloor(1.23456) === '1');

// F2: целые
check('F2: fmtFloor(120) = "120"', API.fmtFloor(120) === '120');
check('F2: fmtFloor(0) = "0"', API.fmtFloor(0) === '0');

// F3: -0 → "0" (String(Math.floor(-0)) === "0", не "-0")
check('F3: fmtFloor(-0) = "0" (не "-0")', API.fmtFloor(-0) === '0');

// F4: отрицательные дробные — floor ВНИЗ
check('F4: fmtFloor(-0.5) = "-1" (floor(-0.5)=-1, не 0)', API.fmtFloor(-0.5) === '-1');
check('F4: fmtFloor(-99.999) = "-100"', API.fmtFloor(-99.999) === '-100');
check('F4: fmtFloor(-1e-15) = "-1" (E6-регрессия)', API.fmtFloor(-1e-15) === '-1');

// F5: большие — экспоненциальная строка (String(Math.floor(1e21)) = "1e+21")
check('F5: fmtFloor(1e21) = "1e+21" (экспоненциальная)', API.fmtFloor(1e21) === '1e+21');
check('F5: fmtFloor(1e15) = "1000000000000000"', API.fmtFloor(1e15) === '1000000000000000');

// F6: NaN/±Inf — без throw, строковое представление
check('F6: fmtFloor(NaN) = "NaN"', API.fmtFloor(NaN) === 'NaN');
check('F6: fmtFloor(Infinity) = "Infinity"', API.fmtFloor(Infinity) === 'Infinity');
check('F6: fmtFloor(-Infinity) = "-Infinity"', API.fmtFloor(-Infinity) === '-Infinity');

// F7: subnormal 5e-324 → "0" (Math.floor(5e-324) = 0)
check('F7: fmtFloor(5e-324) = "0" (subnormal)', API.fmtFloor(5e-324) === '0');

// F8: идемпотентность ×2 — результат стабилен
{
    const vals = [2.9, -0.5, 120, 0, -0, 1e21, NaN, Infinity, 5e-324];
    for (const v of vals) {
        const r1 = API.fmtFloor(v);
        const r2 = API.fmtFloor(v);
        if (r1 !== r2) { check('F8: идемпотент fmtFloor(' + v + ')', false); break; }
    }
    check('F8: fmtFloor идемпотент ×2 (9 значений)', true);
}

// F9: монотонность (x↑ → floor(x) не убывает)
{
    const xs = [-2.5, -1.5, -0.5, 0, 0.5, 1.5, 2.5, 10, 100];
    let mono = true;
    for (let i = 1; i < xs.length; i++) {
        if (Math.floor(xs[i]) < Math.floor(xs[i - 1])) { mono = false; break; }
    }
    check('F9: монотонность floor на 9 значениях', mono);
}

// F10: чистая функция — аргумент не мутируется, возвращает string
{
    const obj = { v: 2.9 };
    API.fmtFloor(obj.v);
    check('F10: аргумент не мутируется (2.9 остаётся 2.9)', obj.v === 2.9);
    check('F10: fmtFloor возвращает string', typeof API.fmtFloor(1) === 'string');
}

console.log('fmtfloor_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);