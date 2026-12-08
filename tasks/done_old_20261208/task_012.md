# Task 012: test-setSlider-boundary

## Цель
Boundary-тесты setSlider() / pinFood() / unpinFood().

Спецификация: tasks/test-sliders-dup-boundary.md (Т1-Т6):
T1 food=NaN→0; T2 wood=999→clamp labor; T3 sci=-5→0;
T4 wood=0 при priests>0 → priests не меняется; T5 pinFood→ww=0,pr=0;
T6 unpinFood→wood=floor(labor×SPLIT_FRACTION), priests=labor-wood.
Код не трогать — только тест.


## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/setSlider_boundary.js по Т1-Т6
2. [ ] Добавить файл в js/tests/run-all.js
3. [ ] Прогнать suite, убедиться 0 FAIL

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 18:01
