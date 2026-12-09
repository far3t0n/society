# Task 081: sliders-js-empty-reexport

## Цель
js/sliders.js — пустой реэкспорт (v12.516 task 070: код перенесён в slider-cache/render/input). Файл оставлен для совместимости (tests, cache-busting). Проверить: нужны ли ссылки на sliders.js в тестах? Если нет — удалить (CODING_RULES 11: мёртвый код).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep -rn "sliders.js" js/tests/ — найти ссылки
2. [ ] Проверить index.html: подключён ли sliders.js?
3. [ ] Если мёртв — git rm js/sliders.js
4. [ ] Тесты PASS после удаления
5. [ ] Обновить research_log.md

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 23:00
