"""Pera mağazası için ürün illüstrasyonları (1000x1000 SVG -> WebP).

Seeder'daki örnek ürünlerin görselleri bu betikle çizilmiştir; telif içermez.
Yeniden üretmek için:  pip install cairosvg pillow && python tools/product_illustrations.py
"""
import io
import os
import sys

import cairosvg
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "database/seeders/images/products"
os.makedirs(OUT, exist_ok=True)

# Palet
INK = "#1B1F24"
INK2 = "#2E343B"
PINE = "#1F4D3A"
PINE2 = "#3E7A5E"
PINE3 = "#6FA287"
MUST = "#F2C230"
MUST2 = "#D9A21B"
CLAY = "#B9543B"
CLAY2 = "#93402C"
DENIM = "#3F5F8A"
DENIM2 = "#2F4A6E"
SKY = "#A9C1D9"
SKY2 = "#8AA6C2"
STEEL = "#C9CFD3"
STEEL2 = "#9AA3A9"
WHITE = "#FBFAF6"
CREAM = "#EFE9DC"
GREY = "#5B636B"

BG = {
    "elektronik": "#E4ECE6",
    "giyim": "#FBF0C9",
    "ev": "#E3E8F0",
    "spor": "#F1E4DE",
}


def shadow(cx=500, cy=820, rx=300, ry=34):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{INK}" opacity="0.10"/>'


