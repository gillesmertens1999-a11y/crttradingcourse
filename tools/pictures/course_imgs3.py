import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', 'course_imgs.py')).read()
exec(src[:src.index("# 1. what trading is")])  # helpers + style only
OUT = "out/"
import os; os.makedirs(OUT, exist_ok=True)


def save2(fig, name):
    fig.savefig(OUT + name, dpi=110, facecolor=BG); plt.close(fig)


def C(ax, x, o, h, l, c, w=0.8, lw=3):
    candle(ax, x, o, h, l, c, w=w, lw=lw)


# c1: strong vs undecided candles
fig, ax = fig_ax((0, 16), (0, 10))
C(ax, 2, 2, 8.2, 2, 8.2, w=1.3); C(ax, 4.5, 8.2, 8.2, 2, 2, w=1.3)
note(ax, 3.25, 9.4, "MARUBOZU: big body, no wicks", TXT, 14, ha="center")
note(ax, 3.25, 0.8, "one side was in full control", GOLD, 12, ha="center")
C(ax, 10, 5, 8, 2, 5.05, w=1.3); C(ax, 12.5, 4.8, 6.6, 3.4, 5.3, w=1.3)
note(ax, 11.25, 9.4, "DOJI / small body: open ≈ close", TXT, 14, ha="center")
note(ax, 11.25, 0.8, "buyers and sellers are equal: undecided", GOLD, 12, ha="center")
save2(fig, "c1_strong_undecided.png")

# c2: hammer & shooting star in context
fig, ax = fig_ax((-1, 25), (0, 10))
pts = [(7.5, 7.8, 6.6, 6.8), (6.8, 7.0, 5.6, 5.8), (5.8, 6.0, 4.6, 4.8), (4.8, 5.0, 3.8, 4.0), (4.0, 4.3, 1.4, 4.2), (4.2, 5.4, 4.1, 5.3), (5.3, 6.4, 5.2, 6.2)]
candles(ax, pts, x0=0, w=0.7, lw=2.5)
ax.add_patch(Rectangle((3.4, 1.2), 1.2, 3.3, fc="none", ec=GOLD, lw=2.5))
tag(ax, 0, 9.4, "HAMMER", UP, size=15); note(ax, 0, 8.6, "after a drop: long wick DOWN, small body on top", TXT, 11)
note(ax, 4, 0.6, "sellers pushed down, buyers pushed it all back up", GOLD, 11, ha="center")
pts2 = [(2.4, 3.6, 2.2, 3.4), (3.4, 4.6, 3.2, 4.4), (4.4, 5.6, 4.2, 5.4), (5.4, 6.4, 5.2, 6.2), (6.2, 8.8, 6.0, 6.0), (6.0, 6.1, 4.8, 5.0), (5.0, 5.1, 3.8, 4.0)]
candles(ax, pts2, x0=14, w=0.7, lw=2.5)
ax.add_patch(Rectangle((17.4, 5.8), 1.2, 3.2, fc="none", ec=GOLD, lw=2.5))
tag(ax, 14, 9.4, "SHOOTING STAR", DN, size=15); note(ax, 14, 8.6 - 7.6, "after a rise: long wick UP, small body at the bottom", TXT, 11)
save2(fig, "c2_hammer_star.png")

