import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', 'course_imgs.py')).read()
exec(src[:src.index("# 1. what trading is")])  # helpers + style only
OUT = "out/"
os.makedirs(OUT, exist_ok=True)
GREY = "#434651"

# o1: where each order type sits compared to the price now
fig, ax = fig_ax((0, 14), (0, 10))
xs = np.linspace(0.5, 6.5, 60); ax.plot(xs, 5 + 0.6 * np.sin(xs * 2.2) + (xs - 0.5) * 0.05, color=TXT, lw=3)
ax.plot([6.5, 9.0], [5.3, 5.3], color=TXT, lw=1.5, ls=":"); tag(ax, 7.0, 5.3, "PRICE NOW", GREY, size=12)
rows = [(8.6, "SELL LIMIT", "sell HIGHER than now (at a supply zone)", DN), (7.2, "BUY STOP", "buy when price breaks UP through a level", UP),
        (3.4, "SELL STOP", "sell when price breaks DOWN  ·  also how a BUY's stop loss works", DN), (2.0, "BUY LIMIT", "buy LOWER than now (at a demand zone)", UP)]
for y, name, what, col in rows:
    ax.plot([6.5, 9.0], [y, y], color=col, lw=2.5, ls="--"); tag(ax, 7.0, y, name, col, size=12); note(ax, 9.3, y, what, MUTED, 11)
note(ax, 0.5, 9.6, "MARKET order = in right now, at the price you can get (can slip a little)", TXT, 14)
note(ax, 0.5, 0.6, "Limit = a better price than now.   Stop = a worse price than now, when price moves.", GOLD, 13)
save(fig, "o1_orders.png")

# l1: the CRT levels, from strongest to weakest
fig, ax = fig_ax((0, 14), (0, 10))
for y0, y1, x0, x1, col, lab, lw in [(1.2, 8.6, 0.6, 9.0, GOLD, "1D range", 3), (3.0, 7.0, 2.0, 8.4, CRT, "4H range", 2.5), (4.2, 6.0, 3.4, 7.8, MUTED, "1H / 30m", 1.6)]:
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc="none", ec=col, lw=lw))
    tag(ax, x0 + 0.1, y1 + 0.32, lab, col, "#131722" if col == GOLD else "white", 11)
for y, t, col in [(8.2, "1D sweep: strongest, most stops", GOLD), (6.6, "4H sweep: our main signal", CRT), (5.0, "1H / 30m sweep: only WITH the 4H/1D bias", MUTED)]:
    note(ax, 9.5, y, t, col, 12)
note(ax, 9.5, 3.2, "A 1D high or low in the way", TXT, 12); note(ax, 9.5, 2.6, "= take profit BEFORE it", TXT, 12)
note(ax, 0.6, 9.6, "Bigger candle = more stops behind its high and low = a bigger level", TXT, 15)
save(fig, "l1_crt_levels.png")

# x1: gold and the dollar move like a seesaw
fig = plt.figure(figsize=(W, H), facecolor=BG)
ax = fig.add_axes([0.06, 0.12, 0.88, 0.72]); ax.set_facecolor(BG); ax.axis("off")
t = np.linspace(0, 10, 200); rng = np.random.default_rng(3)
dxy = 104 + 1.8 * np.sin(t * 0.9) + np.cumsum(rng.normal(0, 0.05, 200))
gold = 2400 - 55 * (dxy - 104) + np.cumsum(rng.normal(0, 1.5, 200))
ax.plot(t, (dxy - dxy.mean()) / dxy.std(), color=CRT, lw=3); ax.plot(t, (gold - gold.mean()) / gold.std(), color=GOLD, lw=3)
fig.text(0.07, 0.92, "Gold and the dollar (DXY) often move like a seesaw", color=TXT, fontsize=15, fontweight="bold")
fig.text(0.07, 0.86, "DXY", color=CRT, fontsize=13, fontweight="bold"); fig.text(0.13, 0.86, "GOLD", color=GOLD, fontsize=13, fontweight="bold")
fig.text(0.07, 0.05, "Dollar UP → gold and EUR/USD usually DOWN.   Dollar DOWN → gold and EUR/USD usually UP.", color=TXT, fontsize=13)
save(fig, "x1_dxy.png")

# f1: contracts and what one tick is worth
fig, ax = fig_ax((0, 14), (0, 10))
note(ax, 0.5, 9.4, "What one small price step (a tick) is worth", TXT, 15)
hdr = ["Market", "Symbol", "1 tick", "= per contract"]
xs = [0.6, 4.6, 7.4, 10.2]
for x, h in zip(xs, hdr): note(ax, x, 8.2, h, MUTED, 12)
rows = [("Gold futures", "GC", "0.10", "$10", GOLD), ("Micro gold", "MGC", "0.10", "$1", GOLD), ("Nasdaq futures", "NQ", "0.25", "$5", CRT),
        ("Micro Nasdaq", "MNQ", "0.25", "$0.50", CRT), ("EUR/USD, 1 lot", "6E / forex", "0.0001 (1 pip)", "$10", UP), ("EUR/USD, 0.01 lot", "forex", "0.0001 (1 pip)", "$0.10", UP)]
