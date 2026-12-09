# Task 144: audit-css-inline-styles

## Цель
Найти inline-styles в index.html и вынести в <style> или CSS-классы (CODING_RULES: 분리 стилей и разметки).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
3. [x] grep для style= в index.html — найден 1 inline-style (строка 811, .hint)
4. [x] Вынести повторяющиеся стили в <style> блок — все свойства в .hint CSS
5. [x] Проверить визуально (browser check) — display:block, color:#ffb34a, fontSize:12px, text:'💡 грамотность готова к покупке'
6. [x] Запустить тесты — 5177 PASS, 0 FAIL

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 02:11