def svg(bg, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="{bg}"/>{body}</svg>'


ART = {}

# 1 Kablosuz kulaklık
ART["kablosuz-kulaklik-anc"] = ("elektronik", shadow(rx=230) + f"""
<path d="M300 580 V470 A200 200 0 0 1 700 470 V580" fill="none" stroke="{INK}" stroke-width="46" stroke-linecap="round"/>
<path d="M330 470 A170 170 0 0 1 670 470" fill="none" stroke="{PINE2}" stroke-width="12" stroke-linecap="round"/>
<rect x="262" y="520" width="56" height="70" rx="14" fill="{INK2}"/>
<rect x="682" y="520" width="56" height="70" rx="14" fill="{INK2}"/>
<rect x="215" y="560" width="130" height="220" rx="58" fill="{INK}"/>
<rect x="655" y="560" width="130" height="220" rx="58" fill="{INK}"/>
<rect x="320" y="585" width="46" height="170" rx="23" fill="{GREY}"/>
<rect x="634" y="585" width="46" height="170" rx="23" fill="{GREY}"/>
<circle cx="280" cy="670" r="26" fill="none" stroke="{MUST}" stroke-width="8"/>
<circle cx="720" cy="670" r="26" fill="none" stroke="{MUST}" stroke-width="8"/>
""")

# 2 Mekanik klavye
keys = []
for row in range(5):
    y = 455 + row * 58
    offset = [0, 25, 40, 60, 0][row]
    count = [12, 12, 11, 10, 3][row]
    if row < 4:
        for col in range(count):
            x = 200 + offset + col * 50
            color = MUST if (row, col) in [(0, 0), (2, 10)] else (PINE3 if (row, col) in [(1, 11), (3, 9)] else CREAM)
            if x + 42 > 822:
                continue
            keys.append(f'<rect x="{x}" y="{y}" width="42" height="46" rx="8" fill="{color}"/><rect x="{x}" y="{y+38}" width="42" height="8" rx="4" fill="{INK}" opacity="0.12"/>')
    else:
        keys.append(f'<rect x="195" y="{y}" width="92" height="46" rx="8" fill="{CREAM}"/>')
        keys.append(f'<rect x="297" y="{y}" width="360" height="46" rx="8" fill="{CREAM}"/>')
        keys.append(f'<rect x="667" y="{y}" width="138" height="46" rx="8" fill="{CREAM}"/>')
ART["mekanik-klavye-rgb"] = ("elektronik", shadow(cy=790, rx=360) + f"""
<rect x="160" y="440" width="680" height="340" rx="34" fill="{INK2}"/>
<rect x="160" y="420" width="680" height="330" rx="34" fill="{INK}"/>
<rect x="175" y="742" width="650" height="10" rx="5" fill="{PINE3}"/>
<rect x="175" y="742" width="220" height="10" rx="5" fill="{MUST}"/>
{''.join(keys)}
""")

# 3 Oversize tişört
ART["oversize-pamuklu-tisort"] = ("giyim", shadow(rx=280) + f"""
<path d="M370 250 Q500 300 630 250 L820 330 L760 470 L690 440 L690 790 Q500 810 310 790 L310 440 L240 470 L180 330 Z" fill="{PINE}"/>
<path d="M370 250 Q500 330 630 250 Q600 270 500 285 Q400 270 370 250 Z" fill="{PINE2}"/>
<path d="M395 252 Q500 300 605 252" fill="none" stroke="{PINE3}" stroke-width="10" stroke-linecap="round"/>
<path d="M310 440 L310 790" stroke="{INK}" stroke-opacity="0.15" stroke-width="6"/>
<path d="M690 440 L690 790" stroke="{INK}" stroke-opacity="0.15" stroke-width="6"/>
<rect x="560" y="370" width="60" height="16" rx="4" fill="{MUST}"/>
""")

# 4 Denim ceket
ART["slim-fit-denim-ceket"] = ("giyim", shadow(rx=290) + f"""
<path d="M380 240 L620 240 L800 320 L840 700 L760 710 L730 460 L720 800 L280 800 L270 460 L240 710 L160 700 L200 320 Z" fill="{DENIM}"/>
<path d="M380 240 L500 380 L620 240 L660 260 L560 420 L500 400 L440 420 L340 260 Z" fill="{DENIM2}"/>
<path d="M500 400 L500 800" stroke="{DENIM2}" stroke-width="10"/>
<rect x="320" y="470" width="130" height="100" rx="10" fill="{DENIM2}"/>
<rect x="550" y="470" width="130" height="100" rx="10" fill="{DENIM2}"/>
<path d="M320 505 H450 M550 505 H680" stroke="{SKY}" stroke-width="4" stroke-dasharray="10 8"/>
<rect x="280" y="745" width="440" height="55" fill="{DENIM2}"/>
<g fill="{MUST}">
<circle cx="520" cy="470" r="11"/><circle cx="520" cy="560" r="11"/><circle cx="520" cy="650" r="11"/><circle cx="520" cy="772" r="11"/>
<circle cx="385" cy="520" r="9"/><circle cx="615" cy="520" r="9"/>
</g>
""")

# 5 Ergonomik koltuk
mesh = "".join(f'<path d="M{360+i*28} 215 V505" stroke="{GREY}" stroke-width="3" opacity="0.6"/>' for i in range(10))
ART["ergonomik-calisma-koltugu"] = ("ev", shadow(cy=860, rx=260) + f"""
<rect x="340" y="190" width="320" height="340" rx="70" fill="{INK}"/>
<clipPath id="m"><rect x="360" y="210" width="280" height="300" rx="56"/></clipPath>
<rect x="360" y="210" width="280" height="300" rx="56" fill="{INK2}"/>
<g clip-path="url(#m)">{mesh}</g>
<rect x="470" y="520" width="60" height="50" fill="{INK2}"/>
<rect x="300" y="560" width="400" height="80" rx="40" fill="{INK}"/>
<rect x="320" y="566" width="360" height="22" rx="11" fill="{GREY}"/>
<path d="M330 600 V500 H380" fill="none" stroke="{INK2}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M670 600 V500 H620" fill="none" stroke="{INK2}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="484" y="640" width="32" height="130" fill="{STEEL2}"/>
<rect x="476" y="640" width="48" height="40" rx="8" fill="{INK2}"/>
<path d="M500 780 L300 820 M500 780 L700 820 M500 780 L400 845 M500 780 L600 845" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>
<g fill="{PINE}"><circle cx="300" cy="830" r="20"/><circle cx="700" cy="830" r="20"/><circle cx="400" cy="855" r="20"/><circle cx="600" cy="855" r="20"/></g>
""")

# 6 Termos
ART["paslanmaz-celik-termos-750ml"] = ("spor", shadow(rx=150, cy=840) + f"""
<defs><linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="{STEEL2}"/><stop offset="0.35" stop-color="#E7EAEC"/><stop offset="0.6" stop-color="{STEEL}"/><stop offset="1" stop-color="{STEEL2}"/></linearGradient></defs>
<rect x="390" y="300" width="220" height="530" rx="60" fill="url(#st)"/>
<rect x="390" y="520" width="220" height="120" fill="{PINE}"/>
<rect x="420" y="560" width="60" height="10" rx="5" fill="{MUST}"/>
<rect x="405" y="230" width="190" height="90" rx="26" fill="{INK}"/>
<rect x="440" y="190" width="120" height="60" rx="18" fill="{INK2}"/>
<path d="M595 250 Q660 250 660 300 Q660 340 610 340" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>
<rect x="415" y="330" width="22" height="470" rx="11" fill="#FFFFFF" opacity="0.35"/>
""")

# 7 Bluetooth hoparlör
dots = "".join(
    f'<circle cx="{345+c*36}" cy="{480+r*36}" r="8" fill="{PINE}"/>' for r in range(6) for c in range(9)
)
ART["bluetooth-hoparlor-mini"] = ("elektronik", shadow(rx=230) + f"""
<rect x="290" y="420" width="420" height="360" rx="90" fill="{PINE2}"/>
<rect x="315" y="450" width="370" height="300" rx="70" fill="{PINE3}"/>
{dots}
<rect x="290" y="420" width="420" height="40" rx="20" fill="{PINE}"/>
<g fill="{MUST}"><rect x="410" y="432" width="46" height="16" rx="8"/><rect x="476" y="432" width="46" height="16" rx="8"/><rect x="542" y="432" width="46" height="16" rx="8"/></g>
<path d="M330 420 Q330 300 420 300 L450 300" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>
""")

# 8 USB-C adaptör
ART["usb-c-sarj-adaptoru-65w"] = ("elektronik", shadow(rx=210) + f"""
<path d="M640 600 C760 620 800 720 700 760 C620 790 560 740 600 690 C640 640 760 680 760 780" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>
<rect x="330" y="400" width="340" height="380" rx="56" fill="{WHITE}"/>
<rect x="330" y="400" width="340" height="60" rx="30" fill="{CREAM}"/>
<rect x="355" y="480" width="22" height="280" rx="11" fill="{INK}" opacity="0.06"/>
<g fill="{INK}"><rect x="410" y="560" width="90" height="26" rx="13"/><rect x="410" y="610" width="90" height="26" rx="13"/><rect x="410" y="660" width="90" height="32" rx="6"/></g>
<circle cx="590" cy="585" r="10" fill="{PINE2}"/>
<text x="555" y="660" font-family="Arial, sans-serif" font-weight="700" font-size="38" fill="{PINE}">65W</text>
<rect x="420" y="300" width="28" height="110" rx="14" fill="{STEEL2}"/>
<rect x="552" y="300" width="28" height="110" rx="14" fill="{STEEL2}"/>
""")

# 9 Kablosuz mouse
ART["kablosuz-mouse-sessiz"] = ("elektronik", shadow(rx=170, cy=830) + f"""
<path d="M500 230 C650 230 700 380 700 520 C700 700 620 810 500 810 C380 810 300 700 300 520 C300 380 350 230 500 230 Z" fill="{INK}"/>
<path d="M500 230 C650 230 700 380 700 470 L300 470 C300 380 350 230 500 230 Z" fill="{INK2}"/>
<path d="M500 235 V470" stroke="{INK}" stroke-width="8"/>
<rect x="485" y="300" width="30" height="90" rx="15" fill="{PINE3}"/>
<path d="M330 600 C360 720 420 780 500 790" fill="none" stroke="{GREY}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
<circle cx="500" cy="700" r="14" fill="{MUST}"/>
""")

# 10 Akıllı priz
ART["akilli-priz-wi-fi"] = ("elektronik", shadow(rx=210, cy=840) + f"""
<path d="M380 270 A170 170 0 0 1 620 270" fill="none" stroke="{PINE2}" stroke-width="22" stroke-linecap="round"/>
<path d="M425 315 A105 105 0 0 1 575 315" fill="none" stroke="{PINE2}" stroke-width="22" stroke-linecap="round"/>
<circle cx="500" cy="360" r="18" fill="{PINE2}"/>
<rect x="320" y="430" width="360" height="380" rx="80" fill="{WHITE}"/>
<circle cx="500" cy="610" r="135" fill="{CREAM}"/>
<circle cx="450" cy="610" r="20" fill="{INK}"/>
<circle cx="550" cy="610" r="20" fill="{INK}"/>
<rect x="488" y="480" width="24" height="40" rx="6" fill="{STEEL2}"/>
<rect x="488" y="700" width="24" height="40" rx="6" fill="{STEEL2}"/>
<circle cx="620" cy="480" r="12" fill="{MUST}"/>
""")

# 11 Yün bere
rib = "".join(f'<rect x="{285+i*30}" y="600" width="14" height="140" rx="7" fill="{CLAY2}" opacity="0.55"/>' for i in range(15))
knit = "".join(f'<path d="M{300+i*50} 590 Q{325+i*50} 430 {500} 330" fill="none" stroke="{CLAY2}" stroke-width="6" opacity="0.4"/>' for i in range(9))
ART["yun-bere"] = ("giyim", shadow(rx=260, cy=800) + f"""
<circle cx="500" cy="260" r="80" fill="{CREAM}"/>
<circle cx="470" cy="235" r="30" fill="#FFFFFF" opacity="0.5"/>
<path d="M280 600 C280 400 380 320 500 320 C620 320 720 400 720 600 Z" fill="{CLAY}"/>
{knit}
<rect x="265" y="590" width="470" height="160" rx="30" fill="{CLAY}"/>
{rib}
<rect x="560" y="640" width="90" height="50" rx="6" fill="{CREAM}"/>
""")

# 12 Keten gömlek
ART["keten-gomlek"] = ("giyim", shadow(rx=280, cy=815) + f"""
<path d="M380 230 L620 230 L800 310 L850 660 L770 675 L720 430 L720 800 L280 800 L280 430 L230 675 L150 660 L200 310 Z" fill="{SKY}"/>
<path d="M380 230 L450 330 L500 300 L550 330 L620 230 L585 220 L500 255 L415 220 Z" fill="{SKY2}"/>
<path d="M450 330 L500 300 L500 380 Z M550 330 L500 300 L500 380 Z" fill="{SKY2}"/>
<rect x="482" y="300" width="36" height="500" fill="{SKY2}" opacity="0.6"/>
<g fill="{WHITE}"><circle cx="500" cy="400" r="9"/><circle cx="500" cy="480" r="9"/><circle cx="500" cy="560" r="9"/><circle cx="500" cy="640" r="9"/><circle cx="500" cy="720" r="9"/></g>
<rect x="560" y="400" width="100" height="90" rx="8" fill="{SKY2}" opacity="0.7"/>
<path d="M230 660 L150 645" stroke="{SKY2}" stroke-width="26"/>
<path d="M770 660 L850 645" stroke="{SKY2}" stroke-width="26"/>
""")

# 13 Kanvas sırt çantası
ART["kanvas-sirt-cantasi"] = ("giyim", shadow(rx=230, cy=830) + f"""
<path d="M430 250 Q430 190 500 190 Q570 190 570 250" fill="none" stroke="{INK}" stroke-width="22"/>
<rect x="300" y="250" width="400" height="560" rx="90" fill="#6B7A4E"/>
<path d="M300 400 Q300 250 500 250 Q700 250 700 400 L700 470 L300 470 Z" fill="#5A6841"/>
<rect x="370" y="560" width="260" height="190" rx="40" fill="#5A6841"/>
<rect x="390" y="580" width="220" height="16" rx="8" fill="{INK}" opacity="0.25"/>
<rect x="400" y="440" width="34" height="110" rx="8" fill="{INK2}"/>
<rect x="566" y="440" width="34" height="110" rx="8" fill="{INK2}"/>
<rect x="394" y="520" width="46" height="34" rx="6" fill="{MUST}"/>
<rect x="560" y="520" width="46" height="34" rx="6" fill="{MUST}"/>
<rect x="470" y="470" width="60" height="14" rx="7" fill="{CREAM}"/>
""")

# 14 Seramik kupa seti
def mug(x, y, body, rim, scale=1.0):
    w, h = 170 * scale, 200 * scale
    return f"""
<path d="M{x+w-10} {y+50*scale} Q{x+w+70*scale} {y+50*scale} {x+w+70*scale} {y+110*scale} Q{x+w+70*scale} {y+165*scale} {x+w-10} {y+160*scale}" fill="none" stroke="{body}" stroke-width="{26*scale}"/>
<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{28*scale}" fill="{body}"/>
<ellipse cx="{x+w/2}" cy="{y+6}" rx="{w/2-4}" ry="{18*scale}" fill="{rim}"/>"""
ART["seramik-kupa-seti-4lu"] = ("ev", shadow(rx=330, cy=815) + mug(250, 360, PINE2, PINE) + mug(520, 360, MUST, MUST2)
    + mug(190, 590, WHITE, CREAM) + mug(470, 590, CLAY, CLAY2))

# 15 Nevresim takımı
stripes = "".join(f'<rect x="{230+i*60}" y="565" width="22" height="130" fill="{SKY2}"/>' for i in range(10))
ART["pamuklu-nevresim-takimi"] = ("ev", shadow(rx=340, cy=830) + f"""
<rect x="200" y="690" width="600" height="120" rx="24" fill="{WHITE}"/>
<rect x="200" y="690" width="600" height="20" rx="10" fill="{CREAM}"/>
<rect x="215" y="555" width="570" height="140" rx="24" fill="{SKY}"/>
{stripes}
<rect x="215" y="555" width="570" height="18" rx="9" fill="{SKY2}"/>
<rect x="240" y="430" width="520" height="130" rx="24" fill="{PINE3}"/>
<rect x="240" y="430" width="520" height="18" rx="9" fill="{PINE2}"/>
<rect x="290" y="360" width="420" height="80" rx="30" fill="{WHITE}"/>
<path d="M310 380 Q500 350 690 380" fill="none" stroke="{CREAM}" stroke-width="8"/>
<rect x="560" y="455" width="140" height="70" rx="6" fill="{MUST}"/>
<rect x="578" y="475" width="104" height="10" rx="5" fill="{INK}" opacity="0.35"/>
<rect x="578" y="495" width="70" height="10" rx="5" fill="{INK}" opacity="0.35"/>
""")

# 16 Masa lambası
ART["masa-lambasi-led"] = ("ev", shadow(rx=230, cy=830) + f"""
<path d="M640 330 L780 790 L520 790 Z" fill="{MUST}" opacity="0.28"/>
<rect x="320" y="770" width="260" height="50" rx="25" fill="{INK}"/>
<path d="M450 770 L380 520 L620 330" fill="none" stroke="{INK2}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="380" cy="520" r="26" fill="{PINE}"/>
<circle cx="450" cy="770" r="22" fill="{PINE}"/>
<path d="M560 270 L720 300 Q740 340 700 360 L560 335 Z" fill="{INK}"/>
<rect x="585" y="330" width="120" height="14" rx="7" transform="rotate(10 645 337)" fill="{MUST}"/>
<circle cx="560" cy="300" r="22" fill="{PINE}"/>
""")

# 17 Yoga matı
ART["yoga-mati-6-mm"] = ("spor", shadow(rx=330, cy=780) + f"""
<rect x="230" y="520" width="520" height="230" rx="20" fill="{PINE2}"/>
<rect x="230" y="520" width="520" height="40" fill="{PINE3}" opacity="0.5"/>
<circle cx="750" cy="635" r="115" fill="{PINE2}"/>
<circle cx="750" cy="635" r="88" fill="none" stroke="{PINE}" stroke-width="16"/>
<circle cx="750" cy="635" r="58" fill="none" stroke="{PINE}" stroke-width="14"/>
<circle cx="750" cy="635" r="28" fill="{PINE}"/>
<circle cx="230" cy="635" r="115" fill="{PINE2}"/>
<rect x="380" y="505" width="40" height="260" rx="10" fill="{MUST}"/>
<rect x="580" y="505" width="40" height="260" rx="10" fill="{MUST}"/>
<path d="M400 505 Q500 380 600 505" fill="none" stroke="{MUST}" stroke-width="24" stroke-linecap="round"/>
""")

# 18 Dambıl seti
def dumbbell(cx, cy):
    plates = ""
    for side in (-1, 1):
        for i, (w, h) in enumerate([(34, 190), (30, 160), (26, 130)]):
            x = cx + side * (95 + i * 36) - w / 2
            plates += f'<rect x="{x}" y="{cy-h/2}" width="{w}" height="{h}" rx="10" fill="{INK if i != 1 else INK2}"/>'
        plates += f'<rect x="{cx + side*205 - 12}" y="{cy-28}" width="24" height="56" rx="8" fill="{MUST}"/>'
    return f'<rect x="{cx-230}" y="{cy-14}" width="460" height="28" rx="14" fill="{STEEL2}"/><rect x="{cx-70}" y="{cy-20}" width="140" height="40" rx="18" fill="{CLAY}"/>' + plates
ART["ayarlanabilir-dambil-seti"] = ("spor", shadow(rx=330, cy=835) + dumbbell(500, 500) + dumbbell(500, 720))


def render(slug, bg_key, body):
    data = svg(BG[bg_key], body)
    png = cairosvg.svg2png(bytestring=data.encode(), output_width=1000, output_height=1000)
    img = Image.open(io.BytesIO(png)).convert("RGB")
    img.save(os.path.join(OUT, f"{slug}.webp"), "WEBP", quality=88, method=4)
    return img


if __name__ == "__main__":
    tiles = []
    for slug, (bg_key, body) in ART.items():
        tiles.append(render(slug, bg_key, body))
    # Önizleme kontakt sayfası
    sheet = Image.new("RGB", (6 * 250, 3 * 250), "white")
    for i, img in enumerate(tiles):
        sheet.paste(img.resize((250, 250)), ((i % 6) * 250, (i // 6) * 250))
    sheet.save(os.path.join(OUT, "..", "_onizleme.png"))
    print(len(tiles), "illüstrasyon")
