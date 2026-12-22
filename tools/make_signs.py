"""Build data/signs.json from the PSL landmark dataset (CC BY 4.0). Run only to add or change signs.
Usage: python tools/make_signs.py pk-hfad-1.landmarks-mediapipe-world-csv.zip
Dataset: github.com/sign-language-translator/sign-language-datasets (release v0.0.4)"""
import csv, io, json, sys, zipfile

SIGNS = {"pain": "ache", "water": "thirst", "doctor": "doctor(physician)", "medicine": "medication", "help": "help"}
out = {}
with zipfile.ZipFile(sys.argv[1]) as z:
    for key, word in SIGNS.items():
        rows = list(csv.reader(io.TextIOWrapper(z.open(f"pk-hfad-1_{word}.landmarks-mediapipe-world.csv"))))[1:]
        frames = []
        for row in rows:
            # 75 points x (x, y, z, visibility, presence): 0-32 body, 33-53 left hand, 54-74 right hand
            pts = [[round(float(v), 3) for v in row[i * 5:i * 5 + 3]] for i in range(75)]
            hand = lambda a: pts[a:a + 21] if any(any(p) for p in pts[a:a + 21]) else None
            frames.append({"p": pts[11:17], "l": hand(33), "r": hand(54)})
        out[key] = frames
with open("data/signs.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
