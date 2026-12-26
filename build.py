"""Build the offline gallery and deterministic ZIPs with the Python standard library."""

import argparse
import base64
import csv
from hashlib import sha256
from html import escape
from io import BytesIO
import json
from pathlib import Path
import re
import struct
from zipfile import ZipFile, ZipInfo

BASE = Path(__file__).resolve().parent
SRC = BASE / "src"
ROOTS = {
    "CustomData": {"cirno": "CustomData", "other": "CustomData"},
    "BaseMod": {
        "cirno": "BaseMods/Cirno/BaseModCustomData",
        "other": "BaseMods/Gensokyo/BaseModCustomData",
    },
    "ZZ-BaseMod": {
        "cirno": "BaseMods/ZZ_Cirno/BaseModCustomData",
        "other": "BaseMods/ZZ_Gensokyo/BaseModCustomData",
    },
}
SIZES = {
    "Hair/Rear": (256, 512),
    "Hair/Front": (256, 256),
    "Face/Eye_Default": (256, 128),
    "Face/Eye_Panic": (256, 128),
    "Face/Eye_Dead": (256, 128),
    "Face/Eyebrow_Default": (256, 128),
    "Face/Eyebrow_Battle": (256, 128),
    "Face/Eyebrow_Panic": (256, 128),
    "Face/Mouth_Default": (128, 128),
    "Face/Mouth_Battle": (128, 128),
}


def encode(data):
    return base64.b64encode(data).decode("ascii")


def read_catalog():
    with (SRC / "roster.tsv").open(encoding="utf-8", newline="") as stream:
        members = list(csv.DictReader(stream, delimiter="\t"))
    ids = [m["id"] for m in members]
    if (len(ids) != 30 or len(set(i.lower() for i in ids)) != 30
            or any(not re.fullmatch("[A-Za-z]+", i) for i in ids)):
        raise ValueError("Expected 30 distinct character IDs")

    hashes = {}

    def read_png(slot, person):
        path = BASE / "skins" / slot / (person + ".png")
        data = path.read_bytes()
        size = SIZES["Hair/Rear" if slot == "Plain" else slot]
        if (path.resolve() != path or not data.startswith(b"\x89PNG\r\n\x1a\n")
                or struct.unpack(">II", data[16:24]) != size or data[24:26] != b"\x08\x06"):
            raise ValueError(f"Invalid PNG: {path}")
        hashes[path.relative_to(BASE).as_posix()] = sha256(data).hexdigest()
        return encode(data)

    for index, member in enumerate(members):
        person = member["id"]
        member["extra"] = index >= 19
        member["parts"] = {slot: read_png(slot, person) for slot in SIZES}
        plain = BASE / "skins" / "Plain" / (person + ".png")
        member["plain"] = read_png("Plain", person) if plain.exists() else None
    manifest = "".join(f"{hashes[p]}  {p}\n" for p in sorted(hashes))
    if len(hashes) != 316 or manifest != (SRC / "skins.sha256").read_text(encoding="utf-8"):
        raise ValueError("Skin files do not match src/skins.sha256")
    return {
        "members": members,
        "install": (SRC / "install.txt").read_text(encoding="utf-8"),
        "credits": (BASE / "CREDITS.txt").read_text(encoding="utf-8"),
        "roots": ROOTS,
    }


def render(template, **values):
    text = (SRC / template).read_text(encoding="utf-8")
    return re.sub(r"@@([A-Z]+)@@", lambda m: values[m[1]], text)


def gallery(catalog):
    stage = "data:image/svg+xml;base64," + encode((SRC / "stage.svg").read_bytes())
    data = json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
    return render("index.html", CSS=render("style.css", STAGE=stage), FIGURE=render("figure.svg"),
                  DATA=data.replace("<", r"\u003c"), ZIP=render("zip.js"), APP=render("app.js"))


def portrait(number, member):
    x, y = 180 + 288 * (number % 6), 126 + 345 * (number // 6)
    name = member["name"]
    parts = member["parts"]

    def layer(slot, left, top):
        width, height = SIZES[slot]
        source = (member["plain"] if slot == "Hair/Rear" else None) or parts[slot]
        return (f'<image x="{left}" y="{top}" width="{width}" height="{height}" '
                f'xlink:href="data:image/png;base64,{source}"/>')

    return f"""<g transform="translate({x} {y})">
  <circle cy="144" r="130" fill="url(#moon)"/>
  <circle cy="144" r="123" fill="none" stroke="#fffdf9" stroke-width="1.6"/>
  <g clip-path="url(#bust)"><g transform="translate(-126 0)">
    {layer("Hair/Rear", 10.3, -19.9)}
    <use xlink:href="#Head" x="-7.6" y="39.7"/>
    {layer("Face/Eyebrow_Default", -19.7, 93.6)}
    {layer("Face/Eye_Default", -16.6, 131.5)}
    {layer("Face/Mouth_Default", 45.1, 179.4)}
    {layer("Hair/Front", 0, 0)}
  </g></g>
  <text class="name" y="312" font-size="{min(23, 263 // len(name))}">{escape(name)}</text>
</g>"""


def package(catalog, roots, plain):
    # Match src/zip.js exactly, including entry order, permissions and timestamps.
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        def add(name, data):
            info = ZipInfo(name, (2022, 9, 9, 9, 9, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data)

        add("README.txt", catalog["install"].encode())
        add("CREDITS.txt", catalog["credits"].encode())
        for member in catalog["members"]:
            person = member["id"]
            root = roots["cirno" if person == "Cirno" else "other"]
            for slot, png in member["parts"].items():
                if plain and slot == "Hair/Rear" and member["plain"]:
                    png = member["plain"]
                add(f"{root}/{slot}/{person}.png", base64.b64decode(png))
    return stream.getvalue()


def outputs(catalog):
    yield "index.html", gallery(catalog).encode()
    cells = "\n".join(portrait(i, m) for i, m in enumerate(catalog["members"]))
    yield "preview.svg", render("sheet.svg", FIGURE=render("figure.svg"), PORTRAITS=cells).encode()
    sums = []
    for layout, roots in ROOTS.items():
        for plain in (False, True):
            name = f"TouhouSkins-{layout}{'-Plain' if plain else ''}.zip"
            data = package(catalog, roots, plain)
            sums.append(f"{sha256(data).hexdigest()}  {name}\n")
            yield "downloads/" + name, data
    yield "downloads/SHA256SUMS", "".join(sums).encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify outputs without writing")
    args = parser.parse_args()
    stale = []
    for name, data in outputs(read_catalog()):
        path = BASE / name
        if args.check:
            if not path.is_file() or path.read_bytes() != data:
                stale.append(name)
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(data)
    if stale:
        raise SystemExit("Out of date: " + ", ".join(stale))
    print("Verified" if args.check else "Built", "30 skins, gallery, contact sheet and 6 ZIPs.")


if __name__ == "__main__":
    main()
