# BUG: loadState — неизвестные/не-числовые ключи из save (приоритет 0)

## Зачем
`loadState()` (state.js): `const s = { ...DEFAULT_STATE, ...parsed }` + sanitize
только для `number`. Три дыры:
1. **Неизвестные ключи** из старого/вредного save (extra keys) остаются в state
   навсегда (saveState пишет их обратно каждый тик).
2. **non-finite → 0** для НЕЧИСЛОВЫХ полей: `literacyCost` (int) / `territoryLevel` (int)
   — если в save `"abc"` (не число), `typeof v !== 'number'` → sanitize пропускает,
   мусор остаётся; если `Infinity`-null → 0, но `territoryLevel`/`literacyCost` = 0
   ломает цены (cost 0 = бесплатно).
3. **boolean/string в числовых полях**: `people: "100"` → state.people = "100" (string)
   → `state.people * eff` работает (coercion), но `Number.isInteger(state.people)` = false,
   clampRoles: `floor("100" * scale)` — string×number = number, ок, но UI/тесты ломаются.

## Что сделать
1. `loadState()`: после merge — whitelist: `const s = {}; for (const k of Object.keys(DEFAULT_STATE)) s[k] = parsed[k] !== undefined ? parsed[k] : DEFAULT_STATE[k];`
2. Sanitize: числовые поля (whitelist) → `typeof v !== 'number' || !isFinite(v) ? 0 : v`;
   для int-полей (people, territoryLevel, yieldLevel, literacyLevel, literacyCost, priests, woodWorkers, tick, runSci, prestige) — `Math.floor(v)`.
   Единая точка: `sanitizeState(parsed)` (новая функция, 10 строк).
3. Неизвестные ключи — выбрасываются (whitelist).

## Тесты (state_save.js)
- `loadState: неизвестные ключи (extra) — выбрасываются`
- `loadState: people="100" (string) → 100 (number)`
- `loadState: people=Infinity-null → 0` (уже есть, сохранить)
- `loadState: literacyCost=0 (негатив/0) → 0 (не бесплатно: floor(0)=0)` — ок, 0 = default? Нет: literacyCost 0 = бесплатно — sanitize не должен менять 0→default. whitelist+floor(0)=0, default=1. **Поведение: 0 остаётся 0 (игрок так заработал?)** — НЕТ: literacyCost 0 из мусорного save. Решено: floor, 0 → 0 (не валидируем значения, только тип). Тест: type = number.
- `loadState: boolean true в people → 0 (typeof !== number)`
