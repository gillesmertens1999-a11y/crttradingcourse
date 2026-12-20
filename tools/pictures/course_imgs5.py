import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', 'course_imgs.py')).read()
exec(src[:src.index("# 1. what trading is")])  # helpers + style only
OUT = "out/"
os.makedirs(OUT, exist_ok=True)

# pf1: a prop firm challenge, the two lines you must never touch
fig, ax = fig_ax((0, 30), (88, 112))
eq = np.array([100, 100.6, 100.2, 101.1, 101.4, 100.9, 102.0, 102.5, 102.2, 103.0, 99.6, 100.4, 101.3, 101.0, 102.1, 102.8, 103.6, 103.1, 104.4, 105.2, 104.8, 106.0, 106.9, 107.4, 108.2])
x = np.arange(len(eq)) + 2
ax.plot(x, eq, color=UP, lw=3.5, zorder=5)
ax.axhline(108, color=GOLD, lw=2, ls="--"); tag(ax, 2, 109.0, "PROFIT TARGET  +8%  → you pass", GOLD, "#131722", 12)
ax.axhline(100, color=MUTED, lw=1.2, ls=":"); note(ax, 22.6, 99.2, "start  $100,000", MUTED, 11)
ax.axhline(90, color=DN, lw=2.4); tag(ax, 2, 91.0, "MAX DRAWDOWN  −10%  ($90,000)  → account gone", DN, size=12)
ax.plot([x[9], x[10]], [eq[9], eq[10]], color=DN, lw=4, zorder=6)
arrow(ax, 15.5, 95.4, x[10] - 0.2, 99.4, DN, 2); tag(ax, 13.0, 94.6, "one bad day  (−3.4%)  · the DAILY LOSS LIMIT is −5%", DN, size=12)
note(ax, 1, 111.0, "A prop firm challenge: 1 target, 2 lines you must never touch", TXT, 15)
save(fig, "pf1_challenge.png")

# pf2: your own daily stop sits far before the firm's limit
fig, ax = fig_ax((0, 12), (0, 10))
for y, col, lab, sub in [(8.2, UP, "Start of the day", "$100,000"), (6.2, GOLD, "YOUR daily stop  (−2%)", "$98,000: you stop trading, calm"), (2.2, DN, "Firm's daily limit  (−5%)", "$95,000: the account is gone")]:
    ax.plot([1, 7.2], [y, y], color=col, lw=3 if col != UP else 2, ls="-" if col != GOLD else "--")
    tag(ax, 7.5, y + 0.25, lab, col, "#131722" if col == GOLD else "white", 12); note(ax, 7.6, y - 0.45, sub, MUTED, 11)
ax.add_patch(Rectangle((1, 2.2), 6.2, 4.0, fc=DN, alpha=0.10, ec="none"))
note(ax, 4.1, 4.2, "safety gap", DN, 14, ha="center")
note(ax, 0.6, 9.5, "Stop yourself long before the firm stops you", TXT, 15)
note(ax, 0.6, 0.7, "Open trades count too: a big floating loss can break the limit before you close it.", MUTED, 12)
save(fig, "pf2_daily_stop.png")

# pf3: trailing drawdown follows your best balance up, never down
fig, ax = fig_ax((0, 30), (95, 106))
eq = np.r_[100, 100.8, 101.5, 101.1, 102.3, 102.9, 102.4, 103.2, 102.6, 101.9, 101.2, 100.9, 101.6, 102.0, 101.4]
x = np.arange(len(eq)) * 1.6 + 2
peak = np.maximum.accumulate(eq); floor = np.minimum(peak - 3, 100)
ax.plot(x, eq, color=UP, lw=3.5, zorder=5); ax.step(x, peak - 3, where="post", color=DN, lw=2.4, zorder=4)
tag(ax, 2, 104.9, "BALANCE", UP, size=12); tag(ax, 2, 96.4, "TRAILING DRAWDOWN  ($3,000 under your best balance)", DN, size=12)
i = int(np.argmax(eq)); note(ax, x[i] + 0.3, eq[i] + 0.5, "new best: $103,200", TXT, 11); note(ax, x[i] + 0.3, peak[i] - 3.55, "floor moves up to $100,200", DN, 11)
note(ax, 1, 105.6, "Trailing drawdown: the floor follows your best balance UP, never down", TXT, 15)
save(fig, "pf3_trailing.png")
