/* Swish Run rider kit (catalog): gear options, colourways, prints and the preset riders. Data only.
   Part of swish-run.rider-kit/v1. */

/* =====================================================================
   Gear catalogue (data). Colourways carry their own colours.
   A colourway with `pat` is a print (pattern shader). rarity: rare | legendary.
   ===================================================================== */
export const PT = {
  flames: { type: 'flames', c0: '#1b1d22', c1: '#f06a1a', c2: '#ffc93a' },
  zebra: { type: 'zebra', c0: '#efe7d2', c1: '#17181c' },
  leopard: { type: 'leopard', c0: '#e0a54a', c1: '#2a1d14', c2: '#a8642a' },
  tiger: { type: 'tiger', c0: '#ea7f1c', c1: '#16171a' },
  pixel: { type: 'pixel', c0: '#5d6b45', c1: '#3a4330', c2: '#8f8a5c', c3: '#24291f' },
  arctic: { type: 'pixel', c0: '#b9c2cf', c1: '#7d8899', c2: '#e6e9ee', c3: '#4b5566' },
  check: { type: 'checker', c0: '#1b1d22', c1: '#f0c341' },
  bolt: { type: 'chevron', c0: '#2a2f3a', c1: '#d8ff3a', c2: '#1fb5a3' },
  dots: { type: 'dots', c0: '#e86aa8', c1: '#fff4fa', c2: '#4a2a7a' },
  galaxy: { type: 'galaxy', c0: '#14122a', c1: '#5a2fa8', c2: '#1fa3b5' },
  aurora: { type: 'fade', c0: '#1fb5a3', c1: '#6b3fc4', c2: '#e86aa8', k: 1 },
  retro: { type: 'retro', c0: '#2a2558', c1: '#ff8a2a', c2: '#ff4fa0', c3: '#ffd23a' },
  camoForest: { type: 'camo', c0: '#56603e', c1: '#2f3628', c2: '#857f55', c3: '#a8a072' },
  camoSnow: { type: 'camo', c0: '#c9ced6', c1: '#8f98a6', c2: '#eceef2', c3: '#5d6675' },
};
const pj = (name, p, trim, rarity, o = {}) => ({ name, body: p.c0, top: p.c0, sleeve: p.c0, trim, zip: '#1d2026', pat: { ...p, ...o }, rarity });
const phd = (name, p, hood, rarity, o = {}) => ({ name, body: p.c0, sleeve: p.c0, hood, trim: hood, pat: { ...p, ...o }, rarity });
const pp = (name, p, band, rarity, o = {}) => ({ name, base: p.c0, pocket: p.c1, band, pat: { ...p, ...o }, rarity });
const cp = (name, p, rarity) => ({ name, base: p.c0, pocket: p.c1, pat: p, rarity });
// Costumes (prototype): animal onesies worn over the normal body, never a new body. Panda cream is not white
// (the colour rule), and the black limbs, yoke, ears and patches carry the silhouette on snow.
const PANDA = { cream: '#e6dcc3', ink: '#1c1d21' };
export const SKIN = [{ name: 'Light', a: '#efc9a4', b: '#d9ad86' }, { name: 'Tan', a: '#d29d72', b: '#b98559' }, { name: 'Brown', a: '#a06a45', b: '#86563a' }, { name: 'Deep', a: '#6b4430', b: '#553424' }];

