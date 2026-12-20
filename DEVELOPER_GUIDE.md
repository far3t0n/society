# Society — Developer Guide

**Версия:** v12.643 | **Дата:** 2026-12-20

Этот guide для новых контрибьюторов: архитектура, тестирование, конвенции, workflow.

---

## 1. Архитектура

### Overview
**Society** — браузерная игра (деревня, неолит, emergent behavior). 
- **Stack:** Vanilla JS (ES6), HTML5, CSS3, localStorage
- **Production:** 23 JS-файла, ~1800 LOC
- **Tests:** 347 файлов, 6710 PASS assertions

### Core modules (ядро)
```
js/config.js          — единая точка конфигурации (VERSION, SCI, PRESTIGE, UI)
js/state.js           — состояние игры (state, DEFAULT_STATE, computeFood, saveState)
js/game.js            — игровой цикл (gameTick → tickFood → tickScience → clampRoles)
js/formatters.js      — форматирование (fmtTick, fmtSigned, fmtMult, pct)
```

### UI modules (рендеринг)
```
js/core.js            — renderCore() (люди, ресурсы, наука, метаданные)
js/tickdelta.js       — фасад для tickdelta-рендеринга
js/tickdelta-core.js  — вычисления (classifyValue, deltaCls, tickMovement)
js/tickdelta-cache.js — DOM-кэши (TD_DELTA_ELS, TD_PANEL_ELS)
js/tickdelta-render.js— рендер (tdDeltaCell, renderTickDelta, tdDeltaRows)
js/ui.js              — updateUI() оркестратор, renderDonut, renderBalance
js/slider-input.js    — laborTotal, setSlider, pinFood
js/slider-render.js   — sliderSpecs, renderSliders, syncSlider
js/buttons.js         — renderUpgradeButtons (UPGRADES таблица)
```

### Actions (игровая механика)
```
js/actions.js         — payScience, sciCost (единая формула), buyLiteracy
js/foodcap.js         — buyYield (апгрейды еды)
js/territory.js       — expandTerritory (территория)
js/prestige.js        — doPrestige, prestigeMult (перерождение)
js/hint.js            — подсказки
js/progress.js        — progress-bar (nextTarget единая точка)
```

### Utilities
```
js/main.js            — точка входа (setInterval, tickFlash)
js/tick-cycle.js      — визуализация цикла тика
js/stick.js           — derived (stickProduction/Consumption/BonusLabor)
```

---

## 2. Ключевые контракты

### gameTick() — игровой цикл
```javascript
function gameTick() {
    state.tick++;
    tickFood();       // computeFood → killDeficit → applyGrowth
    tickScience();    // scienceRate + runSci (priests × PRIEST_MULT × prestigeMult)
    clampRoles();     // priests + ww <= people (scale down)
    saveState();      // localStorage
    updateUI();       // DOM-рендер
    tickFlash();      // визуальный feedback (пульс)
}
```

### computeFood() — surplus-математика
```javascript
// Единая точка расчёта surplus (js/state.js):
// foodLabor() = max(0, people × eff − woodWorkers − priests)
// produced = min(cap, foodLabor() × eff + stickBonus)
// consumption = people × CONSUMPTION_PER
// netSurplus = produced − consumption
// killDeficit: if net < 0 → погибает floor(deficit) (дровосеки → жрецы → еда)
// applyGrowth: if net > 0 → min(floor(net), floor(people × GROWTH_RATE)) до cap
```

### Save/Load
- **Ключ:** `society_save_v{major}` (config.js SAVE_KEY)
- **Формат:** JSON, sanitizeState() whitelist
- **Контракт:** round-trip identity (save → load → snapshot == state)

---

## 3. Тестирование

### Запуск тестов
```bash
# Зависимости для JS-тестов (jsdom для dom_smoke.js)
npm install

# Все тесты (347 файлов, 6710 PASS)
node js/tests/run-all.js

# Python-тесты (task_manager, deploy, drift)
python3 -m unittest discover tests/

# Всё сразу (JS + Python)
bash scripts/run_all_tests.sh

# Smoke test (быстрая проверка, ~1 сек)
node js/tests/smoke.js

# Unit-тесты конкретной функции
node js/tests/test_computeFood.js
```

### Структура тестов
```
js/tests/
├── run-all.js              — запуск всех тестов (files array)
├── test_env.js             — тестовое окружение (mock DOM, API)
├── bug-detector.js         — fuzzing + invariants (500 seeds × 20 ticks)
├── dom_smoke.js            — JSDOM smoke (настоящий DOM из index.html)
├── *_boundary.js           — edge-случаи (0, Infinity, NaN, дробные)
├── *_integration.js        — интеграция (gameTick pipeline, DOM)
└── test_*.js               — unit-тесты (чистые функции)
```

### Типы тестов
1. **Unit** — чистые функции (computeFood, sciCost, fmtTick)
2. **Boundary** — edge-случаи (0, Infinity, NaN, fractional)
3. **Integration** — оркестрация (gameTick, DOM-рендер)
4. **Regression** — классические сценарии (рост, голод, апгрейды)

### Написание теста
```javascript
// test_myFunction.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T1: нормальный случай ---
{
    const result = API.myFunction(10);
    check('T1: myFunction(10) = 20', result === 20);
}

// --- T2: edge case ---
{
    const result = API.myFunction(0);
    check('T2: myFunction(0) = 0', result === 0);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);
```

