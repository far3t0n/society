# Task 264: fix-slider-memory-leak

## Цель
slider-input.js: 4 addEventListener но 0 removeEventListener. destroySliders() очищает innerHTML но не удаляет listeners. Listeners на pin/button элементах персистят при destroy/recreate. Fix: добавить removeEventListener или event delegation.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 2
2. [ ] 3

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done
## Приоритет: P1
## Статус: done (2026-12-09)
## Создано: 2026-12-09 11:35