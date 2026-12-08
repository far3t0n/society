# test-sliderlabel-btn-boundary — sliderLabelEl/sliderBtnEl happy-path + idempotency + all workers

> **STATUS: duplicate/covered** — перенесено 2026-12-08 (task_016 cleanup). Покрыто sliderlabelbtn_boundary.js (17 checks), не выполнялось как таска.

**Приоритет:** P3 (сгенерированная таска — test)  
**Тип:** test  
**Функции:** `sliderLabelEl(id)` (js/sliders.js:176), `sliderBtnEl(id)` (js/sliders.js:181)  
**Gap:** `sliderLabelEl` и `sliderBtnEl` имеют только throw-тесты (slider_cache_integration.js T4/T5 — missing DOM → throw), но 0 happy-path direct unit-coverage. Функции — guard-хелперы для sliderEls-кэша (getElementById(id) → el; !el → throw 'sliderEls: нет #' + id).  
**Контракт:** happy-path возвращает узел; missing → throw с префиксом 'sliderEls: нет #'; idempotent (повторный вызов — тот же объект); все 3 worker-ключа (food/wood/sci) + btn-ids работают.  
**Зависимости:** `js/sliders.js`, `js/tests/test_env.js` (фабрика)  
**Критерии приёмки:**
1. sliderLabelEl('food') → объект узла с id='sl-food-v' (happy-path)
2. sliderLabelEl('wood') → объект узла с id='sl-wood-v'
3. sliderLabelEl('sci') → объект узла с id='sl-sci-v'
4. sliderLabelEl('__missing__') → throw 'sliderEls: нет #__missing__'
5. sliderLabelEl идемпотентен (два вызова → тот же объект)
6. sliderBtnEl('sl-food-p') → объект узла (happy-path)
7. sliderBtnEl('sl-food-m') → объект узла
8. sliderBtnEl('sl-wood-p') → объект узла
9. sliderBtnEl('sl-sci-m') → объект узла
10. sliderBtnEl('__missing__') → throw 'sliderEls: нет #__missing__'
11. sliderBtnEl идемпотентен
12. Все тесты в js/tests/sliderlabelbtn_boundary.js
13. Регистрация в js/tests/run-all.js
14. node js/tests/run-all.js → 0 FAIL
15. node js/tests/dom_smoke.js → PASS