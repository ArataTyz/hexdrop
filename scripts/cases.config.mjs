// Состав кейсов. Названия скинов — точно как в ByMykel/CSGO-API (для фаз Doppler: "Имя (Phase 2)").

// Настоящие кейсы CS2: содержимое берётся из crates.json как есть
export const REAL_CASES = [
  'Kilowatt Case',
  'Revolution Case',
  'Recoil Case',
  'Dreams & Nightmares Case',
  'Fracture Case',
  'Clutch Case',
  'Gallery Case',
  'Fever Case',
  'Snakebite Case',
  'Prisma 2 Case',
];

// «По качеству»: одна редкость в кейсе. Шанс предмета обратно пропорционален его цене^power
export const QUALITY_CASES = [
  { id: 'q-mil', name: { ru: 'Армейское', en: 'Mil-Spec' }, rarity: 'mil', limit: 20, power: 0.5 },
  { id: 'q-res', name: { ru: 'Запрещённое', en: 'Restricted' }, rarity: 'res', limit: 16, power: 0.6 },
  { id: 'q-cla', name: { ru: 'Засекреченное', en: 'Classified' }, rarity: 'cla', limit: 14, power: 0.7 },
  { id: 'q-cov', name: { ru: 'Тайное', en: 'Covert' }, rarity: 'cov', limit: 12, power: 0.8, hit: true },
  {
    id: 'q-knife',
    name: { ru: 'Нож', en: 'Knife' },
    rarity: 'gold',
    power: 1,
    feature: '★ M9 Bayonet | Crimson Web',
    names: [
      '★ Navaja Knife | Rust Coat', '★ Shadow Daggers | Safari Mesh', '★ Gut Knife | Safari Mesh',
      '★ Navaja Knife | Safari Mesh', '★ Survival Knife | Night Stripe', '★ Gut Knife',
      '★ Huntsman Knife | Slaughter', '★ Falchion Knife | Fade', '★ Flip Knife | Doppler (Phase 2)',
      '★ Ursus Knife | Fade', '★ Stiletto Knife | Fade', '★ Paracord Knife | Fade',
      '★ Classic Knife | Fade', '★ Nomad Knife | Fade', '★ Kukri Knife | Fade',
      '★ Skeleton Knife | Fade', '★ Talon Knife | Fade', '★ M9 Bayonet | Crimson Web',
      '★ Bayonet | Lore', '★ Karambit | Tiger Tooth', '★ Karambit | Doppler (Phase 4)',
      '★ Butterfly Knife | Fade', '★ Karambit | Fade',
    ],
  },
];

// «Безумные» и «Бестселлеры»: [название скина, вес]. Шанс = вес / сумма весов (округление до 0.001% с суммой ровно 100%)
export const CUSTOM_CASES = [
  {
    id: 'all-in', section: 'crazy', name: { ru: 'Ва-банк', en: 'All In' }, feature: '★ Karambit | Fade', hit: true,
    items: [
      ['P250 | Sand Dune', 4200], ['Nova | Predator', 3000], ['AWP | Safari Mesh', 2000],
      ['Glock-18 | Water Elemental', 500], ['AK-47 | Redline', 250],
      ['★ Gut Knife | Safari Mesh', 30], ['★ Karambit | Fade', 12], ['★ Karambit | Doppler (Ruby)', 8],
    ],
  },
  {
    id: 'one-shot', section: 'crazy', name: { ru: 'Один выстрел', en: 'One Shot' }, feature: 'AWP | Dragon Lore',
    items: [
      ['SSG 08 | Dragonfire', 2600], ['AWP | Atheris', 2600], ['AWP | Chromatic Aberration', 1800],
      ['AWP | Duality', 1500], ['AWP | Neo-Noir', 700], ['AWP | Hyper Beast', 400], ['AWP | Asiimov', 220],
      ['AWP | Containment Breach', 100], ['AWP | Lightning Strike', 50], ['AWP | Gungnir', 20], ['AWP | Dragon Lore', 10],
    ],
  },
  {
    id: 'ice-heart', section: 'crazy', name: { ru: 'Ледяное сердце', en: 'Ice Heart' }, feature: '★ Sport Gloves | Pandora\'s Box',
    items: [
      ['MP9 | Starlight Protector', 3500], ['UMP-45 | Primal Saber', 2800], ['P90 | Asiimov', 1900],
      ['AK-47 | Ice Coaled', 1200], ['★ Moto Gloves | Spearmint', 300], ['★ Driver Gloves | King Snake', 150],
      ['★ Specialist Gloves | Crimson Kimono', 90], ['★ Sport Gloves | Vice', 40], ['★ Sport Gloves | Pandora\'s Box', 20],
    ],
  },
  {
    id: 'ak-classics', section: 'best', name: { ru: 'AK Классика', en: 'AK Classics' }, feature: 'AK-47 | Fire Serpent', hit: true,
    items: [
      ['AK-47 | Slate', 3000], ['AK-47 | Elite Build', 2500], ['AK-47 | Redline', 1700], ['AK-47 | Neon Rider', 1000],
      ['AK-47 | Bloodsport', 700], ['AK-47 | Asiimov', 500], ['AK-47 | Vulcan', 300], ['AK-47 | The Empress', 200],
      ['AK-47 | Case Hardened', 60], ['AK-47 | Fire Serpent', 40],
    ],
  },
  {
    id: 'm4-deagle', section: 'best', name: { ru: 'M4 и Дигл', en: 'M4 & Deagle' }, feature: 'M4A1-S | Printstream',
    items: [
      ['Desert Eagle | Trigger Discipline', 2600], ['M4A1-S | Emphorosaur-S', 2400], ['Desert Eagle | Ocean Drive', 1500],
      ['M4A4 | Temukau', 1100], ['Desert Eagle | Code Red', 800], ['M4A1-S | Golden Coil', 650],
      ['Desert Eagle | Printstream', 450], ['M4A1-S | Printstream', 300], ['M4A4 | The Emperor', 150],
      ['Desert Eagle | Blaze', 40], ['M4A4 | Howl', 10],
    ],
  },
  {
    id: 'knife-tree', section: 'best', name: { ru: 'Нож под ёлкой', en: 'Knife Under the Tree' }, feature: '★ Skeleton Knife | Fade',
    items: [
      ['USP-S | Kill Confirmed', 2600], ['Glock-18 | Fade', 25], ['USP-S | Printstream', 2400], ['P250 | Asiimov', 3000],
      ['★ Navaja Knife | Rust Coat', 400], ['★ Ursus Knife | Fade', 180], ['★ Skeleton Knife | Fade', 120],
      ['★ Talon Knife | Fade', 60], ['★ Butterfly Knife | Fade', 40],
    ],
  },
];
