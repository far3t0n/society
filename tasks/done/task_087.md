# Task 087: research-cache-invalidation-audit

## Цель
Аудит всех DOM-кэшей: TD_DELTA_ELS, TD_ROW_ELS, CORE_ELS, UI_CACHE, barDomCache, mainDomCache, buttonsDomCache, cycleDomCache, HINT_ELS, PROGRESS_ELS, SLIDER_ELS, SLIDER_ROOT_CACHE. Найти кэши без invalidate-функций.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep: найти все *Els/*Cache кэши
2. [ ] grep: найти все invalidate* функции
3. [ ] Таблица: cache → invalidate → вызовы invalidate
4. [ ] Найти кэши без invalidate
5. [ ] Создать задачи если найдены пропуски

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:25
