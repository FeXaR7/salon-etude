// Icônes maison, style bicolore : remplacent les emojis à l'affichage, sans toucher aux données.
// Un emoji absent de la table reste tel quel. Rien n'est changé dans code, pre, champs et listes.
(() => {
  // forme pâle (class="d") puis trait ; grille de 24 px
  const P = {
    home: '<path class="d" d="M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6H9v6H5A1.5 1.5 0 0 1 3.5 19z"/>',
    books: '<path class="d" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path class="d" d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
    book: '<path class="d" d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6"/>',
    cards: '<rect class="d" x="7" y="3.5" width="12" height="16" rx="2"/><path d="M5 7v12.5A1.5 1.5 0 0 0 6.5 21H15M13 8.5l1.1 2.3 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>',
    check: '<rect class="d" x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
    x: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
    flask: '<path class="d" d="M7.2 14.5h9.6l2.4 4a1.8 1.8 0 0 1-1.6 2.5H6.4a1.8 1.8 0 0 1-1.6-2.5z"/><path d="M9.5 3.5h5M10 3.5v6L4.8 18a1.8 1.8 0 0 0 1.6 2.5h11.2a1.8 1.8 0 0 0 1.6-2.5L14 9.5v-6"/>',
    note: '<path class="d" d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/>',
    file: '<path class="d" d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/>',
    pencil: '<path class="d" d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m13.5 6.5 3 3"/>',
    write: '<path class="d" d="M15.5 4.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4z"/><path d="m13.5 6.5 3 3M4 21h16"/>',
    warn: '<path class="d" d="M10.3 4.4a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/><path d="M12 9.5v4M12 16.6v.1"/>',
    cap: '<path class="d" d="m2.5 9.5 9.5-5 9.5 5-9.5 5z"/><path d="M6.5 11.7V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.3M21.5 9.5V15"/>',
    tomato: '<circle class="d" cx="12" cy="13.5" r="7.5"/><path d="M12 6v-2.5M9 5.5l3 1.5 3-1.5M9.5 7.2 8 9M14.5 7.2 16 9"/>',
    bug: '<rect class="d" x="7" y="7.5" width="10" height="12" rx="5"/><path d="M9.5 7.5V6a2.5 2.5 0 0 1 5 0v1.5M12 11v8.5M3.5 13H7M17 13h3.5M4.5 8.5 7.5 10M19.5 8.5 16.5 10M4.5 18.5l3-1.5M19.5 18.5l-3-1.5"/>',
    target: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
    flame: '<path class="d" d="M12 3.5c3.5 3.2 6 6.3 6 10a6 6 0 0 1-12 0c0-2.2 1-4 2.5-5.5.3 1.8 1.2 3 2.5 3.5-.5-3 .2-5.6 1-8z"/>',
    bulb: '<path class="d" d="M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3.5z"/><path d="M9.5 19h5M10.5 21.5h3"/>',
    keyboard: '<rect class="d" x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 9.5h.1M9.3 9.5h.1M12.6 9.5h.1M15.9 9.5h.1M18 9.5h.1M6.5 12.5h.1M17.5 12.5h.1M8.5 15h7"/>',
    gear: '<circle class="d" cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/><circle cx="12" cy="12" r="6.2"/>',
    stopwatch: '<circle class="d" cx="12" cy="13.5" r="7.5"/><path d="M10 2.5h4M12 2.5V6M12 13.5l3-3M18.5 6.5l1.2-1.2"/>',
    alarm: '<circle class="d" cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M3.5 6 6.5 3.5M20.5 6l-3-2.5M7 20.5 5.5 22M17 20.5l1.5 1.5"/>',
    hourglass: '<path class="d" d="M7.5 20.5c0-3.5 4.5-5 4.5-8.5 0 3.5 4.5 5 4.5 8.5z"/><path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 3.5 4.5 5 4.5 8.5s-4.5 5-4.5 8.5M16.5 3.5c0 3.5-4.5 5-4.5 8.5s4.5 5 4.5 8.5"/>',
    monitor: '<rect class="d" x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
    laptop: '<rect class="d" x="4.5" y="5" width="15" height="10" rx="1.5"/><path d="M2.5 18.5h19"/>',
    brain: '<path class="d" d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5.5A1.5 1.5 0 0 0 9 4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1V5.5A1.5 1.5 0 0 1 15 4z"/><path d="M8.5 10.5h1.5M14 13.5h1.5"/>',
    compass: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    party: '<path class="d" d="M4 20 8.5 8.5l7 7z"/><path d="M13 4.5c.5 1 .2 2-.5 2.8M17 7.5l2-1M19.5 11c-1-.5-2-.3-2.8.5M15.5 3.5v.1M20.5 15.5v.1"/>',
    dice: '<rect class="d" x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.6"/>',
    shuffle: '<path d="M3.5 7h3.5c4 0 6 10 10 10h3.5M3.5 17h3.5c1.5 0 2.6-1.4 3.6-3.2M13.4 10.2C14.4 8.4 15.5 7 17 7h3.5M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5"/>',
    repeat: '<path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6h12M17 3.5 19.5 6 17 8.5M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5h-12M7 20.5 4.5 18 7 15.5"/>',
    robot: '<rect class="d" x="4.5" y="7.5" width="15" height="12" rx="3.5"/><path d="M12 7.5V4.5M12 4.5h.1M9 13h.1M15 13h.1M10 16.5h4M2.5 12.5v3M21.5 12.5v3" stroke-width="1.9"/>',
    setsquare: '<path class="d" d="M4 4v16h16z"/><path d="M8 12v4h4zM4 8h2M4 12h2M4 16h2"/>',
    abacus: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 8.5h17M3.5 12h17M3.5 15.5h17"/><path d="M7 8.5h.1M9.5 8.5h.1M14 12h.1M16.5 12h.1M8 15.5h.1" stroke-width="3"/>',
    trophy: '<path class="d" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a3 3 0 0 0 3 4M17 6h2.5a3 3 0 0 1-3 4M12 14v3M8.5 20.5h7M9.5 17h5l.5 3.5h-6z"/>',
    star: '<path class="d" d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z"/>',
    think: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3 2.2c-.5.2-.8.6-.8 1.2v.6M12 16.4v.1"/>',
    calendar: '<rect class="d" x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.1M12 14h.1M16 14h.1M8 17h.1M12 17h.1"/>',
    package: '<path class="d" d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/>',
    key: '<circle class="d" cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
    building: '<path class="d" d="M3.5 9 12 4l8.5 5z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 18.5h18M2.5 21h19"/>',
    snake: '<path class="d" d="M12 3.5c-3 0-4.5 1-4.5 3v3h5V11H5.5c-2 0-3 1.5-3 4.5s1 4.5 3 4.5h2v-3a2.5 2.5 0 0 1 2.5-2.5h4a2.5 2.5 0 0 0 2.5-2.5v-5c0-2-1.5-3-4.5-3z"/><path d="M10 6.2h.1"/><path d="M12 20.5c3 0 4.5-1 4.5-3v-3h-5V13h7c2 0 3-1.5 3-4.5s-1-4.5-3-4.5h-2"/>',
    sprout: '<path class="d" d="M12 14c0-4.5-3-7-8-7 0 4.5 3 7 8 7zM12 11c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z"/><path d="M12 20.5V11"/>',
    unlock: '<rect class="d" x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 7.8-1.2M12 14.5v2"/>',
    lock: '<rect class="d" x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2"/>',
    folder: '<path class="d" d="M3.5 6.5A1.5 1.5 0 0 1 5 5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
    wave: '<path class="d" d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10M11 9.5V4.5a1.5 1.5 0 0 1 3 0V10M14 10V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-12.4 4.4L2.8 15a1.5 1.5 0 0 1 2.3-1.9L8 15.5V11"/><path d="M19.5 3.5c1 .8 1.5 1.8 1.5 3"/>',
    thumb: '<path class="d" d="M7.5 10.5 11 3.5a2 2 0 0 1 2 2V9h5a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7.5z"/><rect x="3.5" y="10.5" width="4" height="9.5" rx="1"/>',
    sleep: '<path class="d" d="M18.5 14.5A7.5 7.5 0 1 1 9.5 5.5a6 6 0 0 0 9 9z"/><path d="M15 3.5h4l-4 4h4"/>',
    dizzy: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="m8 8.5 2 2M10 8.5l-2 2M14 8.5l2 2M16 8.5l-2 2M10 16a2 2 0 0 1 4 0"/>',
    cool: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M6 10h12M7 10c0 2 3.5 2 4 0M13 10c.5 2 4 2 4 0M9 15.5c1.7 1.2 4.3 1.2 6 0"/>',
    shock: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M9 9.5h.1M15 9.5h.1" stroke-width="2.4"/><ellipse cx="12" cy="15" rx="2" ry="2.5"/>',
    skip: '<path class="d" d="M5 5.5v13l9-6.5z"/><path d="M18.5 5.5v13"/>',
    pause: '<rect class="d" x="6" y="5" width="4" height="14" rx="1.2"/><rect class="d" x="14" y="5" width="4" height="14" rx="1.2"/>',
    cup: '<path class="d" d="M4.5 9h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.8M8.5 3.5c-.6.8-.6 1.7 0 2.5M12.5 3.5c-.6.8-.6 1.7 0 2.5"/>',
    trash: '<path class="d" d="M6 7.5h12l-1 12a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5z"/><path d="M4 7.5h16M9.5 7.5V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2.5M10 11v6M14 11v6"/>',
    chart: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 16.5v-4M12 16.5v-8M16 16.5v-6"/>',
    trend: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="m7 15.5 3.5-3.5 2.5 2.5 4-5M13.5 9.5H17V13"/>',
    user: '<circle class="d" cx="12" cy="8" r="4"/><path class="d" d="M4.5 20.5a7.5 7.5 0 0 1 15 0z"/>',
    users: '<circle class="d" cx="9" cy="8" r="3.5"/><path class="d" d="M2.5 20a6.5 6.5 0 0 1 13 0z"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 13.8a6.5 6.5 0 0 1 3.5 6.2"/>',
    plug: '<path class="d" d="M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0z"/><path d="M9 3.5v5M15 3.5v5M12 17v3.5"/>',
    burst: '<path class="d" d="m12 2.5 2 5.5 5.5-2-2.5 5 4.5 3-5.5 1 .5 5.5-4.5-3.5-4.5 3.5.5-5.5-5.5-1 4.5-3-2.5-5 5.5 2z"/>',
    palette: '<path class="d" d="M12 3.5a8.5 8.5 0 0 0 0 17c1.5 0 2-1 1.5-2.2-.6-1.3.3-2.8 1.7-2.8H17a3.5 3.5 0 0 0 3.5-3.5c0-4.7-3.8-8.5-8.5-8.5z"/><path d="M7.5 11h.1M10 7.5h.1M14.5 7.5h.1" stroke-width="2.4"/>',
    openbook: '<path class="d" d="M3 5h5.5A3.5 3.5 0 0 1 12 8.5V20a2.5 2.5 0 0 0-2.5-2.5H3zM21 5h-5.5A3.5 3.5 0 0 0 12 8.5V20a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
    globe: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5z"/>',
    save: '<path class="d" d="M5 3.5h11l3.5 3.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M7.5 3.5v5h8v-5M7.5 20.5v-6h9v6"/>',
    puzzle: '<path class="d" d="M4.5 8.5h3.2a2.3 2.3 0 1 1 4.6 0h3.2v3.2a2.3 2.3 0 1 1 0 4.6v3.2H12.3a2.3 2.3 0 1 0-4.6 0H4.5z"/>',
    pin: '<path class="d" d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    pushpin: '<path class="d" d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5z"/><path d="M12 12v8.5"/>',
    dot: '<circle class="d" cx="12" cy="12" r="6"/>',
    ring: '<circle cx="12" cy="12" r="6.5" stroke-width="2.2"/>',
    symbols: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 8.5l2 2-2 2M12 15.5h4"/>',
    numbers: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M7.5 9.5 9 8.5v7M12 9.5a1.5 1.5 0 1 1 2.5 1.2L12 14v1.5h3.2"/>',
    graph: '<circle class="d" cx="12" cy="5.5" r="2.3"/><circle class="d" cx="5.5" cy="17.5" r="2.3"/><circle class="d" cx="18.5" cy="17.5" r="2.3"/><path d="M11 7.5 6.5 15.5M13 7.5l4.5 8M7.8 17.5h8.4"/>',
    ladder: '<path d="M7 3v18M17 3v18"/><path class="d" d="M7 6.5h10v2.5H7zM7 11.5h10V14H7zM7 16.5h10V19H7z"/>',
    toolbox: '<rect class="d" x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M3 13h18M10 13v2h4v-2"/>',
    moon: '<path class="d" d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
    medal: '<path d="M8 3.5 10.5 9M16 3.5 13.5 9"/><circle class="d" cx="12" cy="15" r="5.5"/>',
    tree: '<path class="d" d="M12 3.5a5 5 0 0 1 4.8 6.4A4.5 4.5 0 0 1 15 18.5H9a4.5 4.5 0 0 1-1.8-8.6A5 5 0 0 1 12 3.5z"/><path d="M12 12v8.5M12 15l2.5-2"/>',
    window: '<rect class="d" x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9h17M6.5 6.8h.1M8.8 6.8h.1"/>',
    broom: '<path d="M19.5 3.5 12 11"/><path class="d" d="m12.5 10.5 1.5 1.5c.8.8.8 2 0 2.8L9 19.5c-1.5 1.5-4 1.5-5.5 0 0-1.5.7-3 2-4l3.7-5z"/><path d="M6.5 16.5l2 2"/>',
    bolt: '<path class="d" d="M13.5 3 5 13.5h6L10 21l8.5-10.5h-6z"/>',
    terminal: '<rect class="d" x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"/>',
    hole: '<ellipse class="d" cx="12" cy="15" rx="8.5" ry="4"/><path d="M8 14.5c1 .8 2.3 1.2 4 1.2s3-.4 4-1.2M12 3.5v6M9.5 7l2.5 2.5L14.5 7"/>',
    bell: '<path class="d" d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    boot: '<path class="d" d="M7 3.5h6v8l5.5 2.5a2.5 2.5 0 0 1 1.5 2.3V19H4v-2.5L7 15z"/><path d="M4 19v1.5h16V19M13 8h-2.5M13 11h-2.5"/>',
    network: '<rect class="d" x="9" y="3" width="6" height="5" rx="1"/><rect class="d" x="3" y="16" width="6" height="5" rx="1"/><rect class="d" x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/>',
    cabinet: '<rect class="d" x="4.5" y="3" width="15" height="18" rx="2"/><path d="M4.5 12h15M10 7.5h4M10 16.5h4"/>',
    calm: '<circle class="d" cx="12" cy="5.5" r="2.3"/><path class="d" d="M8.5 14.5 12 10l3.5 4.5-3.5 1z"/><path d="M3.5 18.5c2.5-1 5.5-1.5 8.5-1.5s6 .5 8.5 1.5M7 13l1.5 1.5M17 13l-1.5 1.5"/>',
    bricks: '<rect class="d" x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M3 9.5h18M3 14.5h18M9 4.5v5M15 9.5v5M9 14.5v5"/>',
    divide: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M7.5 12h9M12 8h.1M12 16h.1" stroke-width="2"/>',
    tag: '<path class="d" d="M3.5 11.6V5A1.5 1.5 0 0 1 5 3.5h6.6a1.5 1.5 0 0 1 1 .4l7.5 7.5a1.5 1.5 0 0 1 0 2.2l-6.6 6.6a1.5 1.5 0 0 1-2.2 0L4 12.7a1.5 1.5 0 0 1-.5-1.1z"/><path d="M8 8h.1" stroke-width="2.4"/>',
    nest: '<path class="d" d="M12 3.5a3 3 0 0 1 3 3c0 .8-.3 1.5-.8 2a6 6 0 0 1 3.3 5.5c0 4-2.5 6.5-5.5 6.5S6.5 18 6.5 14a6 6 0 0 1 3.3-5.5 3 3 0 0 1 2.2-5z"/><path d="M9 14.5c1.7 1 4.3 1 6 0"/>',
    chat: '<path class="d" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17H6.5A2.5 2.5 0 0 1 4 14.5z"/><path d="M8.5 10.5h7"/>',
    clipboard: '<rect class="d" x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.5M9 11h6M9 15h4"/>',
    buoy: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="m6 6 3.5 3.5M18 6l-3.5 3.5M6 18l3.5-3.5M18 18l-3.5-3.5"/>',
    knot: '<path d="M4 15c3 0 4.5-6 8-6s4 6 8 6"/><path class="d" d="M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>',
    search: '<circle class="d" cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
    export: '<path class="d" d="M4.5 12.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6z"/><path d="M12 15V3.5M8 7.5l4-4 4 4"/>',
  };
  const E = {
    '🏠': 'home', '📚': 'books', '📘': 'book', '🃏': 'cards', '✅': 'check', '❌': 'x', '🧪': 'flask', '📝': 'note',
    '📄': 'file', '✏': 'pencil', '✍': 'write', '⚠': 'warn', '🎓': 'cap', '🍅': 'tomato', '🐞': 'bug', '🎯': 'target',
    '🔥': 'flame', '💡': 'bulb', '⌨': 'keyboard', '⚙': 'gear', '⏱': 'stopwatch', '⏰': 'alarm', '⏳': 'hourglass',
    '🖥': 'monitor', '💻': 'laptop', '🧠': 'brain', '🧭': 'compass', '🎉': 'party', '🎲': 'dice', '🔀': 'shuffle',
    '🔁': 'repeat', '🤖': 'robot', '📐': 'setsquare', '🧮': 'abacus', '🏆': 'trophy', '⭐': 'star', '🤔': 'think',
    '📅': 'calendar', '🗓': 'calendar', '📦': 'package', '🔑': 'key', '🏛': 'building', '🐍': 'snake', '🌱': 'sprout',
    '🌿': 'sprout', '🔓': 'unlock', '🔐': 'lock', '📁': 'folder', '🗂': 'folder', '👋': 'wave', '👍': 'thumb',
    '😴': 'sleep', '😵': 'dizzy', '😎': 'cool', '😱': 'shock', '⏭': 'skip', '⏸': 'pause', '☕': 'cup', '🗑': 'trash',
    '📊': 'chart', '📈': 'trend', '👤': 'user', '👥': 'users', '🔌': 'plug', '💥': 'burst', '🎨': 'palette',
    '📖': 'openbook', '🌍': 'globe', '🌐': 'globe', '💾': 'save', '💽': 'save', '🧩': 'puzzle', '📍': 'pin',
    '📌': 'pushpin', '🔣': 'symbols', '🔢': 'numbers', '🕸': 'graph', '🪜': 'ladder', '🧰': 'toolbox', '🌙': 'moon',
    '🥇': 'medal', '🥈': 'medal', '🥉': 'medal', '🌳': 'tree', '🪟': 'window', '🧹': 'broom', '⚡': 'bolt',
    '🐚': 'terminal', '🕳': 'hole', '🔔': 'bell', '🥾': 'boot', '🖧': 'network', '🗄': 'cabinet', '🧘': 'calm',
    '🧱': 'bricks', '➗': 'divide', '🏷': 'tag', '🪆': 'nest', '💬': 'chat', '📋': 'clipboard', '🛟': 'buoy',
    '🪢': 'knot', '🔍': 'search', '📤': 'export',
    '🟢': 'dot', '🟡': 'dot', '🔴': 'dot', '🔵': 'dot', '⚪': 'dot', '⚫': 'dot', '⭕': 'ring',
  };
  // couleur imposée quand l'emoji portait un sens
  const TON = { '⚠': 'warn', '✅': 'good', '❌': 'bad', '🔥': 'fire', '🟢': 'good', '🟡': 'warn', '🔴': 'bad',
    '🔵': 'info', '⚪': 'pale', '⚫': 'dark', '⭕': 'bad', '🥇': 'gold', '🥈': 'silver', '🥉': 'bronze', '🍅': 'bad', '⭐': 'gold' };
  const RE = new RegExp(`(${Object.keys(E).join('|')})\\uFE0F?`, 'gu');
  const SKIP = 'code,pre,kbd,samp,textarea,input,select,option,script,style,svg,title,[contenteditable],[data-noicon]';
  const sprite = Object.entries(P).map(([n, d]) => `<symbol id="ic-${n}" viewBox="0 0 24 24">${d}</symbol>`).join('');
  const svg = (e) => {
    const n = E[e], t = TON[e];
    return `<svg class="ic${t ? ' ic-' + t : ''}" aria-hidden="true" focusable="false"><use href="#ic-${n}"/></svg>`;
  };
  function swap(node) {
    const s = node.nodeValue;
    RE.lastIndex = 0;
    if (!RE.test(s)) return;
    const p = node.parentElement;
    if (!p || p.closest(SKIP)) return;
    RE.lastIndex = 0;
    const tpl = document.createElement('template');
    tpl.innerHTML = s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(RE, (m, e) => svg(e));
    // un bouton qui n'avait qu'un emoji garde un nom pour les lecteurs d'écran
    if (!s.replace(RE, '').trim() && p.matches('button,a,[role=button]') && !p.getAttribute('aria-label') && !p.textContent.replace(RE, '').trim())
      p.setAttribute('aria-label', p.title || n2(s));
    node.replaceWith(tpl.content);
  }
  const n2 = (s) => (s.match(RE) || []).map((m) => E[m.replace('️', '')]).join(' ');
  function scan(root) {
    if (root.nodeType === 3) return swap(root);
    if (root.nodeType !== 1 || root.closest?.(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(swap);
  }
  function start() {
    const box = document.createElement('div');
    box.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${sprite}</defs></svg>`;
    document.body.prepend(box.firstChild);
    scan(document.body);
    new MutationObserver((ms) => ms.forEach((m) => (m.type === 'characterData' ? swap(m.target) : m.addedNodes.forEach(scan)))).observe(
      document.body, { childList: true, subtree: true, characterData: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  window.ICONES = { P, E, scan };
})();
