# fix-version-stale-v1281

**Приоритет: 0 (баг — блокирует всё)**

## Проблема
Дрейф версии (повторный, как v12.61/v12.70):
- CONFIG.VERSION (config.js) = v12.79
- ?v= в index.html (×17) = v12.80
- Последняя закрытая таска = v12.80

Нужно: CONFIG.VERSION + ?v= ×17 → v12.81

## Файлы
- js/config.js (CONFIG.VERSION)
- index.html (?v= ×17)

## Критерии
- [ ] CONFIG.VERSION = 'v12.81'
- [ ] ?v=v12.81 ×17 в index.html
- [ ] node js/tests/run-all.js → ALL PASS
