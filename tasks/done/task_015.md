# Task 015: optimize-hint-progress-dom-cache

## Цель
renderHint (js/hint.js:18) и renderProgress (js/progress.js:32 progressEl) вызывают getElementById КЖДЫЙ ТИК через UI_SECTIONS (ui.js:35-36), но id статичны ('hint', 'progress-label', 'progress-bar', 'progress-pct'). Паттерн DOM-кэша уже 5 раз применён: v12.400 formatters, v12.404 main, v12.421 buttons, v12.441 core CORE_ELS, v12.444 ui UI_CACHE. Aplicировать тот же паттерн: hint.js → hintEl кэш (+ invalidate при reset), progress.js → progressEls() кэш 3 id. Поведение 1:1, guard-throw сохранить (CODING_RULES 12).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/hint.js и js/progress.js целиком
2. [ ] hint.js: добавить кэш hintEl по образцу coreEls() (core.js:33-40)
3. [ ] progress.js: progressEls() кэш 3 id ('progress-label','progress-bar','progress-pct')
4. [ ] Инвалидация кэшей при resetState/prestige (как UI_CACHE.invalidateUiCache)
5. [ ] Boundary-тест: повторный render без getElementById (spy), throw при missing el сохранён
6. [ ] node js/tests/run-all.js → 0 FAIL, browser check (UI-таска), commit + deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 19:27
