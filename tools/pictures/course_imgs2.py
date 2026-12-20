import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', 'course_imgs.py')).read()
exec(src[:src.index("# 1. what trading is")])  # helpers + style only


def zig(ax, pts, col, lw=3.5):
    xs, ys = zip(*pts)
    ax.plot(xs, ys, color=col, lw=lw, zorder=3, solid_joinstyle="round")


def lab(ax, x, y, t, above, col):
    tag(ax, x, y + (0.55 if above else -0.55), t, col, size=11, ha="center")


# A. structure: up, down, sideways
fig, ax = fig_ax((0, 30), (0, 10))
up = [(0.5, 2), (2.5, 4.5), (4, 3.3), (6, 6.2), (7.5, 5), (9.5, 8)]
zig(ax, up, UP)
for (x, y), t, a in zip(up[1:], ["HH", "HL", "HH", "HL", "HH"], [1, 0, 1, 0, 1]):
    lab(ax, x, y, t, a, UP)
note(ax, 0.5, 9.5, "UP trend", UP, 16); note(ax, 0.5, 0.7, "higher highs + higher lows", TXT, 12)
dn = [(10.5, 8), (12.5, 5.5), (14, 6.7), (16, 3.8), (17.5, 5), (19.5, 2)]
zig(ax, dn, DN)
for (x, y), t, a in zip(dn[1:], ["LL", "LH", "LL", "LH", "LL"], [0, 1, 0, 1, 0]):
    lab(ax, x, y, t, a, DN)
note(ax, 10.5, 9.5, "DOWN trend", DN, 16); note(ax, 10.5, 0.7, "lower highs + lower lows", TXT, 12)
sw = [(20.5, 3.5), (22, 6.5), (23.5, 3.4), (25, 6.6), (26.5, 3.5), (28, 6.4), (29.5, 4.5)]
zig(ax, sw, GOLD)
ax.plot([20.5, 29.8], [6.6, 6.6], color=MUTED, ls="--", lw=1.5); ax.plot([20.5, 29.8], [3.35, 3.35], color=MUTED, ls="--", lw=1.5)
note(ax, 20.5, 9.5, "SIDEWAYS", GOLD, 16); note(ax, 20.5, 0.7, "same highs, same lows", TXT, 12)
save(fig, "03b_structure.png")

# B. structure break
fig, ax = fig_ax((0, 20), (0, 10))
pts = [(0.5, 2), (2.5, 4.8), (4, 3.6), (6.5, 7), (8.5, 5.4), (11, 8.2), (14, 4.3), (16, 5.6), (19, 2.6)]
zig(ax, pts[:6], UP); zig(ax, pts[5:], DN)
for (x, y), t, a, c in [((2.5, 4.8), "HH", 1, UP), ((4, 3.6), "HL", 0, UP), ((6.5, 7), "HH", 1, UP), ((8.5, 5.4), "last HL", 0, UP), ((11, 8.2), "HH", 1, UP), ((16, 5.6), "LH", 1, DN)]:
    lab(ax, x, y, t, a, c)
ax.plot([8.5, 19.5], [5.4, 5.4], color=GOLD, lw=2.5, ls="--")
ax.scatter([13.2], [5.4], s=260, facecolor="none", edgecolor=GOLD, lw=3, zorder=6)
tag(ax, 12.6, 6.6, "BREAK: closes under the last higher low", GOLD, tc="black", size=12, ha="center")
note(ax, 0.5, 9.5, "The up trend is over when price closes under its last higher low", TXT, 15)
note(ax, 10, 0.8, "Up trend → broken → now look for lower highs (down trend)", DN, 13, ha="center")
save(fig, "03c_structure_break.png")

# C. premium / discount
fig, ax = fig_ax((0, 20), (0, 10))
ax.add_patch(Rectangle((2, 5), 16, 3.5, fc=DN, alpha=0.18)); ax.add_patch(Rectangle((2, 1.5), 16, 3.5, fc=UP, alpha=0.18))
for y, t, ls in [(8.5, "4H HIGH", "-"), (5, "50%", "--"), (1.5, "4H LOW", "-")]:
    ax.plot([2, 18], [y, y], color=CRT, lw=2.5, ls=ls); tag(ax, 18.2, y, t, CRT, size=12)
note(ax, 10, 6.8, "EXPENSIVE half  (premium)  →  good place to SELL", DN, 15, ha="center")
note(ax, 10, 3.2, "CHEAP half  (discount)  →  good place to BUY", UP, 15, ha="center")
note(ax, 0.3, 9.5, "Where is price inside the range?", TXT, 16)
note(ax, 0.3, 0.6, "Buy low, sell high: buys are better under the 50%, sells are better above it.", GOLD, 13)
save(fig, "06b_premium_discount.png")

# D. bias checklist card
fig, ax = fig_ax((0, 20), (0, 10))
note(ax, 0.3, 9.4, "How to read the bias: 4 checks", TXT, 17)
rows = [("1", "Structure on 4H / 1D", "higher highs + higher lows?", "lower highs + lower lows?"),
        ("2", "Sweep + close  (main signal)", "LOW swept, candle closed back inside", "HIGH swept, candle closed back inside"),
        ("3", "Where in the range?", "price under the 50% (cheap)", "price above the 50% (expensive)"),
        ("4", "Benner year (extra)", "C year → buy years", "B year → sell years  (2026)")]
tag(ax, 9.6, 8.3, "BUY bias", UP, size=14, ha="center"); tag(ax, 15.6, 8.3, "SELL bias", DN, size=14, ha="center")
for i, (n, name, b, s) in enumerate(rows):
    y = 6.9 - i * 1.65
    ax.add_patch(FancyBboxPatch((0.3, y - 0.6), 19.4, 1.2, boxstyle="round,pad=0,rounding_size=0.2", fc="#1b2030", ec="#2a3142"))
    tag(ax, 0.9, y, n, GOLD, tc="black", size=13, ha="center")
    note(ax, 1.6, y, name, TXT, 12)
    note(ax, 9.6, y, b, UP, 10.5, ha="center"); note(ax, 15.6, y, s, DN, 10.5, ha="center")
note(ax, 10, 0.35, "Check 2 decides. Checks 1, 3 and 4 make it stronger (or weaker).", GOLD, 13, ha="center")
save(fig, "06c_bias_checklist.png")
print("ok")
