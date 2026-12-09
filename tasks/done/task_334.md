# Task 334: research-fuzzing-coverage-gaps

## Цель
Task 320 (test-depth-audit) нашёл gaps: нет fuzzing/random inputs, нет negative inputs для actions (people=-10), нет Infinity inputs для buy-функций. Проверить: покрывают ли эти gaps существующие тесты (test_infinity_inputs.js, bug-detector.js fuzzing 500 seeds)? Если gaps реальны — создать задачи на добавление тестов.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить test_infinity_inputs.js coverage
2. [ ] проверить bug-detector.js fuzzing scope
3. [ ] определить реальные gaps
4. [ ] создать задачи если нужно

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 15:16
