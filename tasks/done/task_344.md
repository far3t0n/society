# Task 344: bug-input-sanitization

## Цель
Игра не sanitize-ит inputs: negative people/science, fractional levels, string/bool → NaN/Infinity в state. Fuzzing (task 343) нашёл 4046 violations. Fix: sanitizeState() должен вызываться при setState(), не только при loadState().

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Добавить sanitizeState() вызов в setState()
2. [ ] Протестировать что extreme inputs не ломают invariants

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in_progress
## Приоритет: P1
## Статус: done (2026-12-09)
## Создано: 2026-12-09 15:57