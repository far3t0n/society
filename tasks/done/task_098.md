# Task 098: research-ui-cache-invalidation-audit

## Цель
Аудит: какие UI-функции кэшируют DOM и где invalidate. Найти кэши БЕЗ invalidate (риск stale-DOM). Метод: grep Cache/Els, grep invalidate, таблица.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep Cache/Els в js/*.js
2. [ ] grep invalidate в js/*.js и js/tests/*.js
3. [ ] Таблица: cache → invalidate → вызовы
4. [ ] Найти кэши без invalidate
5. [ ] Создать задачи если пропуски; обновить research_log.md

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 00:01
