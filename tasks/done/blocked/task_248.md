# Task 248: benchmark-gametick-performance

## Цель
Добавить performance benchmark для gameTick() чтобы отслеживать регрессии.
Текущий benchmark_gametick.js существует (0 pass, 0 fail) — нужно реализовать actual benchmark.

## Контекст
- Файлы: js/tests/benchmark_gametick.js (существующий, пустой)
- Баг/фича: Missing performance regression detection
- Precedent: task 243 (test-resetCycle-helpers)

## Шаги
1. [ ] Прочитать js/tests/benchmark_gametick.js (текущий статус)
2. [ ] Реализовать benchmark: measure gameTick() execution time
3. [ ] Добавить baseline measurement (target: <1ms per tick)
4. [ ] Добавить regression detection (fail if >2ms)
5. [ ] node js/tests/run-all.js (benchmark должен PASS)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-09 10:02
