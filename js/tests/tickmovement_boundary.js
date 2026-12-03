// test-tickmovement-boundary: tickMovement — boundary T1-T4 (eps, 0, целые/дробные, комбинации).
// v11.71: tickMovement — единая точка «движение за тик» (net>0 || people>0 || sci>0).
// Базовые комбинации покрыты в refactored.js; здесь — границы: ровно 0, eps-шум, отрицательные,
// дробные значения (d.people/d.sci могут быть дробными в edge-state).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tickMovement, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: net = 0 ровно — движение только по people/sci
{ check('T1: net=0, people=0, sci=0 → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
  check('T1: net=0, people=1 → true (люди двигают)', API.tickMovement(0, { people: 1, sci: 0 }) === true);
  check('T1: net=0, sci=0.5 → true (дробное sci — движение)', API.tickMovement(0, { people: 0, sci: 0.5 }) === true); }

// T2: net < 0 — deficit НЕ движение (люди/наука не двигаются)
{ check('T2: net=-5, people=0, sci=0 → false (deficit не движение)', API.tickMovement(-5, { people: 0, sci: 0 }) === false);
  check('T2: net=-0.5 (frac), people=0, sci=0 → false', API.tickMovement(-0.5, { people: 0, sci: 0 }) === false);
  check('T2: net=-5, people=1 → true (OR: люди двигают)', API.tickMovement(-5, { people: 1, sci: 0 }) === true); }

// T3: sci — дробное и отрицательное
{ check('T3: net=0, people=0, sci=-1 → false (sci не убывает)', API.tickMovement(0, { people: 0, sci: -1 }) === false);
  check('T3: net=0, people=-1, sci=0 → false (people не убывают)', API.tickMovement(0, { people: -1, sci: 0 }) === false);
  check('T3: net=1, people=-1, sci=-1 → true (net>0 перевешивает)', API.tickMovement(1, { people: -1, sci: -1 }) === true); }

// T4: eps-шум (floating-point остаток < 1 — движение, нет eps-фильтра в tickMovement)
{ check('T4: net=1e-12 → true (нет eps-фильтра: >0 = движение)', API.tickMovement(1e-12, { people: 0, sci: 0 }) === true);
  check('T4: people=1e-12 → true (дробный рост — движение)', API.tickMovement(0, { people: 1e-12, sci: 0 }) === true);
  check('T4: sci=1e-12 → true', API.tickMovement(0, { people: 0, sci: 1e-12 }) === true); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
