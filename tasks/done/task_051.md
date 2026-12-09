# Task 051: fix-slider-sum-exceeds-labor

## Цель
Баг из task 038: слайдеры могут суммировать > labor (281 > 280.80). Добавить валидацию: после setSlider проверить food+wood+sci <= labor, если превышено — clamp.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/sliders.js setSlider
2. [ ] Добавить проверку sum > labor
3. [ ] Clamp если превышено
4. [ ] Тесты: setSlider с oversum

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P0
## Создано: 2026-12-08 21:32
