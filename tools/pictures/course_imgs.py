import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch
import numpy as np, os

OUT = "out/"
os.makedirs(OUT, exist_ok=True)
BG = "#131722"; GRID = "#1e222d"; TXT = "#e6e8ee"; MUTED = "#8a8f9c"
UP = "#26a69a"; DN = "#ef5350"; CRT = "#2962ff"; GOLD = "#ffb74d"; SUP = "#f23645"; DEM = "#089981"
plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": TXT})
W, H = 12, 6.6


def fig_ax(xlim, ylim):
    fig = plt.figure(figsize=(W, H), facecolor=BG)
    ax = fig.add_axes([0.03, 0.05, 0.94, 0.9]); ax.set_facecolor(BG)
    ax.set_xlim(*xlim); ax.set_ylim(*ylim); ax.axis("off")
    return fig, ax


def candle(ax, x, o, h, l, c, w=0.6, lw=2, alpha=1):
    col = UP if c >= o else DN
    ax.plot([x, x], [l, h], color=col, lw=lw, zorder=3, alpha=alpha)
    b0, b1 = sorted([o, c])
    ax.add_patch(Rectangle((x - w / 2, b0), w, max(b1 - b0, 0.02), fc=col, ec=col, zorder=4, alpha=alpha))


def candles(ax, ohlc, x0=0, w=0.6, lw=1.6):
    for i, (o, h, l, c) in enumerate(ohlc):
        candle(ax, x0 + i, o, h, l, c, w, lw)


def tag(ax, x, y, t, fc, tc="white", size=13, ha="left", va="center"):
    ax.text(x, y, t, color=tc, fontsize=size, ha=ha, va=va, zorder=10, fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.35", fc=fc, ec="none"))


def note(ax, x, y, t, col=TXT, size=13, ha="left"):
    ax.text(x, y, t, color=col, fontsize=size, ha=ha, va="center", zorder=10, fontweight="bold")


def arrow(ax, x0, y0, x1, y1, col=TXT, lw=2):
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0), arrowprops=dict(arrowstyle="-|>", color=col, lw=lw), zorder=9)


def save(fig, name):
    fig.savefig(OUT + name, dpi=110, facecolor=BG); plt.close(fig)


def walk(points, n, seed, vol=0.06):
    rng = np.random.default_rng(seed); ks = sorted(points)
    c = np.interp(np.arange(n), ks, [points[k] for k in ks]) + rng.normal(0, vol, n)
    for k in ks: c[k] = points[k]
    o = np.r_[c[0], c[:-1]]
    h = np.maximum(o, c) + np.abs(rng.normal(0, vol, n)); l = np.minimum(o, c) - np.abs(rng.normal(0, vol, n))
    return list(zip(o, h, l, c))


# 1. what trading is
fig, ax = fig_ax((0, 12), (0, 10))
xs = np.linspace(0.5, 5.5, 50); ax.plot(xs, 3 + 4 * (xs - 0.5) / 5 + 0.25 * np.sin(xs * 4), color=UP, lw=4)
tag(ax, 0.5, 2.2, "BUY here (low)", UP); tag(ax, 3.6, 8.6, "SELL here (high)", UP)
note(ax, 0.7, 9.4, "BUY  =  you win if price goes UP", UP, 15)
xs = np.linspace(6.5, 11.5, 50); ax.plot(xs, 7.5 - 4 * (xs - 6.5) / 5 + 0.25 * np.sin(xs * 4), color=DN, lw=4)
tag(ax, 6.5, 8.6, "SELL here (high)", DN); tag(ax, 9.3, 2.2, "BUY back here (low)", DN)
note(ax, 6.7, 9.4, "SELL  =  you win if price goes DOWN", DN, 15)
save(fig, "01_buy_sell.png")

# 2. candle anatomy
fig, ax = fig_ax((0, 12), (0, 10))
candle(ax, 3, 3.5, 8.5, 1.5, 7, w=1.6, lw=4)
candle(ax, 9, 7, 8.5, 1.5, 3.5, w=1.6, lw=4)
for x, (top, bot), oc in [(3, (7, 3.5), ("CLOSE", "OPEN")), (9, (7, 3.5), ("OPEN", "CLOSE"))]:
    tag(ax, x + 1.1, top, oc[0], "#434651", size=12); tag(ax, x + 1.1, bot, oc[1], "#434651", size=12)
    tag(ax, x + 1.1, 8.5, "HIGH (top of wick)", "#434651", size=11); tag(ax, x + 1.1, 1.5, "LOW (bottom of wick)", "#434651", size=11)
    note(ax, x - 1.15, 5.25, "body", MUTED, 12, ha="right"); note(ax, x - 0.2, 7.9, "wick", MUTED, 11, ha="right")
