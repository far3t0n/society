# Task 086: research-ui-cache-invalidation

## Цель
Исследовать: какие UI-функции кэшируют DOM (UI_CACHE, TD_DELTA_ELS, barDomCache, mainDomCache, cycleDomCache, coreEls, hintEls, progressEls, buttonsDomCache) и где вызываются invalidate-функции. Найти: есть ли функции, которые кэшируют, но НЕ имеют invalidate (риск stale-DOM при динамической перестройке).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep: найти все *DomCache/*Els кэши в js/*.js
2. [ ] grep: найти все invalidate* функции
3. [ ] Составить таблицу: cache → invalidate → вызовы invalidate в тестах/коде
4. [ ] Найти кэши без invalidate (потенциальный баг при dynamic DOM)
5. [ ] Создать задачи если найдены пропуски

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 23:18