// Slots in group 'character' are picked once when the player starts (body, skin, hair, facial hair).
// Every other slot is gear: worn, won and swapped later. Every gear item fits both bodies.
export const GEAR = {
  body: {
    label: 'Body', group: 'character',
    options: [{ id: 'man', label: 'Man' }, { id: 'woman', label: 'Woman' }],
    colorways: [{ name: 'Body' }],
  },
  skin: {
    label: 'Skin', group: 'character',
    options: [{ id: 'skin', label: 'Skin tone' }],
    colorways: [
      { name: 'Pale', a: '#f6dcc4', b: '#e6c6a8' }, ...SKIN.slice(0, 2), { name: 'Olive', a: '#c49a6c', b: '#a9825a' }, ...SKIN.slice(2),
    ],
  },
  hair: {
    label: 'Hair', group: 'character',
    // Style (the chips) and colour (the swatches) are picked apart. The colour also colours the beard and moustache.
    // Men keep short hair (their pick is the beard); women pick a tail style. A woman starts with a ponytail.
    options: [{ id: 'short', label: 'Short', bodies: ['man'] }, { id: 'ponytail', label: 'Ponytail', bodies: ['woman'] }, { id: 'braid', label: 'Braid', bodies: ['woman'] },
      { id: 'pigtails', label: 'Pigtails', bodies: ['woman'] }, { id: 'bun', label: 'Low bun', bodies: ['woman'] }],
    colorways: [
      { name: 'Black', a: '#1f1a17' }, { name: 'Dark brown', a: '#3b2a1e' }, { name: 'Brown', a: '#6b4a2e' }, { name: 'Auburn', a: '#8a3a22' },
      { name: 'Ginger', a: '#b8582a' }, { name: 'Blonde', a: '#c9a25a' }, { name: 'Platinum', a: '#e3d8bc' }, { name: 'Grey', a: '#9a9aa0' },
      { name: 'Pink dye', a: '#e86aa8' }, { name: 'Teal dye', a: '#1fa39a' },
    ],
  },
  face: {
    label: 'Beard', group: 'character',
    // Men only (bodies). Takes the hair colour.
    options: [{ id: 'clean', label: 'Clean shaven' }, { id: 'beard', label: 'Full beard', bodies: ['man'] }, { id: 'goatee', label: 'Goatee', bodies: ['man'] }, { id: 'moustache', label: 'Moustache', bodies: ['man'] }],
    colorways: [{ name: 'Hair colour' }],
  },
  head: {
    label: 'Head',
    options: [{ id: 'helmet', label: 'Helmet' }, { id: 'beanie', label: 'Beanie' },
      { id: 'hood', label: 'Panda hood', colorways: [{ name: 'Panda', a: PANDA.cream, b: PANDA.ink, lining: '#2a2b30', rarity: 'legendary' }] }],
    colorways: [
      { name: 'Charcoal knit', a: '#2c3038', b: '#e3a72f' },
      { name: 'Cream knit', a: '#ece2c8', b: '#2c3038' },
      { name: 'Ember', a: '#e8742a', b: '#1d2026' },
      { name: 'Teal', a: '#1c8a8e', b: '#e8742a' },
      { name: 'Violet', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Gold', a: '#e3b23c', b: '#1b1d22', rarity: 'rare' },
      { name: 'Flames', a: '#1b1d22', b: '#f06a1a', pat: { ...PT.flames, scale: 2.3 }, rarity: 'rare' },
      { name: 'Zebra', a: '#efe7d2', b: '#17181c', pat: { ...PT.zebra, scale: 1.6 }, rarity: 'rare' },
      { name: 'Checker', a: '#1b1d22', b: '#f0c341', pat: { ...PT.check, scale: 1.6 } },
      { name: 'Galaxy', a: '#14122a', b: '#c9b8ff', pat: { ...PT.galaxy, scale: 1.5 }, rarity: 'legendary' },
    ],
  },
  goggles: {
    label: 'Goggles',
    options: [{ id: 'pano', label: 'Panoramic' }, { id: 'classic', label: 'Classic frame' }, { id: 'flat', label: 'Flat shield' }],
    colorways: [
      { name: 'Sunset mirror', bot: '#d0206e', top: '#ffb020', frame: '#16181d', strap: '#e8742a', strap2: '#16181d' },
      { name: 'Ice mirror', bot: '#3a46d8', top: '#7cf0ff', frame: '#eef1f4', strap: '#e9eef2', strap2: '#2b6fd6' },
      { name: 'Emerald', bot: '#0f5f3a', top: '#7af0a0', frame: '#16181d', strap: '#1d9ea0', strap2: '#16181d' },
      { name: 'Rose gold', bot: '#9a3f5a', top: '#ffc8b4', frame: '#f2e6e0', strap: '#d98a8a', strap2: '#f2e6e0' },
      { name: 'Smoke', bot: '#121418', top: '#59606c', frame: '#16181d', strap: '#2c3038', strap2: '#e8742a' },
      { name: 'Purple haze', bot: '#2a1a6a', top: '#c070ff', frame: '#16181d', strap: '#5a3fb0', strap2: '#c9b8ff' },
      { name: 'Gold mirror', bot: '#8a5a10', top: '#ffe58a', frame: '#16181d', strap: '#16181d', strap2: '#e3b23c', rarity: 'rare' },
      { name: 'Chrome', bot: '#5d6470', mid: '#c9d0da', top: '#ffffff', frame: '#c9d0da', strap: '#1b1d22', strap2: '#c9d0da', rarity: 'rare' },
      { name: 'Rainbow', bot: '#7a3cff', mid: '#2fd0c0', top: '#ffc020', frame: '#16181d', strap: '#16181d', strap2: '#ff4fa0', rarity: 'legendary' },
    ],
  },
  neck: {
    label: 'Neck',
    options: [{ id: 'none', label: 'None', colorways: [{ name: 'None', tone: '#d9c2a8' }] }, { id: 'gaiter', label: 'Neck gaiter' }, { id: 'bandana', label: 'Bandana' }],
    colorways: [
      { name: 'Black', a: '#1d2026', b: '#3a3f49' },
      { name: 'Teal print', a: '#1f8f86', b: '#ece2c8' },
      { name: 'Ember print', a: '#c9462a', b: '#1d2026' },
      { name: 'Violet print', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Lime', a: '#c8f03a', b: '#1b1d22' },
    ],
  },
  top: {
    label: 'Top',
    options: [{ id: 'jacket', label: 'Ski jacket', colorways: [
      { name: 'Teal / ember', body: '#137a80', top: '#1d9ea0', sleeve: '#1d9ea0', trim: '#e8742a', zip: '#1d2026' },
      { name: 'Violet / gold', body: '#4e33a3', top: '#6b4cc8', sleeve: '#6b4cc8', trim: '#f0c341', zip: '#1d2026' },
      { name: 'Ember / night', body: '#c95a24', top: '#e8742a', sleeve: '#e8742a', trim: '#1d2026', zip: '#1d2026' },
      { name: 'Night gold', body: '#1f2228', top: '#30343c', sleeve: '#30343c', trim: '#e3b23c', zip: '#e3b23c', rarity: 'rare' },
      pj('Inferno', PT.flames, '#f06a1a', 'legendary'),
      pj('Zebra', PT.zebra, '#e8742a', 'rare'),
      pj('Leopard', PT.leopard, '#2a1d14', 'rare'),
      pj('Tiger', PT.tiger, '#ece2c8', 'rare'),
      pj('Pixel camo', PT.pixel, '#e8742a'),
      pj('Arctic pixel', PT.arctic, '#1d9ea0'),
      pj('Racing check', PT.check, '#f0c341'),
      pj('Bolt chevrons', PT.bolt, '#d8ff3a'),
      pj('Bubblegum dots', PT.dots, '#4a2a7a'),
      pj('Galaxy', PT.galaxy, '#c9b8ff', 'legendary'),
      pj('Aurora fade', PT.aurora, '#1d2026', 'legendary', { scale: 1.6 }),
      pj('Retro 80s', PT.retro, '#ffd23a', 'rare'),
    ] }, { id: 'hoodie', label: 'Oversized hoodie' },
      { id: 'onesie', label: 'Panda onesie', colorways: [{ name: 'Panda', body: PANDA.cream, sleeve: PANDA.ink, yoke: PANDA.ink, trim: PANDA.ink, rarity: 'legendary' }] }],
    colorways: [
      { name: 'Mustard / charcoal', body: '#e3a72f', sleeve: '#2c3038', hood: '#2c3038', trim: '#ece2c8' },
      { name: 'Glacier teal', body: '#1f9a8f', sleeve: '#444a55', hood: '#444a55', trim: '#f0c341' },
      { name: 'Aurora fade', body: '#6b3fc4', body2: '#1fb5a3', sleeve: '#6b3fc4', sleeve2: '#2a2f3a', hood: '#1d2026', trim: '#1d2026', rarity: 'rare' },
      phd('Inferno', PT.flames, '#1b1d22', 'legendary'),
      phd('Zebra', PT.zebra, '#17181c', 'rare'),
      phd('Tiger', PT.tiger, '#16171a', 'rare'),
      phd('Galaxy', PT.galaxy, '#14122a', 'legendary'),
      phd('Pixel camo', PT.pixel, '#3a4330'),
    ],
  },
  bottom: {
    label: 'Pants',
    options: [{ id: 'ski', label: 'Ski pants', colorways: [
      { name: 'Ember', base: '#e57c25', pocket: '#c96a1c', lower: '#15607a', band: '#9fd6e3' },
      { name: 'Charcoal', base: '#363a42', pocket: '#2c2f35', lower: '#2a2d33', band: '#e8742a' },
      { name: 'Glacier grey', base: '#b4bcc6', pocket: '#9ea7b2', lower: '#1d9ea0', band: '#f0c341' },
      { name: 'Snow camo', base: '#c9ced6', camo: ['#c9ced6', '#8f98a6', '#eceef2', '#5d6675'], pocket: '#8f98a6', pat: PT.camoSnow, rarity: 'rare' },
      pp('Inferno', PT.flames, '#f06a1a', 'legendary', { scale: 0.9 }),
      pp('Zebra', PT.zebra, '#17181c', 'rare'),
      pp('Leopard', PT.leopard, '#2a1d14', 'rare'),
      pp('Tiger', PT.tiger, '#16171a', 'rare'),
      pp('Pixel camo', PT.pixel, '#24291f'),
      pp('Arctic pixel', PT.arctic, '#4b5566'),
      pp('Racing check', PT.check, '#f0c341'),
      pp('Bolt chevrons', PT.bolt, '#d8ff3a'),
      pp('Bubblegum dots', PT.dots, '#4a2a7a'),
      pp('Galaxy', PT.galaxy, '#c9b8ff', 'legendary'),
      pp('Aurora fade', PT.aurora, '#1d2026', 'legendary', { scale: 1.1 }),
      pp('Retro 80s', PT.retro, '#ffd23a', 'rare'),
    ] }, { id: 'cargo', label: 'Baggy cargo' },
      { id: 'onesie', label: 'Panda onesie', colorways: [{ name: 'Panda', base: PANDA.ink, pocket: PANDA.ink, hip: PANDA.cream, tail: PANDA.ink, rarity: 'legendary' }] }],
    colorways: [
      { name: 'Sand', base: '#b89c6c', pocket: '#a1875b' },
      { name: 'Charcoal', base: '#3a3e47', pocket: '#31343b' },
      { name: 'Forest camo', base: '#56603e', camo: ['#56603e', '#2f3628', '#857f55', '#a8a072'], pocket: '#2f3628', pat: PT.camoForest, rarity: 'rare' },
      cp('Pixel camo', PT.pixel),
      cp('Night zebra', { ...PT.zebra, c0: '#2c3038', c1: '#9aa3b0' }, 'rare'),
    ],
  },
  gloves: {
    label: 'Gloves',
    options: [{ id: 'glove', label: 'Glove' }, { id: 'mitt', label: 'Mitten' },
      { id: 'paw', label: 'Panda paws', colorways: [{ name: 'Panda', a: PANDA.ink, b: PANDA.ink, pad: '#3a3b42', rarity: 'legendary' }] }],
    colorways: [
      { name: 'Black / ember', a: '#23262d', b: '#e8742a' },
      { name: 'Tan leather', a: '#b8875a', b: '#3a2a1f' },
      { name: 'Cream', a: '#ece2c8', b: '#2c3038' },
      { name: 'Neon lime', a: '#c8f03a', b: '#1b1d22' },
      { name: 'Violet', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Leopard', a: '#e0a54a', b: '#2a1d14', pat: { ...PT.leopard, scale: 1.4 }, rarity: 'rare' },
      { name: 'Zebra', a: '#efe7d2', b: '#17181c', pat: { ...PT.zebra, scale: 1.5 }, rarity: 'rare' },
    ],
  },
  boots: {
    label: 'Boots',
    options: [{ id: 'boot', label: 'Ski boot' }],
    colorways: [
      { name: 'Teal', shell: '#1c8a8e', buckle: '#d5dade' },
      { name: 'Graphite', shell: '#2e3239', buckle: '#e8742a' },
      { name: 'White', shell: '#e3e7ea', buckle: '#1d2026' },
      { name: 'Ember', shell: '#e8742a', buckle: '#1b1d22' },
      { name: 'Violet', shell: '#5a3fb0', buckle: '#f0c341' },
      { name: 'Lime', shell: '#c8f03a', buckle: '#1b1d22' },
      { name: 'Gold', shell: '#e3b23c', buckle: '#1b1d22', rarity: 'rare' },
      { name: 'Galaxy', shell: '#14122a', buckle: '#c9b8ff', pat: { ...PT.galaxy, scale: 1.4 }, rarity: 'legendary' },
    ],
  },
  skis: {
    label: 'Skis',
    options: [{ id: 'allmtn', label: 'All-mountain' }, { id: 'twin', label: 'Twin tip' }, { id: 'race', label: 'Race' }, { id: 'powder', label: 'Powder' }, { id: 'park', label: 'Park' }, { id: 'retro', label: 'Retro' }],
    colorways: [
      { name: 'Night ember', base: '#1d2026', stripe: '#e8742a', tip: '#ece2c8', edge: '#121418' },
      { name: 'Glacier', base: '#e6ebef', stripe: '#1f9a8f', tip: '#2c3038', edge: '#121418' },
      { name: 'Gold rush', base: '#22252b', stripe: '#e3b23c', tip: '#e3b23c', edge: '#c9952a', rarity: 'rare' },
      { name: 'Neon lime', base: '#c8f03a', stripe: '#1b1d22', tip: '#1b1d22', edge: '#121418' },
      { name: 'Sunset fade', base: '#ff8a2a', stripe: '#ffffff', tip: '#2a1a4a', edge: '#121418', pat: { type: 'fade', c0: '#ff8a2a', c1: '#e8406e', c2: '#6b3fc4', k: 1, scale: 0.62 }, rarity: 'rare' },
      { name: 'Inferno', base: '#1b1d22', stripe: '#f06a1a', tip: '#1b1d22', edge: '#121418', pat: { ...PT.flames, axis: 2, scale: 0.8 }, rarity: 'legendary' },
      { name: 'Zebra', base: '#efe7d2', stripe: '#17181c', tip: '#17181c', edge: '#121418', pat: { ...PT.zebra, scale: 0.8 }, rarity: 'rare' },
      { name: 'Checker', base: '#1b1d22', stripe: '#f0c341', tip: '#f0c341', edge: '#121418', pat: { ...PT.check, c1: '#f2f2f2', scale: 2.2 } },
      { name: 'Galaxy', base: '#14122a', stripe: '#c9b8ff', tip: '#14122a', edge: '#121418', pat: { ...PT.galaxy, scale: 1.2 }, rarity: 'legendary' },
      { name: 'Bolt', base: '#2a2f3a', stripe: '#d8ff3a', tip: '#d8ff3a', edge: '#121418', pat: { ...PT.bolt, scale: 1.4 } },
      { name: 'Wood retro', base: '#c08a4e', stripe: '#e8742a', tip: '#1b1d22', edge: '#2a1d14', pat: { type: 'wood', c0: '#c48e52', c1: '#8a5a2e' } },
      { name: 'Candy dots', base: '#7fd6ff', stripe: '#ff5fa2', tip: '#ff5fa2', edge: '#121418', pat: { type: 'dots', c0: '#7fd6ff', c1: '#ffffff', c2: '#ff5fa2', scale: 2.2 } },
      { name: 'Pixel', base: '#5d6b45', stripe: '#e8742a', tip: '#24291f', edge: '#121418', pat: { ...PT.pixel, scale: 1.4 } },
    ],
  },
  poles: {
    label: 'Poles',
    options: [{ id: 'pole', label: 'Ski poles' }],
    colorways: [
      { name: 'Graphite', shaft: '#3a3f48', grip: '#1b1d22', basket: '#e8742a' },
      { name: 'Night', shaft: '#1f2228', grip: '#1b1d22', basket: '#1f2228' },
      { name: 'Teal', shaft: '#1c8a8e', grip: '#1b1d22', basket: '#e8742a' },
      { name: 'Ember', shaft: '#e8742a', grip: '#1b1d22', basket: '#1b1d22' },
      { name: 'Violet', shaft: '#5a3fb0', grip: '#1b1d22', basket: '#f0c341' },
      { name: 'Lime', shaft: '#c8f03a', grip: '#1b1d22', basket: '#1b1d22' },
      { name: 'Gold', shaft: '#e3b23c', grip: '#1b1d22', basket: '#1b1d22', rarity: 'rare' },
      { name: 'Chrome', shaft: '#c9d0da', grip: '#1b1d22', basket: '#5d6470', rarity: 'rare' },
    ],
  },
};
export const allowed = (look, slot, id) => { const o = GEAR[slot].options.find(x => x.id === id); return !!o && (!o.bodies || o.bodies.includes(look.body ? look.body.id : 'man')); };
// Suits: a matching top + pants, worn as one item (the top and pants can still be picked apart).
// The starter suits come first; the print suits pair every jacket print with the ski pants of the same name.
export const SUITS = [
  { name: 'Teal / ember', top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Charcoal'] },
  { name: 'Violet / gold', top: ['jacket', 'Violet / gold'], bottom: ['ski', 'Charcoal'] },
  ...GEAR.top.options[0].colorways.filter(c => c.pat && GEAR.bottom.options[0].colorways.some(d => d.name === c.name))
    .map(c => ({ name: c.name, top: ['jacket', c.name], bottom: ['ski', c.name], rarity: c.rarity })),
  { name: 'Pixel camo street', top: ['hoodie', 'Pixel camo'], bottom: ['cargo', 'Pixel camo'] },
  { name: 'Panda costume', top: ['onesie', 'Panda'], bottom: ['onesie', 'Panda'], rarity: 'legendary' },
];
// The first option of a slot this body may have (used when a body change leaves a not-allowed option on).
export const firstAllowed = (look, slot) => GEAR[slot].options.find(o => allowed(look, slot, o.id)).id;
export const cwList = (slot, id) => { const d = GEAR[slot]; const o = d.options.find(x => x.id === id) || d.options[0]; return o.colorways || d.colorways; };
export const cw = (look, slot) => { const l = cwList(slot, look[slot].id); return l[Math.min(look[slot].cw, l.length - 1)]; };
export const pick = (slot, id, name) => { const i = cwList(slot, id).findIndex(c => c.name === name); if (i < 0) console.warn('missing colourway', slot, id, name); return { id, cw: Math.max(0, i) }; };
export const kit = o => Object.fromEntries(Object.entries(o).map(([s, [id, n]]) => [s, pick(s, id, n)]));
// What a new player gets: the character defaults and the starter outfit for each body (all standard items).
// The setup screen changes only the character slots; the gear comes from here.
export const STARTER = {
  man: kit({ body: ['man', 'Body'], skin: ['skin', 'Light'], hair: ['short', 'Brown'], face: ['clean', 'Hair colour'],
    head: ['helmet', 'Teal'], goggles: ['pano', 'Smoke'], neck: ['none', 'None'], top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Charcoal'],
    gloves: ['glove', 'Black / ember'], boots: ['boot', 'Graphite'], skis: ['allmtn', 'Night ember'], poles: ['pole', 'Graphite'] }),
  woman: kit({ body: ['woman', 'Body'], skin: ['skin', 'Light'], hair: ['ponytail', 'Brown'], face: ['clean', 'Hair colour'],
    head: ['helmet', 'Violet'], goggles: ['pano', 'Rose gold'], neck: ['none', 'None'], top: ['jacket', 'Violet / gold'], bottom: ['ski', 'Charcoal'],
    gloves: ['glove', 'Violet'], boots: ['boot', 'Violet'], skis: ['twin', 'Candy dots'], poles: ['pole', 'Violet'] }),
};
export const RIDERS = [
  { name: 'Kai', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Teal'], goggles: ['pano', 'Sunset mirror'], skin: ['skin', 'Light'], hair: ['short', 'Black'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Ember'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Teal'], skis: ['allmtn', 'Night ember'], poles: ['pole', 'Teal'] }) },
  { name: 'Nova', look: kit({ body: ['woman', 'Body'], head: ['helmet', 'Galaxy'], goggles: ['flat', 'Purple haze'], skin: ['skin', 'Tan'], hair: ['ponytail', 'Dark brown'], face: ['clean', 'Hair colour'], neck: ['gaiter', 'Black'], top: ['jacket', 'Galaxy'], bottom: ['ski', 'Galaxy'], gloves: ['glove', 'Violet'], boots: ['boot', 'Graphite'], skis: ['race', 'Galaxy'], poles: ['pole', 'Violet'] }) },
  { name: 'Blaze', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Flames'], goggles: ['pano', 'Gold mirror'], skin: ['skin', 'Tan'], hair: ['short', 'Black'], face: ['beard', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Inferno'], bottom: ['ski', 'Inferno'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Graphite'], skis: ['twin', 'Inferno'], poles: ['pole', 'Ember'] }) },
  { name: 'Zee', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Cream knit'], goggles: ['classic', 'Ice mirror'], skin: ['skin', 'Deep'], hair: ['braid', 'Black'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['hoodie', 'Zebra'], bottom: ['cargo', 'Charcoal'], gloves: ['mitt', 'Cream'], boots: ['boot', 'White'], skis: ['park', 'Zebra'], poles: ['pole', 'Night'] }) },
  { name: 'Roar', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Gold'], goggles: ['pano', 'Smoke'], skin: ['skin', 'Light'], hair: ['short', 'Ginger'], face: ['goatee', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Tiger'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Tan leather'], boots: ['boot', 'Graphite'], skis: ['powder', 'Gold rush'], poles: ['pole', 'Gold'] }) },
  { name: 'Pix', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Teal'], goggles: ['flat', 'Emerald'], skin: ['skin', 'Pale'], hair: ['pigtails', 'Platinum'], face: ['clean', 'Hair colour'], neck: ['gaiter', 'Teal print'], top: ['jacket', 'Pixel camo'], bottom: ['cargo', 'Pixel camo'], gloves: ['mitt', 'Neon lime'], boots: ['boot', 'Lime'], skis: ['allmtn', 'Pixel'], poles: ['pole', 'Lime'] }) },
  { name: 'Rad', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Ember'], goggles: ['classic', 'Rainbow'], skin: ['skin', 'Brown'], hair: ['short', 'Black'], face: ['moustache', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Retro 80s'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Violet'], boots: ['boot', 'Violet'], skis: ['retro', 'Wood retro'], poles: ['pole', 'Violet'] }) },
  { name: 'Luna', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Charcoal knit'], goggles: ['pano', 'Rose gold'], skin: ['skin', 'Brown'], hair: ['bun', 'Auburn'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Leopard'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Cream'], boots: ['boot', 'White'], skis: ['twin', 'Candy dots'], poles: ['pole', 'Chrome'] }) },
];