note(ax, 1.4, 9.5, "GREEN = price went UP", UP, 15); note(ax, 7.4, 9.5, "RED = price went DOWN", DN, 15)
save(fig, "02_candle.png")

# 3. timeframes
fig, ax = fig_ax((-1, 15), (0, 10))
candle(ax, 1, 3, 8.2, 2, 7.2, w=1.4, lw=4)
note(ax, 1, 9.3, "1 candle on 1H", TXT, 14, ha="center")
small = walk({0: 3.0, 3: 2.1, 6: 4.5, 9: 8.1, 11: 7.2}, 12, 2, vol=0.2)
small[0] = (3.0, 3.3, 2.6, 2.8); small[3] = (2.4, 2.6, 2.0, 2.3); small[9] = (7.6, 8.2, 7.4, 8.0); small[11] = (7.5, 7.7, 7.1, 7.2)
candles(ax, small, x0=3, w=0.6)
note(ax, 8.5, 9.3, "= the same hour as 12 candles on 5m", TXT, 14, ha="center")
arrow(ax, 2.1, 5, 2.8, 5, GOLD, 3)
note(ax, 7, 0.7, "Big timeframe = the map.   Small timeframe = the street.", GOLD, 14, ha="center")
save(fig, "03_timeframes.png")

# 4. where stops are
fig, ax = fig_ax((-1, 31), (0, 10))
pts = walk({0: 6, 5: 4, 9: 6.5, 14: 4.05, 18: 6.2, 23: 4.1, 29: 6}, 30, 4, vol=0.12)
candles(ax, pts)
lowv = min(p[2] for p in pts)
ax.plot([-1, 31], [lowv, lowv], color=GOLD, lw=2, ls="--")
for x in np.linspace(1, 28, 10):
    ax.text(x, lowv - 0.9, "stop", color="white", fontsize=10, ha="center", fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.25", fc=DN, ec="none"))
note(ax, 15, 1.5, "Many traders put their STOP just under the same low.", TXT, 14, ha="center")
note(ax, 15, 0.6, "Big players know this. That pile of stops is what they hunt.", GOLD, 14, ha="center")
note(ax, 0, 9.4, "Equal lows = a pool of stop losses (\"liquidity\")", TXT, 15)
save(fig, "04_stops.png")

# 5. CRT range
fig, ax = fig_ax((-1, 13), (0, 10))
candle(ax, 3, 7.6, 8.4, 2.4, 3.2, w=1.6, lw=4)
for y, ls, t in [(8.4, "-", "HIGH"), (5.4, "--", "50%  (the middle)"), (2.4, "-", "LOW")]:
    ax.plot([2, 12.5], [y, y], color=CRT, lw=3, ls=ls)
    tag(ax, 8.5, y, t, CRT, size=14)
note(ax, 0, 9.4, "Candle 1 = the RANGE (on 30m, 1H, 4H or 1D)", TXT, 16)
note(ax, 4.3, 0.8, "We only care about 3 prices: its high, its low and its middle.", GOLD, 13)
save(fig, "05_crt_range.png")

# 6. sweep vs breakout
fig, ax = fig_ax((0, 14), (0, 10))
for x0, good in [(0.8, True), (7.8, False)]:
    candle(ax, x0 + 1, 7.6, 8.4, 3.4, 4.0, w=1.2, lw=3)
    ax.plot([x0 + 0.2, x0 + 5.6], [3.4, 3.4], color=CRT, lw=2.5)
    if good:
        candle(ax, x0 + 3.2, 4.0, 5.6, 1.6, 5.2, w=1.2, lw=3)
        tag(ax, x0 + 0.2, 9.4, "SWEEP  ✓", UP, size=16)
        note(ax, x0 + 0.2, 0.7, "wick goes under, candle closes back INSIDE", UP, 12)
        arrow(ax, x0 + 4.5, 1.9, x0 + 3.5, 1.7, GOLD, 2); note(ax, x0 + 4.6, 2.0, "stop hunt", GOLD, 12)
    else:
        candle(ax, x0 + 3.2, 4.0, 4.3, 1.4, 1.9, w=1.2, lw=3)
        tag(ax, x0 + 0.2, 9.4, "BREAKOUT  ✗", DN, size=16)
        note(ax, x0 + 0.2, 0.7, "candle CLOSES under the low = real move down", DN, 12)
    tag(ax, x0 + 4.0, 3.4, "LOW", CRT, size=11)
note(ax, 7, 9.4, "", TXT)
save(fig, "06_sweep_vs_breakout.png")

# 7. supply & demand zones
fig, ax = fig_ax((-1, 29), (0, 10))
d = walk({0: 5, 3: 3.2, 4: 3.25, 5: 3.3, 6: 3.25, 7: 5.6, 9: 7.0, 12: 7.6}, 13, 5, vol=0.08)
d[4] = (3.25, 3.45, 3.05, 3.3); d[5] = (3.3, 3.45, 3.1, 3.2); d[6] = (3.2, 3.5, 3.1, 3.3); d[7] = (3.3, 5.7, 3.25, 5.6)
candles(ax, d)
ax.add_patch(Rectangle((3.4, 3.05), 10, 0.45, fc=DEM, alpha=0.35, ec=DEM, lw=2))
tag(ax, 0, 9.4, "DEMAND zone", DEM, size=15); note(ax, 0, 8.6, "pause → then a big jump UP", TXT, 12)
note(ax, 6, 2.4, "buyers waiting here", DEM, 12, ha="center")
s = walk({0: 4, 3: 6.6, 4: 6.65, 5: 6.6, 6: 6.7, 7: 4.4, 9: 3.0, 12: 2.6}, 13, 6, vol=0.08)
s[4] = (6.65, 6.9, 6.5, 6.6); s[5] = (6.6, 6.85, 6.5, 6.7); s[6] = (6.7, 6.9, 6.55, 6.6); s[7] = (6.6, 6.65, 4.3, 4.4)
candles(ax, s, x0=15)
ax.add_patch(Rectangle((18.4, 6.5), 10, 0.4, fc=SUP, alpha=0.35, ec=SUP, lw=2))
tag(ax, 15, 9.4, "SUPPLY zone", SUP, size=15); note(ax, 15, 8.6, "pause → then a big drop DOWN", TXT, 12)
note(ax, 21, 7.5, "sellers waiting here", SUP, 12, ha="center")
save(fig, "07_zones.png")

# 8. bounce entry
fig, ax = fig_ax((-1, 25), (0, 10))
b = walk({0: 7.5, 6: 4.2, 7: 3.6, 8: 4.4, 12: 5.4, 17: 7.2, 22: 8.6}, 23, 7, vol=0.1)
b[7] = (4.0, 4.1, 3.3, 3.9); b[8] = (3.9, 4.6, 3.8, 4.5)
candles(ax, b)
ax.add_patch(Rectangle((-1, 3.2), 26, 0.7, fc=DEM, alpha=0.3, ec=DEM, lw=2))
tag(ax, 18, 3.55, "15m DEMAND", DEM, size=12)
arrow(ax, 4, 1.8, 6.8, 3.3, GOLD); note(ax, 0, 1.5, "1. price dips INTO the zone", GOLD, 13)
arrow(ax, 11, 2.3, 8.3, 4.4, UP); note(ax, 10.3, 2.0, "2. candle closes back ABOVE  →  BUY", UP, 13)
note(ax, 0, 9.4, "Entry type 1: BOUNCE", TXT, 16)
save(fig, "08_bounce.png")

# 9. breakout + retest
fig, ax = fig_ax((-1, 25), (0, 10))
r = walk({0: 3, 5: 4.4, 7: 5.4, 9: 6.6, 12: 5.4, 13: 5.6, 17: 7.4, 22: 8.6}, 23, 8, vol=0.08)
r[7] = (4.9, 5.6, 4.8, 5.5); r[12] = (5.6, 5.7, 4.75, 5.3); r[13] = (5.3, 5.9, 5.2, 5.8)
candles(ax, r)
ax.add_patch(Rectangle((-1, 4.6), 26, 0.6, fc=SUP, alpha=0.3, ec=SUP, lw=2))
tag(ax, 18, 4.9, "15m SUPPLY", SUP, size=12)
note(ax, 0, 9.4, "Entry type 2: BREAKOUT + RETEST", TXT, 16)
arrow(ax, 3.5, 7.4, 6.8, 5.7, TXT); note(ax, 0, 7.8, "1. BREAK: closes above the zone", TXT, 12)
arrow(ax, 13, 2.5, 12.1, 4.7, GOLD); note(ax, 9.5, 2.1, "2. RETEST: comes back to it", GOLD, 12)
arrow(ax, 17, 3.4, 13.3, 5.8, UP); note(ax, 14.6, 3.1, "3. HOLDS: closes above → BUY", UP, 12)
save(fig, "09_breakout_retest.png")

# 10. stop, targets, R
fig, ax = fig_ax((0, 14), (0, 10))
ax.add_patch(Rectangle((2, 2.5), 6, 1.5, fc=DN, alpha=0.35))
ax.add_patch(Rectangle((2, 4.0), 6, 4.5, fc=UP, alpha=0.2))
for y, t, c in [(8.5, "TP2  (other side of range)  = +3R", UP), (6.0, "TP1  (50%)  = +1.3R", UP), (4.0, "ENTRY", "#434651"), (2.5, "STOP  = −1R", DN)]:
    ax.plot([2, 8], [y, y], color=c if c != "#434651" else "white", lw=2.5)
    tag(ax, 8.3, y, t, c, size=13)
note(ax, 0.3, 3.25, "1R", DN, 16); note(ax, 0.3, 6.2, "3R", UP, 16)
note(ax, 0.3, 9.5, "R = what you risk.   Risk $100 → 1R = $100 → TP2 here = +$300", GOLD, 14)
note(ax, 0.3, 0.8, "Stop is just past the zone. If price goes there, the idea was wrong. You're out.", TXT, 12)
save(fig, "10_stop_targets.png")

# 11. win rate vs R
fig = plt.figure(figsize=(W, H), facecolor=BG)
ax = fig.add_axes([0.07, 0.14, 0.9, 0.7]); ax.set_facecolor(BG)
res = [-1, 2.5, -1, -1, 2.5, -1, 2.5, -1, -1, 2.5]
ax.bar(range(1, 11), res, color=[UP if r > 0 else DN for r in res], width=0.7)
ax.axhline(0, color=MUTED, lw=1)
for i, v in enumerate(res):
    ax.text(i + 1, v + 0.15 if v > 0 else v / 2, f"{v:+g}R", ha="center", color=TXT, fontsize=12, fontweight="bold")
ax.set_xticks(range(1, 11)); ax.set_xticklabels([f"trade {i}" for i in range(1, 11)], color=MUTED, fontsize=10)
ax.set_yticks([]); [s.set_visible(False) for s in ax.spines.values()]
fig.text(0.07, 0.92, "6 losses (−6R)  +  4 wins (+10R)  =  +4R profit", color=GOLD, fontsize=17, fontweight="bold")
fig.text(0.07, 0.04, "You can lose MORE trades than you win and still make money, because wins are bigger.", color=TXT, fontsize=13)
save(fig, "11_win_rate.png")

# 12. benner
fig, ax = fig_ax((2013, 2037), (0, 10))
for y, k, c in [(2016, "B", GOLD), (2019, "A", SUP), (2023, "C", DEM), (2026, "B", GOLD), (2032, "C", DEM), (2034, "B", GOLD), (2035, "A", SUP)]:
    ax.add_patch(Rectangle((y - 0.45, 1.5), 0.9, 6.5, fc=c, alpha=0.35 if y <= 2026 else 0.15))
    tag(ax, y, 8.6 if y != 2035 else 0.9, f"{k}\n{y}", c, tc="black", size=12, ha="center")
ax.annotate("YOU ARE HERE", xy=(2026, 5), xytext=(2027.6, 5.6), color=GOLD, fontsize=14, fontweight="bold", arrowprops=dict(arrowstyle="-|>", color=GOLD, lw=2))
note(ax, 2013.3, 9.75, "A = panic     B = good times, prices high → SELL     C = hard times, prices low → BUY", TXT, 13)
save(fig, "12_benner.png")
print("ok")
