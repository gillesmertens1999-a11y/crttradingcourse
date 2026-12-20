# CRT Trading Course™ (Windows app)

© 2026 MrtnsTrades. All rights reserved. See [LICENSE](LICENSE).

Learn trading from zero, step by step, in **4 levels and 21 modules**: basics, order types, candle types, market structure, stop hunts and the CRT range, sweeps and bias, which CRT level matters, supply & demand, entries, sessions & timing, top-down analysis, the dollar (DXY), risk, futures basics, trade management, psychology & journaling, drawdown maths, news events, your own trading plan, prop firm rules, and a final exam.

Every module has short lessons with pictures, then a **chart exam** where you do it yourself: click candles and price levels, drag boxes over zones, replay a chart candle by candle and press **BUY** or **SELL** at the right moment, and place your own stop and targets. Every wrong answer explains why it is wrong.

Also in the app:

- **XP, ranks and badges**: climb from Rookie to Master
- **Practice mode**: endless random charts, full trades, your own execution stats
- **Real charts**: real gold, EUR/USD and Nasdaq setups from the last 60 days, played to the real outcome
- **Backtest**: scroll through 60 days of real 5-minute charts, mark your own setups, and compare with the course rules
- **Review mistakes** (spaced repetition), **Weak spots** and **Flashcards**
- **Session clock** and a **Before you trade** checklist
- **Reminders**: a Windows notification before the London, New York and Nasdaq open (can keep running in the tray and start with Windows)
- **Daily challenge**: one new chart a day, with a streak
- **Journal** with stats (R curve, results by setup, grade, market and feeling), **My trading plan** and a **Glossary**
- **5 languages**: English, Nederlands, Français, Deutsch, Español (pick it at the top right; the lesson pictures are translated too)
- **Auto-update**: the installed app updates itself

Progress is saved on your computer.

## Get the app

1. Open the **Releases** page of this repository and pick the newest version.
2. Download **CRT-Trading-Course-Setup-x.y.z.exe** and run it.
3. That's it: the installed app checks for updates by itself and asks you to restart when a new version is ready.

The **portable** `.exe` runs without installing, but it can't update itself.

Windows may show a "Windows protected your PC" warning the first time, because the app is not code-signed. Click **More info → Run anyway**.

**New version:** raise `"version"` in `package.json` (for example 1.1.0 → 1.2.0) and push to `main`. GitHub builds it, publishes release `v1.2.0`, and every installed app updates.

## Run from the source code

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm start
```

Build the Windows `.exe` files yourself (on Windows):

```bash
npm run dist
```

## What's in here

| Path | What it is |
|---|---|
| `main.js` | Electron start file: opens the app window, runs the auto-updater, sends session reminders (tray) |
| `preload.js` | Safe bridge for update status between Electron and the app screen |
| `app/index.html`, `app/style.css` | The app's screens |
| `app/app.js` | Levels, modules, lessons, exam player, XP and badges, practice, daily challenge, journal, plan, glossary |
| `app/exams2.js` | The newer exams and the practice / daily trade generator |
| `app/exams3.js` | Exams for order types, CRT levels, DXY, futures, trade management, drawdown |
| `app/glossary.js` | Glossary words |
| `app/brand.js` | Keeps the ownership notice visible |
| `app/real.js` | Finds real CRT setups in real 5-minute data (same rules as the indicator) |
| `app/features.js` | Flashcards, mistake review, weak spots, session clock, checklist, journal stats, sounds and confetti |
| `app/lessons.js` | Lesson text (47 lessons) |
| `app/pictures.js`, `app/pics.js` | Lesson pictures (SVG with real text) and the code that shows and translates them |
| `app/backtest.js` | Backtest mode |
| `app/exams.js` | The 8 chart exams |
| `app/i18n.js`, `app/i18n/` | Translations: `keys.js` lists the English texts, `nl.js`, `fr.js`, `de.js`, `es.js` give them in the same order |
| `app/chart.js` | The small candlestick chart used in the exams |
| `tools/pictures/` | Makes the lesson pictures: `python3 make.py` (needs matplotlib) |
| `tools/i18n/` | Translation tables: `node build.cjs` rebuilds `app/i18n/` |
| `assets/` | Tray icon |
| `indicator/CRT_SD_Benner.pine` | The TradingView indicator (Pine Script v6) this course teaches |
| `.github/workflows/build-windows.yml` | Builds the Windows `.exe` on every push |

This is a learning tool, not financial advice.
