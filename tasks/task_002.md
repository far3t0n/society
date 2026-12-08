# Task 002: fix-people-fractional

## Цель
Исправить дробные люди — state.people должен быть целым числом

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/game.js, найти applyGrowth()
2. [ ] Убрать накопление дробной части в state.people
3. [ ] Дробь отбрасывать: state.people += Math.floor(growth)
4. [ ] Обновить тесты которые ожидают fractional
5. [ ] Запустить тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P0
## Создано: 2026-12-08 15:43
