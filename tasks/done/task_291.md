# Task 291: test-bindWorkerSlider-direct

## Цель
Добавить прямой unit-тест для bindWorkerSlider (единственная untested функция)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/test_bindWorkerSlider.js
2. [ ] Mock { inp, up, dn } объекты с addEventListener
3. [ ] Тест input handler -> setSlider(w, value)
4. [ ] Тест up handler -> setSlider(w, min(max, v+1))
5. [ ] Тест dn handler -> setSlider(w, max(0, v-1))
6. [ ] Добавить в run-all.js

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 12:59
