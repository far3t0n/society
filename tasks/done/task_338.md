# Task 338: test-state-sanitize-negative-values

## Цель
Проверить sanitizeState с negative values из save. Gap: save_load_corrupted_integration C7 тестирует people=-5, но не тестирует все поля (science=-1, tick=-100, priests=-10). Создать comprehensive sanitize тест.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Написать sanitize_all_fields_negative.js Проверить все поля DEFAULT_STATE с negative, zero, NaN, Infinity

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 15:27
