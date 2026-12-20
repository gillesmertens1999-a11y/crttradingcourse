import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch
import numpy as np, os, textwrap

OUT = "out/"
os.makedirs(OUT, exist_ok=True)
BG = "#131722"; GRID = "#1e222d"; TXT = "#d1d4dc"; MUTED = "#8a8f9c"; PANEL = "#1e222d"
UP = "#26a69a"; DN = "#ef5350"; SUP = "#f23645"; DEM = "#089981"; CRT = "#2962ff"; GOLD = "#ffb74d"; DGRY = "#9e9e9e"
plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": TXT})

# levels from the user's screenshot (BTCUSD 5m, Bitstamp)
H4H, H4M, H4L = 47409, 47210, 47010
SZ = (47422, 47569)
DZ = (46058, 46275)
D1H = 46173


def style(ax):
    ax.set_facecolor(BG)
    for s in ax.spines.values(): s.set_color(GRID)
    ax.tick_params(colors=MUTED, labelsize=9)
    ax.grid(color=GRID, lw=0.8); ax.set_axisbelow(True)
    ax.yaxis.tick_right()
    ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: f"{v:,.0f}"))


def tag(ax, x, y, t, fc, tc="white", size=9, ha="left", va="center", z=10):
    ax.text(x, y, t, color=tc, fontsize=size, ha=ha, va=va, zorder=z, fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.3", fc=fc, ec="none"))


def path(wp, n, seed, vol=9):
    rng = np.random.default_rng(seed)
    ks = sorted(wp); x = np.arange(n)
    c = np.interp(x, ks, [wp[k] for k in ks]) + rng.normal(0, vol, n)
    for k in ks: c[k] = wp[k]
    o = np.r_[c[0] - 5, c[:-1]]
    h = np.maximum(o, c) + np.abs(rng.normal(0, vol, n)); l = np.minimum(o, c) - np.abs(rng.normal(0, vol, n))
    return o, h, l, c


def candles(ax, o, h, l, c, x0=0, w=0.6):
    for i in range(len(o)):
        col = UP if c[i] >= o[i] else DN
        ax.plot([x0 + i] * 2, [l[i], h[i]], color=col, lw=1, zorder=3)
        b0, b1 = sorted([o[i], c[i]])
        ax.add_patch(Rectangle((x0 + i - w / 2, b0), w, max(b1 - b0, 2), fc=col, ec=col, zorder=4))


def levels(ax, x0, x1, lab_x):
    ax.add_patch(Rectangle((x0, SZ[0]), x1 - x0, SZ[1] - SZ[0], fc=SUP, alpha=0.16, ec=SUP, lw=1, zorder=1))
    tag(ax, x0 + 1, SZ[1] - 20, f"15m SUPPLY {SZ[0]:,}–{SZ[1]:,}", SUP, size=8, va="top")
    for y, ls, t in [(H4H, "-", f"4H HIGH {H4H:,}"), (H4M, "--", f"4H 50% {H4M:,}"), (H4L, "-", f"4H LOW {H4L:,}")]:
        ax.plot([x0, x1], [y, y], color=CRT, ls=ls, lw=1.4, zorder=2)
        tag(ax, lab_x, y, t, CRT, size=8)


def side_box(fig, rect, title, lines):
    a = fig.add_axes(rect); a.axis("off"); a.set_xlim(0, 1); a.set_ylim(0, 1)
    a.add_patch(FancyBboxPatch((0, 0), 1, 1, boxstyle="round,pad=0,rounding_size=0.02", fc=PANEL, ec="#363a45"))
    a.text(0.06, 0.95, title, fontsize=13, fontweight="bold", va="top")
    y = 0.88
    for col, head, body in lines:
        if head:
            a.text(0.06, y, head, fontsize=10.5, fontweight="bold", color=col, va="top"); y -= 0.038
        if body:
            for ln in textwrap.wrap(body, 50):
                a.text(0.06, y, ln, fontsize=9.4, color=TXT, va="top"); y -= 0.029
        y -= 0.016


# ============================================================ 1. RIGHT NOW
wp = {0: 47050, 8: 47180, 15: 47120, 24: 47300, 30: 47260, 38: 47380, 42: 47300, 50: 47200, 59: 47190}
o, h, l, c = path(wp, 60, 3)
h = np.minimum(h, 47395); l = np.maximum(l, 47025)
fig = plt.figure(figsize=(19, 10.5), facecolor=BG)
ax = fig.add_axes([0.03, 0.07, 0.6, 0.84]); style(ax)
ax.set_xlim(-1, 100); ax.set_ylim(46850, 47680)
levels(ax, -1, 100, 80)
candles(ax, o, h, l, c)
ax.axhline(c[-1], color=UP, lw=0.8, ls=":")
tag(ax, 59.6, c[-1] + 22, "price now ≈ 47,190", "#434651", size=8.5)
# two possible paths
ax.annotate("", xy=(72, 47490), xytext=(60, 47200), arrowprops=dict(arrowstyle="-|>", color=GOLD, lw=2, ls="--"))
ax.annotate("", xy=(72, 46950), xytext=(60, 47180), arrowprops=dict(arrowstyle="-|>", color=GOLD, lw=2, ls="--"))
tag(ax, 73, 47490, "A: wick ABOVE 4H high\n→ look for a SELL", DN, size=9)
tag(ax, 73, 46935, "B: wick BELOW 4H low\n→ look for a BUY", UP, size=9)
ax.text(30, 46880, f"↓ further below: 15m DEMAND {DZ[0]:,}–{DZ[1]:,} and 1D HIGH {D1H:,}", color=DEM, fontsize=9, ha="center", fontweight="bold")
ax.set_xticks([])
side_box(fig, [0.66, 0.07, 0.32, 0.84], "What the script sees right now", [
    (TXT, "Price is INSIDE the 4H range", "Between the 4H low (47,010) and the 4H high (47,409). Nothing has been swept yet, so there is NO setup and NO entry. This is a 'wait' chart."),
    (GOLD, "It is waiting for a sweep", "A CRT setup only starts when price wicks through the 4H high or the 4H low (or a 1D, 1H or 30m level)."),
    (DN, "Path A → SELL setup", "Wick above 47,409 into the 15m supply. Then wait for the break + retest (image 2)."),
    (UP, "Path B → BUY setup", "Wick below 47,010. Then wait for the break + retest (image 3)."),
    (MUTED, "No sweep = no trade", "If price stays inside 47,010–47,409, the script does nothing, on purpose."),
])
fig.text(0.03, 0.95, "BTCUSD · 5m   Right now: no trade, waiting for a sweep", fontsize=15, fontweight="bold")
fig.text(0.98, 0.955, "levels from your chart · candles illustrative", fontsize=9, color=MUTED, ha="right")
fig.savefig(OUT + "1_right_now.png", dpi=140, facecolor=BG); plt.close(fig)


# ============================================================ scenario painter
def scenario(fname, bull):
    if bull:
        wp = {0: 47250, 6: 47200, 10: 47110, 13: 47140, 18: 47030, 22: 46965, 24: 47020, 27: 47135, 30: 47160,
              33: 47112, 35: 47150, 40: 47210, 48: 47300, 56: 47400, 60: 47415}
        sweep_i, sweep_v = 22, 46955
        zone = (47070, 47110)          # 15m supply that pushed price down into the sweep
        zone_i = (9, 13)
        brk_i, ret_i = 27, 33
        entry, sl = 47130, 47050
        tps = [(H4M, "TP1  4H 50%"), (H4H, "TP2  4H high")]
    else:
        wp = {0: 47150, 6: 47200, 10: 47320, 13: 47290, 18: 47380, 22: 47465, 24: 47400, 27: 47285, 30: 47265,
              33: 47308, 35: 47270, 40: 47210, 48: 47120, 56: 47020, 60: 47000}
        sweep_i, sweep_v = 22, 47475
        zone = (47300, 47340)          # 15m demand that pushed price up into the sweep
        zone_i = (9, 13)
        brk_i, ret_i = 27, 33
        entry, sl = 47280, 47360
        tps = [(H4M, "TP1  4H 50%"), (H4L, "TP2  4H low")]
    o, h, l, c = path(wp, 61, 7 if bull else 8, vol=7)
    if bull:
        l[sweep_i] = sweep_v; h[ret_i] = max(h[ret_i], c[ret_i]); l[ret_i] = zone[1] - 15
        for i in range(brk_i + 1, ret_i): l[i] = max(l[i], zone[1] + 5)
        for i in range(ret_i + 1, 61): l[i] = max(l[i], zone[1] + 3)
        for i in range(0, sweep_i): l[i] = max(l[i], H4L + 8)
        h[:] = np.maximum(h, np.maximum(o, c)); l[:] = np.minimum(l, np.minimum(o, c))
        h[ret_i + 1:] = np.minimum(h[ret_i + 1:], 47420)
    else:
        h[sweep_i] = sweep_v; l[ret_i] = min(l[ret_i], c[ret_i]); h[ret_i] = zone[0] + 15
        for i in range(brk_i + 1, ret_i): h[i] = min(h[i], zone[0] - 5)
        for i in range(ret_i + 1, 61): h[i] = min(h[i], zone[0] - 3)
        for i in range(0, sweep_i): h[i] = min(h[i], H4H - 8)
        h[:] = np.maximum(h, np.maximum(o, c)); l[:] = np.minimum(l, np.minimum(o, c))
        l[ret_i + 1:] = np.maximum(l[ret_i + 1:], 46995)
    risk = abs(entry - sl)
    fig = plt.figure(figsize=(19, 10.5), facecolor=BG)
    ax = fig.add_axes([0.03, 0.07, 0.6, 0.84]); style(ax)
    ax.set_xlim(-1, 82); ax.set_ylim(46880, 47640)
    levels(ax, -1, 82, 66)
    # retest zone
    zc = SUP if bull else DEM
    ax.add_patch(Rectangle((zone_i[0] - 0.5, zone[0]), 64 - zone_i[0], zone[1] - zone[0], fc=GOLD, alpha=0.22, ec=GOLD, lw=1.5, ls="--", zorder=2))
    tag(ax, zone_i[0] - 0.5, zone[1] + 22 if bull else zone[0] - 22,
        ("15m SUPPLY that pushed price DOWN" if bull else "15m DEMAND that pushed price UP") + "  = RETEST ZONE", GOLD, tc="black", size=8)
    candles(ax, o, h, l, c)
    # trade box
    fin = tps[-1][0]
    ax.add_patch(Rectangle((ret_i + 0.5, min(entry, sl)), 64 - ret_i - 0.5, risk, fc=DN, alpha=0.2, zorder=1))
    ax.add_patch(Rectangle((ret_i + 0.5, min(entry, fin)), 64 - ret_i - 0.5, abs(fin - entry), fc=UP, alpha=0.1, zorder=1))
    ax.plot([ret_i + 0.5, 64], [entry, entry], color="white", lw=1.3, zorder=5)
    ax.plot([ret_i + 0.5, 64], [sl, sl], color=DN, lw=1.3, zorder=5)
    tag(ax, 64.3, entry, f"ENTRY {entry:,}", "#434651", size=8)
    tag(ax, 64.3, sl, f"STOP {sl:,}", DN, size=8)
    for y, t in tps:
        ax.text(62, y + (12 if bull else -12), f"{t.split()[0]} ✓ {abs(y - entry) / risk:.1f}R", color=UP, fontsize=8.5, fontweight="bold", ha="right", va="bottom" if bull else "top", zorder=10)

    def step(n, x, y, text, xt, yt, col):
        ax.annotate("", xy=(x, y), xytext=(xt, yt), arrowprops=dict(arrowstyle="->", color=col, lw=1.4), zorder=12)
        ax.text(xt, yt, f" {n} ", color="black", fontsize=11, fontweight="bold", ha="center", va="center", zorder=13,
                bbox=dict(boxstyle="circle,pad=0.25", fc=col, ec="none"))
        ax.text(xt + 1.3, yt, text, color=TXT, fontsize=9, va="center", zorder=13,
                bbox=dict(boxstyle="round,pad=0.3", fc=PANEL, ec=col, lw=1))

    if bull:
        step(1, sweep_i, sweep_v, "SWEEP: wick below 4H low\n(stop hunt). Setup starts.", 6, 46915, GOLD)
        step(2, brk_i, c[brk_i], "BREAK: 5m candle closes\nABOVE the retest zone", 17, 47330, "white")
        step(3, ret_i, l[ret_i], "RETEST: price dips back\ninto the zone", 40, 46950, "white")
        step(4, ret_i + 0.2, entry, "HOLD: closes back above\n→ BUY here", 40, 47045, UP)
    else:
        step(1, sweep_i, sweep_v, "SWEEP: wick above 4H high\ninto 15m supply. Setup starts.", 1, 47600, GOLD)
        step(2, brk_i, c[brk_i], "BREAK: 5m candle closes\nBELOW the retest zone", 34, 47560, "white")
        step(3, ret_i, h[ret_i], "RETEST: price pops back\ninto the zone", 40, 47470, "white")
        step(4, ret_i + 0.2, entry, "HOLD: closes back below\n→ SELL here", 40, 47395, DN)
    ax.set_xticks([])
    if bull:
        side_box(fig, [0.66, 0.07, 0.32, 0.84], "Path B: BUY setup, step by step", [
            (GOLD, "1. Sweep", f"A 5m candle wicks below the 4H low ({H4L:,}). That's the stop hunt. Now the script starts looking."),
            (GOLD, "2. Find the retest zone", "The 15m SUPPLY zone that pushed price down into the sweep (yellow dashed box). This is where your entry will be."),
            (TXT, "3. Break → retest → hold", "A 5m close above the zone, a dip back into it, then a close back above it. Only then does ▲ BUY print."),
            (UP, "4. Trade", f"Entry on that close. Stop just under the zone. TP1 = 4H 50% ({H4M:,}), TP2 = 4H high ({H4H:,})."),
            (DN, "Cancelled if", "a 5m candle closes back below the zone, the 4H candle closes below the 4H low, or 30 bars pass with no entry."),
            (MUTED, "Score here", "Benner 2026 = sell year → this buy scores lower (no Benner point)."),
        ])
    else:
        side_box(fig, [0.66, 0.07, 0.32, 0.84], "Path A: SELL setup, step by step", [
            (GOLD, "1. Sweep", f"A 5m candle wicks above the 4H high ({H4H:,}) into the 15m supply ({SZ[0]:,}–{SZ[1]:,}). Stop hunt + supply = strong."),
            (GOLD, "2. Find the retest zone", "The 15m DEMAND zone that pushed price up into the sweep (yellow dashed box). This is where your entry will be."),
            (TXT, "3. Break → retest → hold", "A 5m close below the zone, a pop back into it, then a close back below it. Only then does ▼ SELL print."),
            (DN, "4. Trade", f"Entry on that close. Stop just above the zone. TP1 = 4H 50% ({H4M:,}), TP2 = 4H low ({H4L:,})."),
            (DN, "Cancelled if", "a 5m candle closes back above the zone, the 4H candle closes above the 4H high, or 30 bars pass with no entry."),
            (GOLD, "Score here", "CRT ✓  sweep in supply ✓  Benner sell year ✓  → 3/3 A+"),
        ])
    title = ("Path B · BUY:" if bull else "Path A · SELL:") + "  where the entry comes"
    fig.text(0.03, 0.95, "BTCUSD · 5m   " + title, fontsize=15, fontweight="bold")
    fig.text(0.98, 0.955, "example only · levels from your chart", fontsize=9, color=MUTED, ha="right")
    fig.savefig(OUT + fname, dpi=140, facecolor=BG); plt.close(fig)


scenario("2_path_A_sell.png", bull=False)
scenario("3_path_B_buy.png", bull=True)
print("ok")