# c3: engulfing
fig, ax = fig_ax((-1, 21), (0, 10))
candles(ax, [(7, 7.2, 5.8, 6.0), (6.0, 6.2, 4.6, 4.8), (4.8, 5.0, 4.0, 4.2), (4.1, 6.4, 3.9, 6.2), (6.2, 7.4, 6.0, 7.2)], x0=0, w=0.7, lw=2.5)
ax.add_patch(Rectangle((1.5, 3.7), 2, 3), ) if False else None
ax.add_patch(Rectangle((1.55, 3.75), 1.9, 2.85, fc="none", ec=GOLD, lw=2.5))
tag(ax, 0, 9.4, "BULLISH ENGULFING", UP, size=14); note(ax, 0, 8.6, "green body covers the whole red body before it", TXT, 11)
candles(ax, [(3, 4.2, 2.8, 4.0), (4.0, 5.4, 3.8, 5.2), (5.2, 6.0, 5.0, 5.8), (5.9, 6.1, 3.6, 3.8), (3.8, 4.0, 2.6, 2.8)], x0=11, w=0.7, lw=2.5)
ax.add_patch(Rectangle((12.55, 3.5), 1.9, 2.75, fc="none", ec=GOLD, lw=2.5))
tag(ax, 11, 9.4, "BEARISH ENGULFING", DN, size=14); note(ax, 11, 8.6, "red body covers the whole green body before it", TXT, 11)
note(ax, 10, 0.6, "One candle 'eats' the one before it = the other side took over.", GOLD, 12, ha="center")
save2(fig, "c3_engulfing.png")

# c4: inside bar + morning/evening star
fig, ax = fig_ax((-1, 23), (0, 10))
C(ax, 1.5, 3, 8, 2, 7.4, w=1.1); C(ax, 3.2, 6.4, 7.0, 4.4, 5.2, w=0.9)
ax.plot([0.6, 4.2], [8, 8], color=MUTED, ls="--", lw=1.2); ax.plot([0.6, 4.2], [2, 2], color=MUTED, ls="--", lw=1.2)
tag(ax, 0, 9.4, "INSIDE BAR", GOLD, tc="black", size=14); note(ax, 0, 0.9, "2nd candle fits inside the 1st:\nprice is resting before the next move", TXT, 11)
candles(ax, [(7.6, 7.8, 4.4, 4.6), (4.4, 4.8, 3.6, 4.2), (4.3, 7.4, 4.1, 7.2)], x0=8, w=0.8, lw=2.5)
tag(ax, 7.4, 9.4, "MORNING STAR", UP, size=14); note(ax, 7.4, 0.9, "big red → small → big green:\nthe drop is turning UP", TXT, 11)
candles(ax, [(2.6, 5.8, 2.4, 5.6), (5.8, 6.4, 5.4, 6.0), (5.8, 6.0, 2.8, 3.0)], x0=16, w=0.8, lw=2.5)
tag(ax, 15.4, 9.4, "EVENING STAR", DN, size=14); note(ax, 15.4, 0.9, "big green → small → big red:\nthe rise is turning DOWN", TXT, 11)
save2(fig, "c4_inside_stars.png")

# s1: sessions timeline (your time = CET, UTC+1)
fig, ax = fig_ax((-0.5, 24.5), (0, 10))
for h in range(0, 25, 3):
    ax.plot([h, h], [2.2, 7.6], color=GRID, lw=1); note(ax, h, 1.6, f"{h:02d}:00", MUTED, 11, ha="center")
for y0, a, b, name, col in [(6.2, 0, 9, "ASIA  (Tokyo)", "#7e57c2"), (4.6, 9, 18, "LONDON", CRT), (3.0, 14, 23, "NEW YORK", GOLD)]:
    ax.add_patch(FancyBboxPatch((a, y0), b - a, 1.1, boxstyle="round,pad=0,rounding_size=0.25", fc=col, ec="none", alpha=0.85))
    note(ax, a + 0.3, y0 + 0.55, name, "white" if col != GOLD else "black", 13)
ax.add_patch(Rectangle((14, 2.4), 4, 5.2, fc=UP, alpha=0.13)); note(ax, 16, 8.1, "OVERLAP: busiest hours", UP, 12, ha="center")
note(ax, -0.3, 9.4, "The 3 sessions, in YOUR time (Belgium / Netherlands, CET)", TXT, 15)
note(ax, -0.3, 0.6, "Summer time: the same sessions, but shifted when the clocks change.", MUTED, 11)
save2(fig, "s1_sessions.png")

