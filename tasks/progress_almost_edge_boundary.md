# Edge-кейсы renderProgress() — ALMOST_PCT граница + color

**Приоритет**: P3 (тест)
**Тип**: test (boundary)
**Статус**: active

## Описание

renderProgress() (js/progress.js:35) — оркестратор progress-бара с ALMOST_PCT логикой (⚡ + COLOR_ACCENT при fill >= 90%).
Gap: прогресс-бар покрывается progress_boundary.js P1-P5 и core_render.js v11.48/v11.49, но граничные значения (ALMOST_PCT-1, ALMOST_PCT, ALMOST_PCT+1) и color-styling не покрыты напрямую.

## Критерии

### E1-E6: ALMOST_PCT boundary
- E1: fill=89% (ALMOST_PCT-1) → БЕЗ ⚡, COLOR_DIM
- E2: fill=90% (ALMOST_PCT ровно) → ⚡ + COLOR_ACCENT (включено, >=)
- E3: fill=91% (ALMOST_PCT+1) → ⚡ + COLOR_ACCENT
- E4: fill=90.5% (дробный) → ⚡ (>= 90)
- E5: fill=89.5% (дробный) → БЕЗ ⚡ (< 90)
- E6: fill=0% → БЕЗ ⚡, COLOR_DIM

### E7-E9: color-styling
- E7: almost=true → style.color === CONFIG.UI.COLOR_ACCENT (#ffaa4a)
- E8: almost=false → style.color === CONFIG.UI.COLOR_DIM (#888)
- E9: transition от almost→not-almost → color меняется

### E10-E12: idempotent + purity
- E10: renderProgress() ×2 → идентичный DOM
- E11: state не мутируется renderProgress()
- E12: после gameTick → renderProgress отражает новый fill

### E13-E15: все maxed
- E13: все upgrades maxed → "макс" в progress-pct, fill=0
- E14: все maxed + lit=MAX → "макс" (не crash)
- E15: все maxed → progress-bar width=0%

**Файл**: js/tests/progress_almost_edge_boundary.js
**Тесты**: +15 checks (E1-E15)
**В run-all.js**: да
