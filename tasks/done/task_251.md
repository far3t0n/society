# Task 251: test-clamproles-integration

## Цель
Интеграционный тест: clampRoles() вызывается из gameTick() и sliders.js (setSlider/unpinFood). Проверить что после 100 тиков gameTick() с hunger sum(priests+ww) <= people всегда.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] TBD

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 10:18

## Реализация (cron 10:35)

### Файлы
- js/tests/test_clamproles_integration.js (создан)

### Подход
Интеграционный тест: gameTick() + slider operations + invariant check.
1. gameTick() × 100 тиков с hunger → sum(priests+ww) <= people всегда
2. Slider operations (setSlider) → clampRoles() автоматически
3. Invariant: priests + woodWorkers <= people после каждой операции

### Структура
```javascript
// C1: 100 ticks с hunger → roles <= people всегда
// C2: setSlider('wood', overflow) → ww <= people/4
// C3: setSlider('wood', 30) при people=100 → ww cap enforced
// C4: overflow state (ww=80/pr=80/people=50) → setSlider fires clampRoles
// C5: pinFood/unpinFood paths → roles <= people
// C6: NaN/Infinity guard → clampSliderValue(0)
// C7: String coercion → "42" → 42
// C8: food slider (pinned) → no-op
// C9: All 4 overflow scenarios → sum <= people
// C10: splitRestLabor(-5) latent bug (documented, not reachable in prod)
```

### Критерии
- 10 PASS, 0 FAIL
- Browser check не нужен (тест-only задача)
