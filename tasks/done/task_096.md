# Task 096: fix-bug-detector-filelist

## Цель
js/tests/bug-detector.js: ReferenceError computeFoodDeficit is not defined. Файл собирает свой files list (строка 48) — НЕ содержит slider-cache.js, slider-render.js, slider-input.js (модули вынесены в v12.516 task 070). test_env.js FILES уже корректен. Фикс: заменить files list на корректный.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить files list в bug-detector.js (строка 48) vs test_env.js FILES
2. [ ] Заменить на корректный список
3. [ ] Запустить: node js/tests/bug-detector.js — должен работать
4. [ ] Проверить: 500 seeds × 20 ticks завершаются без ошибок
5. [ ] Обновить research_log.md

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P1
## Создано: 2026-12-09 00:01
