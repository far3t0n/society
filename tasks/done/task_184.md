# Task 184: docs-scienceRate-formula-sync

## Цель
architecture.md строка 45: "tickScience() — 1%×p + жрецы×1×M". Реальный код (state.js:99): scienceRate() = priests × PRIEST_MULT × prestigeMult(). 1%×p убран в v12.493 (task 004). Fix: обновить формулу в architecture.md.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Найти в architecture.md строку с "1%×p"
2. [x] Заменить на актуальную формулу: priests × PRIEST_MULT × prestigeMult()
3. [x] Закоммитить

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:19
