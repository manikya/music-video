"""Character sheets. Two sub-commands (used by character_sheets.sh):
  python3 character_sheets.py plan [ID...]     -> prints 'GLB:MODE' render jobs
  python3 character_sheets.py compose [ID...]  -> composes project/character_sheets/<ID>_<name>.png + index.png from _cache/sheets
"""
import os, sys, json, textwrap
import yaml
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
CACHE = os.path.join(HERE, "_cache", "sheets")
OUT = os.path.join(ROOT, "project", "character_sheets")
GLBS = os.path.join(ROOT, "02_previz_threejs", "public", "characters")
ORDER = ["M", "F", "W", "P", "D", "S"]
META = {  # title, role, age, file name
    "M": ("M", "Him", "about 30", "M_Him"), "F": ("F", "Her", "22", "F_Her"), "W": ("W", "His wife", "early 30s", "W_HisWife"),
    "P": ("P", "Her mother (faceless)", "about 50", "P_HerMother"), "D": ("D", "His daughter", "6", "D_HisDaughter"), "S": ("S", "His son", "about 3", "S_HisSon")}
FALLBACK_S = {"default": "home", "looks": [{"name": "home", "glb": "S", "text": "", "shots": ["11A", "11B"]}]}
style = yaml.safe_load(open(os.path.join(ROOT, "project", "style.yaml")))["characters"]

def ids(args):
    sel = [a for a in args if a in META] or ORDER
    return [i for i in sel if os.path.exists(os.path.join(GLBS, (style.get(i) or FALLBACK_S if i == "S" else style[i])["looks"][0]["glb"] + ".glb"))]
def char(i): return style.get(i) or FALLBACK_S
def main_look(i):
    c = char(i)
    return next(l for l in c["looks"] if l["name"] == c["default"])

if sys.argv[1] == "plan":
    for i in ids(sys.argv[2:]):
        m = main_look(i)["glb"]
        print(m + (":back" if i == "P" else ":main"))
        for l in char(i)["looks"]:
            if l["glb"] != m: print(l["glb"] + (":back" if i == "P" else ":full"))
    sys.exit()

F = "/System/Library/Fonts/Helvetica.ttc"
def font(sz, bold=False): return ImageFont.truetype(F, sz, index=1 if bold else 0)
W, H = 3800, 2560
BG = (226, 220, 212); PANEL = (150, 144, 138); INK = (40, 34, 30); SUB = (104, 96, 88)

def panel_img(w, h):
    im = Image.new("RGB", (w, h), PANEL); px = ImageDraw.Draw(im)
    for y in range(h):   # soft vertical gradient
        t = y / h; c = tuple(int(PANEL[k] + (14 - 30 * t)) for k in range(3)); px.line([(0, y), (w, y)], fill=c)
    return im
def paste(canvas, name, xy, scale=1.0, crop=None):
    p = os.path.join(CACHE, name + ".png")
    if not os.path.exists(p): print("MISSING", name); return
    im = Image.open(p).convert("RGBA")
    if crop: im = im.crop(crop)
    if scale != 1: im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    canvas.paste(im, xy, im)