for k, (a, b, c, d, col) in enumerate(rows):
    y = 7.1 - k * 1.05
    ax.add_patch(Rectangle((0.4, y - 0.42), 13.2, 0.84, fc="#1e222d", ec="none"))
    note(ax, xs[0], y, a, col, 12); note(ax, xs[1], y, b, TXT, 12); note(ax, xs[2], y, c, TXT, 12); note(ax, xs[3], y, d, TXT, 12)
note(ax, 0.5, 0.45, "Start with MICRO contracts: the same chart, 10× smaller money.", GOLD, 13)
save(fig, "f1_contracts.png")

# f2: position size, step by step
fig, ax = fig_ax((0, 14), (0, 10))
note(ax, 0.5, 9.4, "How many contracts?  Risk ÷ (stop in ticks × tick value)", TXT, 15)
steps = [("1", "My risk: 1% of $20,000", "= $200"), ("2", "Stop distance on gold: 5.0 points", "= 50 ticks"),
         ("3", "One MGC contract: 50 ticks × $1", "= $50 risk"), ("4", r"\$200 ÷ \$50", "= 4 MGC contracts")]
for k, (n, a, b) in enumerate(steps):
    y = 7.8 - k * 1.7
    ax.add_patch(Rectangle((0.4, y - 0.6), 13.2, 1.2, fc="#1e222d", ec="none"))
    tag(ax, 0.8, y, n, GOLD, "#131722", 13); note(ax, 1.7, y, a, TXT, 13); note(ax, 10.2, y, b, GOLD if k == 3 else UP, 14)
note(ax, 0.5, 0.6, "One GC contract would risk $500 here: too big. Round DOWN, never up.", DN, 13)
save(fig, "f2_size.png")

# m1: managing a trade: TP1 half off, stop to breakeven, TP2
fig, ax = fig_ax((0, 30), (95, 107))
path = [100, 99.4, 100.3, 101.2, 100.8, 102.0, 103.1, 102.4, 101.6, 102.5, 103.8, 104.4, 103.9, 105.2, 105.9, 106.0]
x = np.arange(len(path)) * 1.6 + 2
ax.plot(x, path, color=UP, lw=3.5, zorder=5)
for y, col, lab, ls in [(106.0, UP, "TP2  (other side of the range)  → close the rest", "-"), (103.0, UP, "TP1  (50%)  → close HALF", "--"),
                        (100.0, TXT, "ENTRY", ":"), (98.0, DN, "STOP", "-")]:
    ax.plot([1, 28], [y, y], color=col, lw=2, ls=ls); tag(ax, 28.3, y, lab, GREY if col == TXT else col, size=11, ha="right")
ax.plot([x[6], 28], [100.0, 100.0], color=GOLD, lw=3); tag(ax, x[6] + 0.3, 99.2, "after TP1: stop moves to ENTRY (breakeven)", GOLD, "#131722", 11)
ax.scatter([x[6]], [103.1], s=120, color=GOLD, zorder=6)
note(ax, 1, 106.9, "One plan for every trade, decided BEFORE you enter", TXT, 15)
note(ax, 1, 95.6, "Worst case after TP1: half the trade won, the rest closes at 0. No more losing trade.", MUTED, 12)
save(fig, "m1_manage.png")

# d1: losses need bigger gains to get back
fig = plt.figure(figsize=(W, H), facecolor=BG)
ax = fig.add_axes([0.07, 0.16, 0.88, 0.64]); ax.set_facecolor(BG)
loss = [10, 20, 30, 50, 75]; need = [round(100 * l / (100 - l)) for l in loss]
xx = np.arange(len(loss))
ax.bar(xx - 0.2, loss, 0.36, color=DN); ax.bar(xx + 0.2, need, 0.36, color=UP)
for i in xx:
    ax.text(i - 0.2, loss[i] + 4, f"−{loss[i]}%", ha="center", color=DN, fontsize=12, fontweight="bold")
    ax.text(i + 0.2, need[i] + 4, f"+{need[i]}%", ha="center", color=UP, fontsize=12, fontweight="bold")
ax.set_ylim(0, 330); ax.axis("off")
fig.text(0.07, 0.9, "Lose this…  and you need THIS to get back to the start", color=TXT, fontsize=15, fontweight="bold")
fig.text(0.07, 0.84, "LOSS", color=DN, fontsize=13, fontweight="bold"); fig.text(0.13, 0.84, "GAIN NEEDED", color=UP, fontsize=13, fontweight="bold")
fig.text(0.07, 0.06, "Small losses are easy to win back. Big losses almost never are.", color=GOLD, fontsize=13, fontweight="bold")
save(fig, "d1_drawdown.png")
