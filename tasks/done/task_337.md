# Task 337: research-fuzzing-state-boundaries

## Цель
Проверить coverage: bug-detector.js fuzzing (500 seeds) не тестирует extreme boundaries — people=1 (мин), cap=1000 (макс), science=1e308. Создать boundary-fuzzing тест для extreme values.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить существующие boundary-тесты Написать extreme_values_fuzz.js с people=1, science=1e308, tick=1e9

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 15:27
