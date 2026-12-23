# HexDrop — симулятор кейсов и апгрейда CS2

Фанатский проект на виртуальных монетах: без пополнения, вывода и реальных денег.
Не связан с Valve. Counter-Strike и изображения скинов принадлежат Valve Corporation.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 23 теста логики (Vitest)
npm run build      # готовый сайт в dist/ (можно выложить на любой статический хостинг)
```

База `public/data/db.json` уже собрана. Обновить её из ByMykel/CSGO-API:

```bash
npm run data -- --refresh          # перекачать skins.json и crates.json в .cache/ и пересобрать базу
npm run data -- --images           # плюс скачать картинки в public/img (для хостинга без Steam CDN)
```

Без `--images` картинки грузятся прямо со Steam CDN (`community.akamai.steamstatic.com`).

## Структура

```
scripts/
  build-data.mjs      скачивает исходники один раз, пишет компактный public/data/db.json
  cases.config.mjs    состав кейсов: настоящие, «По качеству», «Безумные», «Бестселлеры»
public/data/db.json   488 скинов, 21 кейс (≈260 КБ)
src/
  data/prices.json    условные цены: база по редкости, износ, StatTrak, ручные цены популярных скинов
  lib/                чистая логика без React
    rng.ts            crypto.getRandomValues → число [0,1); seededRng для тестов
    odds.ts           шансы в единицах 0.001% (сумма ровно 100 000), выбор предмета
    wear.ts           float → износ (FN <0.07, MW <0.15, FT <0.38, WW <0.45, BS), доли износов
    pricing.ts        цена экземпляра и матожидание дропа
    caseInfo.ts       цена кейса = средний дроп / 0.9, шкала риска 1–4, бонус ивента
    upgrade.ts        шанс = моё / желаемое × 0.92 (макс. 80%), быстрый выбор, исход и угол стрелки
    wallet.ts         списание без ухода в минус
    daily.ts          бонус раз в 24 ч, серия 7 дней
    items.ts          создание предмета: float, износ, StatTrak 10%
    db.ts router.ts sound.ts ui.ts
    __tests__/        распределение на 100 000 открытий, апгрейд, износ, баланс, бонус
  store/game.ts       Zustand + persist (localStorage): баланс, инвентарь, история, статистика
  i18n.ts             русский / английский
  components/         Header, BottomNav, DropsFeed, EventBanner, CaseCard, ItemCard, Platform, RiskBar, Modal…
  pages/              Home, CasePage + Roulette, Enhance, Inventory, Daily, Profile, Menu
```

## Дизайн-токены (tailwind.config.js)

| Токен | Значение | Где |
|---|---|---|
| `bg` | `#141122` | фон |
| `card` / `card2` / `line` | `#1C1930` / `#242040` / `#2F2A52` | карточки, рамки |
| `accent` | `#5B4BC9` | основные кнопки, неон |
| `active` | `#E8365D` | активный пункт, кнопка открытия |
| `price` | `#6FF0B0` | цены |
| `bonus` | `#FFB870` | бонусы ивента |
| `r.mil` `r.res` `r.cla` `r.cov` `r.gold` | `#4FB4FF` `#8E5BFF` `#F04BC8` `#EB4B4B` `#FFC54D` | редкости |

Шрифт Montserrat, заголовки 800 капсом. Кнопки `.btn-primary` / `.btn-hot` / `.btn-ghost` — скошенные шестиугольники (`clip-path`) с неоновым свечением.

## Как устроена честность

1. Сначала `openCase` / `upgrade` в сторе определяют результат через `crypto.getRandomValues` и сразу сохраняют его.
2. Потом анимация останавливается точно на нём: в рулетке выигрыш стоит на позиции 50 ленты, в апгрейде стрелка встаёт на угол `r·360°`, а зелёная зона нарисована от 0° до `шанс·360°`.
3. Показанные шансы — те же целые числа, по которым идёт розыгрыш.
4. Повторный клик во время анимации игнорируется (`busy` в сторе), баланс не может уйти в минус.

## Публикация на GitHub Pages

Workflow `.github/workflows/deploy.yml` при каждом пуше в `main` прогоняет тесты, собирает сайт и выкладывает `dist/`.
Один раз включи: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Сайт будет по адресу `https://<логин>.github.io/hexdrop/`.
