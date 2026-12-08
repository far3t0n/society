# Task 084: sliders-js-refactor-tests

## Цель
js/sliders.js — пустой реэкспорт (v12.516 task 070: код перенесён в slider-cache/render/input). Файл нужен 6 тестам. Рефакторинг тестов: убрать зависимости от sliders.js, удалить файл (CODING_RULES 11: мёртвый код).

## Контекст
- Файлы: js/sliders.js, js/tests/test_env.js, js/tests/dom_smoke.js, js/tests/layout.js, js/tests/bug-detector.js, js/tests/run-all.js, index.html
- Баг/фича: cleanup (удаление мёртвого кода)
- Блокировка task_081: sliders.js нужен 6 тестам

## Шаги
1. [ ] Проанализировать 6 мест где используется sliders.js
2. [ ] Проверить:做什么 делают эти ссылки (test env, FILES array, строковые проверки)
3. [ ] Рефакторинг: убрать зависимости от sliders.js в тестах
4. [ ] Удалить js/sliders.js
5. [ ] Обновить index.html (убрать script src)
6. [ ] Тесты PASS после удаления

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: blocked
## Приоритет: P3
## Создано: 2026-12-08 23:16


## Блокировка: 2026-12-08
sliders.js needed by tests (FILES arrays, string checks); cannot delete without refactoring 230+ tests
