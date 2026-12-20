# Rebuilds the lesson pictures as SVG (with real text, so the app can translate it) and bundles them into app/pictures.js.
# Run from this folder:  python3 make.py   (needs matplotlib and numpy, and node for the bundling step)
import matplotlib, os, subprocess
matplotlib.use("Agg")
from matplotlib.figure import Figure
matplotlib.rcParams["svg.fonttype"] = "none"
matplotlib.rcParams["svg.hashsalt"] = "crt"
os.makedirs("out", exist_ok=True); os.makedirs("svg", exist_ok=True)
RENAME = {"1_right_now": "13a_right_now", "3_path_B_buy": "13b_full_buy"}
_orig = Figure.savefig
def _save(self, path, *a, **k):
    name = os.path.basename(str(path)).rsplit(".", 1)[0]
    if name == "2_path_A_sell": return
    k.pop("dpi", None); k["format"] = "svg"
    _orig(self, "svg/" + RENAME.get(name, name) + ".svg", *a, **k)
Figure.savefig = _save
for f in ["course_imgs.py", "course_imgs2.py", "course_imgs3.py", "course_imgs4.py", "course_imgs5.py", "course_imgs6.py", "explain.py"]:
    exec(open(f).read(), {"__name__": "__main__", "__file__": os.path.abspath(f)})
subprocess.run(["node", "build_pics.cjs", "svg", "../../app/pictures.js"], check=True)