**Регистрация в run-all.js:**
```javascript
// js/tests/run-all.js
const files = [
    // ...
    'test_myFunction.js',  // <- добавить сюда
];
```

---

## 4. Конвенции кода (CODING_RULES.md)

### Функции
1. **Одна функция = одна задача.** Не `updateUI()` на 50 строк. А `renderFood()`, `renderScience()` — по 5-10 строк.
2. **Цель: 10-20 строк на функцию.** 30 — ок с комментарием, 50 — разбивать.
3. **Нет дублирования.** Одна формула = одно место. `computeFood()` вызывается, не копируется.

### Тесты
4. **Тест на каждую функцию.** `test_renderFood()` — 5 строк.
5. **Тесты в `js/tests/`.** Запуск: `node js/tests/run-all.js`.
6. **Тесты перед коммитом.** `node js/tests/run-all.js` → ALL PASS → commit.

### Имена и константы
7. **Смысловые имена.** Не `x`, `tmp`, `data2`. А `foodPerTick`, `renderScienceRow`.
8. **Нет магических чисел.** `if (p > FOOD_CAP)`, не `if (p > 120)`. Константы в `config.js`.

### Guard-throw (CODING_RULES 12)
```javascript
function coreEls() {
    if (!people) throw new Error('coreEls: нет #people');
    // ...
}
```

### Единая точка (CODING_RULES 3)
- CONFIG.VERSION — версионирование
- CONFIG.UI.EPSILON — floating-point epsilon
- sciCost() — единая формула стоимости
- computeFood() — единая точка surplus-математики
- nextTarget() — единая точка прогресс-бара

---

## 5. Workflow

### Task lifecycle
```
pending → picked → done
          ↓
        blocked
```

### Task manager commands
```bash
# Статус
python3 task_manager.py status
python3 task_manager.py phase          # текущая фаза (RESEARCH / PICK_TASK / IMPLEMENT / TEST / COMMIT)

# Задачи
python3 task_manager.py list           # очередь pending
python3 task_manager.py pick           # взять первую задачу
python3 task_manager.py complete <id>  # завершить задачу
python3 task_manager.py block <id> "reason"  # заблокировать

# Создание
python3 task_manager.py add_task "title" "desc" "P2"
```

### Git workflow
```bash
# 1. Взять задачу
python3 task_manager.py pick
# → Picked task 343: fuzz-negative-extreme-inputs

# 2. Реализовать
# ... код ...

# 3. Тесты
node js/tests/run-all.js
# → 6710 PASS, 0 FAIL

# 4. Bump version
# js/config.js: VERSION = 'v12.644'
# index.html: ?v=v12.644 (cache-bust sync)

# 5. Commit
git add .
git commit -m "v12.644 — task 355: <название>"
git push

# 6. Deploy
cp -r js scripts state index.html architecture.md CODING_RULES.md /tmp/far3t0n.github.io/society/

# 7. Complete task
python3 task_manager.py complete 343
```

### Cache-bust sync (важно!)
При bump version ОБЯЗАТЕЛЬНО обновить:
1. **js/config.js:** `VERSION = 'v12.644'`
2. **index.html:** все `<script src="js/*.js?v=v12.644">` (или `python3 scripts/sync_cache_bust.py --fix`)
3. **architecture.md:** header/footer VERSION

Проверка:
```bash
bash scripts/verify_deploy.sh
```

---

## 6. Research log

**Файл:** `state/research_log.md`

Формат записи:
```markdown
## 2026-12-09 15:50 — Task 340: research-fuzzing-state-gaps

**Duration:** ~90s  
**Phase:** PICK_TASK → RESEARCH

### Motivation
Взял задачу 340. Цель: исследовать bug-detector.js fuzzing, identify gaps.

### Findings
1. bug-detector.js range: people ∈ [1, cap], science ∈ [0, 100000]
2. Gaps: NO negative people, NO fractional levels

### Actions
1. Создана задача 343: fuzz-negative-extreme-inputs

### Next
Перейти в PICK_TASK → взять задачу 343.
```

**Rotation:** при >1000 строк → `scripts/rotate_research_log.py` (автоматическая архивация).

---

## 7. Полезные ссылки

- **Architecture:** `architecture.md` — модульная структура, контракты
- **Coding rules:** `CODING_RULES.md` — 20 правил кода
- **API reference:** `API_REFERENCE.md` — все exports (23 модуля)
- **Research log:** `state/research_log.md` — история решений

---

## 8. FAQ

**Q: Как запустить игру локально?**  
A: Открыть `index.html` в браузере (или `python3 -m http.server 8000`).

**Q: Как сбросить прогресс?**  
A: `localStorage.removeItem('society_save_v1')` в console.

**Q: Как добавить новую функцию?**  
A: 1) Написать функцию (10-20 строк), 2) Тест в `js/tests/test_*.js`, 3) Регистрация в `run-all.js`, 4) Commit.

**Q: Как создать задачу?**  
A: `python3 task_manager.py add_task "title" "desc" "P2"` или вручную `tasks/task_NNN.md`.

**Q: Что делать при FAIL тестах?**  
A: Откатить (`git checkout -- <files>`), заблокировать задачу (`task_manager.py block`), создать баг-таску.

---

**Примеры кода:** см. `js/*.js` (production), `js/tests/*.js` (тесты).  
**Первый PR:** выбрать задачу из `tasks/`, реализовать, tests PASS, commit, push.