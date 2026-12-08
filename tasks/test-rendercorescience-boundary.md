# Test: renderCoreScience() boundary

**Приоритет:** P3  
**Статус:** active  
**Тип:** test  

## Описание

renderCoreScience() (js/core.js:45) — функция рендера science-сток'а в UI.

**Текущее покрытие:**
- Косвенно через core_render_boundary.js P2b (1 проверка: science=0 → "0")
- Косвенно через updateui_render.js (интеграция)
- Косвенно через layout.js (текстовые ассерты)

**Gap:**
0 прямых unit-тестов renderCoreScience():
- Дробные значения science (0.49, 1.5, 99.9) → fmtTick контракт (v12.110)
- Boundary science=0 (fmtFloor → "0" vs fmtTick → "0.00")
- Большие значения (1e6, 1e15)
- Отрицательные (если science<0 из-за bug)
- NaN/Infinity
- Idempotent ×2/×3
- Throw-ветки (нет #science)
- Чистая функция (state не мутируется)

## Критерии готовности

1. Создать файл `js/tests/rendercorescience_boundary.js`
2. Прямые unit-тесты S1-S12:
   - **S1-S3**: Дробные значения (0.49→"0.49", 1.5→"1.50", 99.99→"99.99")
   - **S4**: Boundary science=0 → "0" (fmtTick floor-ветка)
   - **S5-S6**: Большие значения (1e6→"1000000", 1e15→"1000000000000000")
   - **S7**: Отрицательные science=-5 → "-5" (если возможно из state)
   - **S8**: NaN → "NaN" (без throw)
   - **S9**: Infinity → "Infinity" (без throw)
   - **S10**: Idempotent ×2 (тот же результат при повторном вызове)
   - **S11**: Throw-ветка (нет #science → Error 'renderCoreScience: нет #science')
   - **S12**: Чистая функция (state не мутируется после вызова)
3. Интегрировать в `js/tests/run-all.js` (files array)
4. Все тесты PASS, 0 FAIL
5. JSDOM smoke PASS
6. Browser test skipped (non-UI task)
7. Deploy ok

## Примечания

- renderCoreScience использует fmtTick (v12.110, ui-science-stock-fmt)
- fmtTick: дробные → toFixed(2), целые → floor
- Функция simple (5 строк), но важная для UI
- Текущий тест P2b проверяет только science=0 → insufficient coverage
