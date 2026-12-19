# CRT Trading Course (Windows app)

Learn trading from zero, step by step: candles, market structure, stop hunts and the CRT range, sweeps and bias, supply & demand zones, entries, and risk.

The course has **8 modules**. Each module has short lessons with pictures, then a **chart exam** where you do it yourself:

- click candles and price levels
- drag boxes over supply and demand zones
- replay a chart candle by candle and press **BUY** or **SELL** at the right moment
- place your own stop and targets

Pass an exam (70% right on the first try) to unlock the next module. Every retry shows new charts. Progress is saved on your computer.

## Get the app

1. Open the **Actions** tab of this repository.
2. Click the latest green **Build Windows app** run.
3. Under **Artifacts**, download **CRT-Trading-Course-Windows** and unzip it.
4. Run the **Setup** `.exe` to install, or the **portable** `.exe` to run it without installing.

Windows may show a "Windows protected your PC" warning, because the app is not code-signed. Click **More info → Run anyway**.

To publish a proper download on the **Releases** page, push a version tag:

```bash
git tag v1.0.0
```

```bash
git push origin v1.0.0
```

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
| `main.js` | Electron start file: opens the app window |
| `app/index.html`, `app/style.css` | The app's screens |
| `app/app.js` | Modules, lessons, exam player, saved progress |
| `app/lessons.js` | Lesson text (17 lessons) |
| `app/exams.js` | The 8 chart exams |
| `app/chart.js` | The small candlestick chart used in the exams |
| `app/img/` | Lesson pictures |
| `indicator/CRT_SD_Benner.pine` | The TradingView indicator (Pine Script v6) this course teaches |
| `.github/workflows/build-windows.yml` | Builds the Windows `.exe` on every push |

This is a learning tool, not financial advice.
