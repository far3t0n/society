// v12.83 (feature-svg-icons): inline SVG-иконки — одна точка (CODING_RULES 3/8).
// Было: эмодзи в index.html (🌾🍽🍞🔬👥⏱📚🌍🌳🔄🛠).
// inline (без внешних файлов), currentColor (цвет наследуется от текста),
// viewBox 24 — scale через CSS svg.icon (1em).
var ICON_PATHS = {
    food: 'M12 3c-4 0-7 3-7 7 0 5 7 11 7 11s7-6 7-11c0-4-3-7-7-7z', // еда — пашня/плод
    meat: 'M15.5 4a5.5 5.5 0 0 0-5.2 7.3L4 17.6A2 2 0 1 0 6.4 20l6.3-6.3A5.5 5.5 0 1 0 15.5 4z', // добыча — кусок мяса
    plate: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12z', // потребление — тарелка
    bread: 'M12 5c-5 0-9 1.8-9 4v10h18V9c0-2.2-4-4-9-4z', // net — хлеб
    sci: 'M9 3h6v4l4 7a5 5 0 0 1-5 7h-4a5 5 0 0 1-5-7l4-7V3z', // наука — колба
    people: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0v1H5v-1z', // люди
    tick: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.7-4-2.4V7z', // тик — часы
    book: 'M4 4h13a3 3 0 0 1 3 3v13H7a3 3 0 0 0-3 3V4z', // грамотность — книга
    earth: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-8 10h16a8 8 0 0 1-16 0z', // территория — земля
    tree: 'M12 2L5 12h3l-4 6h6v4h4v-4h6l-4-6h3L12 2z', // prestige — дерево
    reset: 'M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z', // ресет — стрелка
};
function iconSvg(name) {
    if (!ICON_PATHS[name]) throw new Error('iconSvg: нет иконки ' + name); // v9.3: явный (CODING_RULES 12)
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="' + ICON_PATHS[name] + '"/></svg>';
}
