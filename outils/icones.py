"""Génère les icônes d'Angloword : un A doré et des ondes sonores.  Usage : python outils/icones.py"""
from pathlib import Path
from PIL import Image, ImageDraw

FOND, OR = (27, 35, 64), (227, 184, 92)
DOSSIER = Path(__file__).resolve().parents[1] / "icons"


def icone(taille):
    s = taille * 4
    img = Image.new("RGB", (s, s), FOND)
    d = ImageDraw.Draw(img)
    w = int(s * .075)
    d.line([(s * .20, s * .72), (s * .38, s * .28), (s * .56, s * .72)], fill=OR, width=w, joint="curve")
    d.line([(s * .28, s * .57), (s * .48, s * .57)], fill=OR, width=int(w * .8))
    for r in (.13, .24):
        d.arc((s * (.56 - r), s * (.46 - r), s * (.56 + r), s * (.46 + r)), -42, 42, fill=OR, width=int(w * .7))
    return img.resize((taille, taille), Image.LANCZOS)


if __name__ == "__main__":
    DOSSIER.mkdir(exist_ok=True)
    for t in (180, 192, 512):
        icone(t).save(DOSSIER / f"icon-{t}.png")
