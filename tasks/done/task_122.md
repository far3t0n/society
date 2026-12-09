# Task 122: refactor-fmttick-split

## Цель
Разбить fmtTick (24 строки, formatters.js:4) на ≤20-строчные подфункции

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать fmtTick — понять contract (дробные vs целые, EPSILON)
2. [ ] Выделить логику в подфункции (isFractional, formatInteger, formatFractional)
3. [ ] Собрать fmtTick из подфункций (≤20 строк)
4. [ ] Запустить тесты: fmtTick вызывается из fmtSigned, UI-рендеринг
5. [ ] Все тесты должны остаться PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 01:15
