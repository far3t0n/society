# Правила написания кода — Society

## Функции
1. **Одна функция = одна задача.** Не `updateUI()` на 50 строк. А `renderFood()`, `renderScience()`, `renderPopulation()` — по 5-10 строк.

**Violation:**
```javascript
function updateUI() {
  // 50 строк: рендер еды, науки, населения, кнопок...
}
```

**Fix:**
```javascript
function renderFood() { /* 5 строк */ }
function renderScience() { /* 5 строк */ }
function renderPopulation() { /* 5 строк */ }
```

2. **Цель: 10-20 строк на функцию.** 30 — ок с комментарием почему, 50 — разбивать.

**Violation:**
```javascript
function processTick() {
  // 60 строк без разбивки
}
```

**Fix:**
```javascript
function processTick() {
  computeResources();
  updatePopulation();
  checkEvents();
}
```

3. **Нет дублирования.** Одна формула = одно место. `computeFood()` вызывается, не копируется.

**Violation:**
```javascript
const food1 = population * 0.5;
// ... через 50 строк
const food2 = population * 0.5; // дубль
```

**Fix:**
```javascript
function computeFood(pop) { return pop * 0.5; }
const food1 = computeFood(pop);
const food2 = computeFood(pop);
```

## Тесты
4. **Тест на каждую функцию.** `test_renderFood()` — 5 строк. Регрессия ловится сразу.

**Violation:**
```javascript
// Функция есть, теста нет
function renderFood() { /* ... */ }
```

**Fix:**
```javascript
function test_renderFood() {
  const el = document.getElementById('food');
  assertEquals(el.textContent, '42');
}
```

5. **Тесты в `js/tests/`.** Запуск: `node js/tests/run-all.js` (полная suite, 330 файлов). `smoke.js` — только smoke-блок (быстрая проверка).
6. **Тесты перед коммитом.** `node js/tests/run-all.js` → ALL PASS → commit. Не commit → потом тесты.

## Импорт и модули
7. **Импорт только нужного.** Не `import * from './game.js'`. А `import { computeFood } from './game.js'`.
8. **Один файл = один модуль.** `food.js` — всё про еду. Не `utils.js` где и еда и наука и палки.

## Имена и константы
9. **Смысловые имена.** Не `x`, `tmp`, `data2`. А `foodPerTick`, `renderScienceRow`.

**Violation:**
```javascript
const x = population * 0.5;
const tmp = computeSomething(x);
```

**Fix:**
```javascript
const foodPerTick = population * 0.5;
const scienceFromFood = computeScience(foodPerTick);
```

10. **Нет магических чисел.** `if (p > FOOD_CAP)`, не `if (p > 120)`. Константы в `config.js`.

**Violation:**
```javascript
if (population > 120) { /* ... */ }
```

**Fix:**
```javascript
// config.js
const FOOD_CAP = 120;

// game.js
if (population > FOOD_CAP) { /* ... */ }
```

## Мёртвый код
11. **Нет закомментированных блоков, неиспользуемых функций.** Удалять. LLM читает и думает что активен.

## Ошибки
12. **Явно, не молча.** `if (!el) throw new Error('renderFood: нет #food')`, не `if (!el) return;`.

## Комментарии
13. **Комментарии "почему", не "что".** Не `// рендерим еду`, а `// v5.6: PRED renderCore — Δ населения перед core`.

## Git
14. **Commit = одна логическая единица.** Не "fix stuff", а "v6.8: renderFood — отдельная функция, +3 теста".
15. **Commit + push после каждого изменения.**
16. **Cache-bust sync.** После bump VERSION в config.js: запустить `python3 scripts/sync_cache_bust.py --fix` (синхронизирует все `?v=` в index.html). Проверка: `--check` (exit 0 = sync, exit 1 = рассинхрон). Pre-commit hook блокирует commit если рассинхрон.

## Запреты
17. **Нет новых сущностей** без запроса пользователя.
18. **Нет геймдизайна** (новые механики, prestige, события).
19. **Нет чтения файлов целиком** — только фрагменты через `compact_context.py`.

## Баги и закрытие тасок
20. **Баг закрывается только после визуального подтверждения.** Headless-тесты (JSDOM, node) НЕ являются доказательством «не баг» для UI-багов. Перед закрытием баг-таски: открыть игру в браузере, воспроизвести репро из таски, сделать скриншот, прогнать через vision_analyze. Если репро из таски НЕ воспроизводится глазами — только тогда можно закрывать как «not a bug», с приложением скриншота-доказательства.
21. **Репро из таски обязательно воспроизводить.** Если в таске написан конкретный репро (state, действия, ожидаемый результат) — сначала выполнить его буквально, а не подменять похожим сценарием. Пример: таска говорит «people=644, cap=644» — нельзя проверять на «people=120, cap=120».
22. **Headless ≠ браузер.** JSDOM не исполняет CSS-анимации, layout, getComputedStyle по-настоящему. UI-баги (анимации, переполнения, дёргания, визуальные инварианты) проверяются только в реальном браузере (browser_exec + vision_analyze).
23. **Индикаторы в UI — источник истины для пользователя.** Если в таске/скриншоте юзера видно расхождение чисел (сумма слайдеров ≠ человеко-дни, дуга часов замирает) — это баг, даже если headless-тесты «зелёные». Числа на экране юзера важнее PASS в CI.

## Скрипты
24. **scripts/sync_cache_bust.py** — синхронизация ?v= в index.html с CONFIG.VERSION. Использовать после каждого bump VERSION. Pre-commit hook вызывает --check автоматически.
25. **Deploy-копии scripts/, state/ обязательны.** Deploy git (/tmp/far3t0n.github.io) трекает эти директории (task 195: .gitignore — зеркало source). После cp в deploy — гонять `bash scripts/verify_deploy.sh` (скрипт лежит в scripts/): он сверяет js, scripts/, state/, index.html, architecture.md, CODING_RULES.md + git sync (unpushed/behind). Пути переопределяются через `SOCIETY_SOURCE_DIR` / `SOCIETY_DEPLOY_DIR`. Не синхронизировать = deploy репо отстаёт молча.
