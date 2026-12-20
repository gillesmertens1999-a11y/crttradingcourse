import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', 'course_imgs.py')).read()
exec(src[:src.index("# 1. what trading is")])
OUT = "out/"
fig, ax = fig_ax((0, 20), (0, 10))
note(ax, 0.3, 9.4, "A trading journal: one line per trade", TXT, 15)
cols = ["Date", "Market", "Side", "Grade", "Result", "Feeling", "Why / lesson"]
xs = [0.3, 2.4, 4.6, 6.0, 7.5, 9.2, 11.4]
for x, c in zip(xs, cols): note(ax, x, 8.2, c, GOLD, 12)
ax.plot([0.2, 19.8], [7.7, 7.7], color=GRID, lw=2)
rows = [("Mon", "Gold", "BUY", "A+", "+2.8R", "calm", "Sweep of 4H low + demand bounce"),
        ("Tue", "EUR/USD", "SELL", "B", "−1R", "rushed", "Entered before the close. Wait!"),
        ("Wed", "Gold", "SELL", "B", "+2.1R", "calm", "Breakdown + retest, followed plan"),
        ("Thu", "Gold", "BUY", "C", "−1R", "angry", "Revenge trade: grade C. Don't."),
        ("Fri", "EUR/USD", "BUY", "A+", "+1.9R", "calm", "London swept Asia low")]
for k, r in enumerate(rows):
    y = 7.0 - k * 1.15
    for j, (x, v) in enumerate(zip(xs, r)):
        col = UP if (j == 4 and v.startswith("+")) else DN if (j == 4) else (DN if v in ("angry", "rushed") else TXT)
        note(ax, x, y, v, col, 11)
note(ax, 0.3, 0.8, "Read it every week. The red feelings usually sit next to the losses.", GOLD, 12)
fig.savefig(OUT + "p2_journal.png", dpi=110, facecolor=BG)
print("ok")