# s2: London sweeps the Asia low
fig, ax = fig_ax((-1, 40), (0, 10))
asia = walk({0: 5.2, 4: 5.8, 8: 4.9, 12: 5.7, 16: 5.0, 19: 5.4}, 20, 11, vol=0.12)
lon = walk({0: 5.3, 3: 4.3, 4: 4.1, 6: 5.0, 12: 6.8, 18: 7.8}, 19, 12, vol=0.12)
lon[4] = (4.4, 4.5, 3.9, 4.3)
candles(ax, asia + lon, w=0.6, lw=1.8)
lo = min(p[2] for p in asia); hi = max(p[1] for p in asia)
ax.add_patch(Rectangle((-0.5, lo), 20, hi - lo, fc="#7e57c2", alpha=0.18, ec="#7e57c2"))
note(ax, 0, hi + 0.5, "ASIA range (quiet, small)", "#b39ddb", 13)
ax.plot([-0.5, 39], [lo, lo], color="#b39ddb", ls="--", lw=1.5)
ax.axvline(19.5, color=MUTED, ls=":", lw=1.5); note(ax, 20, 9.4, "09:00 London opens", TXT, 12)
arrow(ax, 27, 2.4, 24.3, 3.8, GOLD); note(ax, 24.5, 1.9, "London sweeps the Asia low…", GOLD, 12)
note(ax, 26, 8.6, "…then the real move starts", UP, 12)
save2(fig, "s2_asia_sweep.png")

# s3: best hours
fig, ax = fig_ax((-0.5, 24.5), (0, 10))
for h in range(0, 25, 3):
    ax.plot([h, h], [1.8, 7.8], color=GRID, lw=1); note(ax, h, 1.2, f"{h:02d}:00", MUTED, 11, ha="center")
rows = [("Gold", [(9, 12), (14, 17)]), ("EUR/USD", [(9, 12), (14, 17)]), ("Nasdaq", [(15.5, 18)])]
for k, (name, spans) in enumerate(rows):
    y = 6.4 - k * 1.7
    note(ax, -0.4, y + 0.45, name, TXT, 12)
    for a, b in spans:
        ax.add_patch(FancyBboxPatch((a, y), b - a, 0.9, boxstyle="round,pad=0,rounding_size=0.2", fc=UP, ec="none", alpha=0.8))
note(ax, -0.3, 9.3, "Best hours to look for setups (your time, CET)", TXT, 15)
note(ax, -0.3, 0.4, "Green = most volume. Outside these hours: fewer, slower, fakier moves.", GOLD, 11)
save2(fig, "s3_best_hours.png")

# t1: top-down panels
fig = plt.figure(figsize=(W, H), facecolor=BG)
specs = [("1D", "the big map: trend?", 101, [(4, 5.2, 3.6, 5.0), (5.0, 6.4, 4.8, 6.2), (6.2, 6.6, 5.2, 5.6), (5.6, 7.4, 5.4, 7.2), (7.2, 7.6, 6.4, 6.8)]),
         ("4H", "the CRT range + sweep", 102, None), ("15m", "the zone", 103, None), ("5m", "the entry", 104, None)]
for k, (tf, role, sd, fixed) in enumerate(specs):
    a = fig.add_axes([0.02 + k * 0.245, 0.12, 0.225, 0.68]); a.set_facecolor("#171b24"); a.axis("off")
    data = fixed or walk({0: 5, 6: 6.5, 12: 4.2, 18: 5.8, 24: 7}, 25 if k else 5, sd, vol=0.18)
    a.set_xlim(-1, len(data)); a.set_ylim(min(p[2] for p in data) - 0.6, max(p[1] for p in data) + 0.6)
    candles(a, data, w=0.6, lw=1.5)
    fig.text(0.02 + k * 0.245 + 0.11, 0.86, tf, ha="center", fontsize=20, fontweight="bold", color=GOLD)
    fig.text(0.02 + k * 0.245 + 0.11, 0.05, role, ha="center", fontsize=12, color=TXT)
    if k < 3: fig.text(0.02 + k * 0.245 + 0.232, 0.46, "→", ha="center", fontsize=22, color=MUTED)
