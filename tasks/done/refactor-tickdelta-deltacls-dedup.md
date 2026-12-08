# refactor-tickdelta-deltacls-dedup — P3

## Контекст

Тик-панель (js/tickdelta.js) использует две функции для классификации чисел в pos/neg/zero:
1. `deltaCls(v)` — строка 46-48: `v > 0 ? 'pos' : (v < 0 ? 'neg' : '')`
2. `tdRowCls(cls, v)` — строка 57-59: `'td-row ' + cls + ' ' + (v > 0 ? 'pos' : (v < 0 ? 'neg' : 'zero'))`

Обе функции дублируют логику классификации (CODING_RULES 3: одна формула = одно место).

**Различие**: `deltaCls` возвращает `''` для нуля, `tdRowCls` возвращает `'zero'`.

## Задача

Создать единую функцию для классификации pos/neg/zero с параметром emptyForZero:

```javascript
// v12.XXX (refactor-tickdelta-deltacls-dedup): единая классификация pos/neg/zero.
// emptyForZero=true → deltaCls-контракт ('' для нуля, v11.14), emptyForZero=false → tdRowCls-контракт ('zero').
function classifyValue(v, emptyForZero) {
    if (v > 0) return 'pos';
    if (v < 0) return 'neg';
    return emptyForZero ? '' : 'zero';
}
```

Заменить дубли:
1. В `deltaCls` (или удалить и вызывать `classifyValue(v, true)` напрямую)
2. В `tdRowCls` — вызывать `classifyValue(v, false)`

## Критерии готовности

- [ ] Создана функция `classifyValue(v, emptyForZero)`
- [ ] `deltaCls` удалена или переписана на `classifyValue(v, true)`
- [ ] `tdRowCls` переписана на `classifyValue(v, false)`
- [ ] Все тесты PASS (`node js/tests/run-all.js`)
- [ ] JSDOM smoke PASS (`node js/tests/dom_smoke.js`)
- [ ] Browser-тест PASS (не UI-таска, cadence check)
- [ ] TODO.md обновлён
- [ ] Deploy в /tmp/far3t0n.github.io/society/

## Ограничения

- **НЕ** менять поведение (обратная совместимость)
- **НЕ** добавлять новые сущности
- **ТОЛЬКО** refactor без изменения API