def compose(i):
    c = char(i); T, role, age, fname = META[i]
    ml = main_look(i); g = ml["glb"]
    info = json.load(open(os.path.join(CACHE, g + ".json")))
    height = info["zmax"] - info["zmin"]
    cv = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(cv)
    # title block
    d.rectangle([0, 0, W, 300], fill=(48, 42, 38))
    d.text((90, 40), T, font=font(210, True), fill=(240, 200, 120))
    d.text((330, 60), role, font=font(120, True), fill=(250, 244, 236))
    d.text((335, 200), "Forbidden Love  |  character sheet", font=font(48), fill=(190, 182, 172))
    for k, (lab, val) in enumerate((("AGE", age), ("HEIGHT", "%.2f m (to top of hair)" % height))):
        x = 2450 ; y = 55 + k * 120
        d.text((x, y), lab, font=font(36, True), fill=(190, 182, 172)); d.text((x + 230, y - 14), val, font=font(76, True), fill=(250, 244, 236))
    d.text((300, 318), "TURNAROUND  " + ("(main look: %s; back and side views only, face never shown)" % ml["name"] if i == "P" else "(main look: %s; front, three-quarter, side, back)" % ml["name"]), font=font(44, True), fill=INK)
    # turnaround row (ortho, 600 px per metre, floor at row 1170 of 1200)
    X0, Y0, RW = 230, 380, 700
    views = ["back", "backtq", "backtq2", "side2"] if i == "P" else ["front", "tq", "side", "back"]
    vnames = {"front": "FRONT", "tq": "THREE-QUARTER", "side": "SIDE", "back": "BACK", "backtq": "BACK THREE-QUARTER", "backtq2": "BACK THREE-QUARTER (other side)", "side2": "SIDE FROM BEHIND (head turned away)"}
    cv.paste(panel_img(RW * 4 + 20, 1220), (X0 - 10, Y0 - 10)); d = ImageDraw.Draw(cv)
    floor = Y0 + 1170
    d.line([(X0 - 10, floor), (X0 + RW * 4 + 10, floor)], fill=(110, 104, 98), width=3)
    for k, v in enumerate(views):
        paste(cv, "%s_%s" % (g, v), (X0 + k * RW, Y0))
        d.text((X0 + k * RW + 30, Y0 + 20), vnames[v], font=font(30, True), fill=(250, 244, 236))
        if k:
            d.line([(X0 + k * RW, Y0), (X0 + k * RW, Y0 + 1200)], fill=(130, 124, 118), width=2)
    # height ruler (left) + dashed line at the character's height
    rx = X0 - 40
    for cm in range(0, 201, 10):
        y = floor - int(cm / 100 * 600); L = 36 if cm % 50 == 0 else 18
        d.line([(rx - L, y), (rx, y)], fill=INK, width=3)
        if cm % 50 == 0: d.text((rx - 150, y - 18), "%.1f m" % (cm / 100), font=font(32, True), fill=INK)
    d.line([(rx, floor), (rx, floor - 1200)], fill=INK, width=3)
    yh = floor - int(height * 600)
    for x in range(X0 - 10, X0 + RW * 4, 40): d.line([(x, yh), (x + 22, yh)], fill=(250, 244, 236), width=3)
    d.text((X0 + RW * 4 - 360, yh - 44), "%.2f m" % height, font=font(36, True), fill=(250, 244, 236))
    # right info panel
    px0 = X0 + RW * 4 + 70
    d.text((px0, 380), "LOOKS", font=font(46, True), fill=INK)
    y = 450
    for l in c["looks"]:
        d.text((px0, y), "%s%s" % (l["name"].upper(), "  (main)" if l is ml or l["name"] == ml["name"] else ""), font=font(40, True), fill=(120, 60, 30)); y += 54
        for ln in textwrap.wrap(l.get("text") or "", 40): d.text((px0, y), ln, font=font(30), fill=INK); y += 38
        shots = "Shots: " + ", ".join(l["shots"])
        for ln in textwrap.wrap(shots, 42): d.text((px0, y), ln, font=font(28), fill=SUB); y += 36
        y += 26
    if c.get("props"):
        d.text((px0, y), "PROPS", font=font(36, True), fill=INK); y += 46
        for ln in textwrap.wrap(str(c["props"]), 42): d.text((px0, y), ln, font=font(28), fill=SUB); y += 36
        y += 20
    ident = " ".join(str(c.get("identity", "")).split())
    if ident:
        d.text((px0, y), "IDENTITY", font=font(36, True), fill=INK); y += 46
        for ln in textwrap.wrap(ident, 42)[:9]: d.text((px0, y), ln, font=font(28), fill=SUB); y += 36
    # row 2: faces (not P) + looks
    R2 = 1660
    if i != "P": d.text((90, R2 - 60), "FACE CLOSE-UPS  (front / three-quarter; neutral, smile, sad)", font=font(44, True), fill=INK)
    fs = 420
    if i != "P":
        for r, v in enumerate(("front", "tq")):
            for k, e in enumerate(("neutral", "smile", "sad")):
                x = 90 + k * (fs + 8); yy = R2 + r * (fs + 8)
                cv.paste(panel_img(fs, fs), (x, yy)); p = os.path.join(CACHE, "%s_face_%s_%s.png" % (g, v, e))
                im = Image.open(p).convert("RGBA").resize((fs, fs), Image.LANCZOS); cv.paste(im, (x, yy), im)
                d = ImageDraw.Draw(cv); d.text((x + 14, yy + 10), e.upper() + (" 3/4" if v == "tq" else ""), font=font(28, True), fill=(250, 244, 236))
        LX = 90 + 3 * (fs + 8) + 60
    else:
        LX = 90
    d = ImageDraw.Draw(cv)
    d.text((LX, R2 - 60), "ALL LOOKS  (full body, to scale, side by side)" + ("  -  face never shown, no face close-ups" if i == "P" else ""), font=font(44, True), fill=INK)
    n = len(c["looks"]); lw = 420; lh = 720; gap = 20
    avail = W - 90 - LX
    lw_s = min(lw, (avail - gap * (n - 1)) // n); sc = lw_s / 700 * 1.0
    if sc * 1200 > 0.75 * 1200: sc = 0.6
    lw_s = int(700 * sc)
    for k, l in enumerate(c["looks"]):
        x = LX + k * (lw_s + gap)
        cv.paste(panel_img(lw_s, int(1200 * sc)), (x, R2))
        pv = "back" if i == "P" else "front"
        paste(cv, "%s_%s" % (l["glb"], pv), (x, R2), sc)
        d = ImageDraw.Draw(cv)
        d.line([(x, R2 + int(1170 * sc)), (x + lw_s, R2 + int(1170 * sc))], fill=(110, 104, 98), width=2)
        d.text((x + 14, R2 + 10), l["name"].upper() + (" (BACK)" if i == "P" else ""), font=font(30, True), fill=(250, 244, 236))
        sh = l["shots"]; cap = ("%d shot%s: " % (len(sh), "" if len(sh) == 1 else "s")) + ", ".join(sh)
        yy = R2 + int(1200 * sc) + 12
        for ln in textwrap.wrap(cap, max(14, lw_s // 15))[:4]: d.text((x, yy), ln, font=font(26), fill=SUB); yy += 32
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, META[i][3] + ".png"); cv.save(path); print("wrote", path)
    return path

if sys.argv[1] == "compose":
    paths = [compose(i) for i in ids(sys.argv[2:])]
    allp = [os.path.join(OUT, META[i][3] + ".png") for i in ORDER if os.path.exists(os.path.join(OUT, META[i][3] + ".png"))]
    tw = 1200; th = int(H * tw / W); cols = 2; rows = (len(allp) + 1) // 2
    idx = Image.new("RGB", (cols * tw + 30 * (cols + 1), rows * th + 30 * (rows + 1) + 120), (40, 36, 32)); d = ImageDraw.Draw(idx)
    d.text((30, 25), "Forbidden Love  |  character sheets", font=font(64, True), fill=(250, 244, 236))
    for k, p in enumerate(allp):
        im = Image.open(p).resize((tw, th), Image.LANCZOS); idx.paste(im, (30 + (k % cols) * (tw + 30), 120 + 30 + (k // cols) * (th + 30)))
    idx.save(os.path.join(OUT, "index.png")); print("wrote index")