fig.text(0.02, 0.94, "Top-down: zoom in step by step", fontsize=15, color=TXT, fontweight="bold")
save2(fig, "t1_topdown.png")

# p1: the revenge loop
fig, ax = fig_ax((0, 16), (0, 10))
steps = [(8, 8.3, "A normal loss  (−1R)", MUTED), (13, 5, "Anger: “I want it back NOW”", DN), (8, 1.7, "Bigger trade, no setup", DN), (3, 5, "Bigger loss  (−3R, −5R…)", DN)]
for x, y, t, c in steps:
    ax.add_patch(FancyBboxPatch((x - 2.6, y - 0.6), 5.2, 1.2, boxstyle="round,pad=0,rounding_size=0.3", fc="#1b2030", ec=c, lw=2))
    note(ax, x, y, t, TXT, 12, ha="center")
for (x0, y0), (x1, y1) in [((10.3, 7.8), (12.4, 5.7)), ((12.4, 4.3), (10.3, 2.2)), ((5.7, 2.2), (3.6, 4.3)), ((3.6, 5.7), (5.7, 7.8))]:
    arrow(ax, x0, y0, x1, y1, GOLD, 2.5)
note(ax, 8, 5, "the REVENGE loop", GOLD, 15, ha="center")
note(ax, 8, 9.6, "How one small loss becomes a blown account", TXT, 14, ha="center")
save2(fig, "p1_revenge_loop.png")

# n1: news spike
fig, ax = fig_ax((-1, 30), (0, 10))
pre = walk({0: 5, 14: 5.2}, 15, 21, vol=0.08); post = walk({0: 6.4, 13: 6.0}, 14, 22, vol=0.12)
spike = [(5.2, 8.6, 2.2, 6.4)]
candles(ax, pre + spike + post, w=0.6, lw=1.8)
ax.add_patch(Rectangle((14.5, 1.8), 1, 7.2, fc="none", ec=GOLD, lw=2.5))
tag(ax, 15, 9.5, "14:30  CPI news", GOLD, tc="black", size=13, ha="center")
note(ax, 2, 8.4, "Before: calm, small candles", MUTED, 12)
arrow(ax, 20, 2.4, 15.6, 2.4, DN); note(ax, 20.2, 2.4, "wick both ways = stops hit on BOTH sides", DN, 12)
note(ax, 14.5, 0.5, "Spreads get wide and price jumps. Don't be in a new trade right then.", TXT, 12, ha="center")
save2(fig, "n1_news_spike.png")

# pl1: the plan card
fig, ax = fig_ax((0, 16), (0, 10))
ax.add_patch(FancyBboxPatch((2, 0.5), 12, 9, boxstyle="round,pad=0,rounding_size=0.3", fc="#1b2030", ec=GOLD, lw=2))
note(ax, 8, 8.8, "MY TRADING PLAN  (example)", GOLD, 15, ha="center")
lines = [("Markets", "Gold, EUR/USD"), ("Hours", "09:00–12:00 and 14:00–17:00"), ("Setup", "CRT sweep + close back inside + 15m zone"),
         ("Only grade", "B or A+, with the 4H structure"), ("Risk", "1% per trade"), ("Stop for the day", "after 3 losses or −3%"),
         ("No trading", "30 min before / after red news"), ("After each trade", "write it in the journal")]
for k, (a, b) in enumerate(lines):
    y = 7.8 - k * 0.9
    note(ax, 2.6, y, a, MUTED, 12); note(ax, 6.4, y, b, TXT, 12)
save2(fig, "pl1_plan.png")
print("ok")
