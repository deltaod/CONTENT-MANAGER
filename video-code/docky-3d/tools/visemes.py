"""Turn Windows-voice viseme timings into Docky mouth keys.

usage: python tools/visemes.py voice/hello      (reads voice/hello.wav + voice/hello.visemes.csv)
writes voice/hello.lips.txt  -> lines "<seconds> <open 0..1> <wide -1..1>"

The Windows voice reports positions on a 16 kHz clock whatever the wav rate,
so times are scaled by 16000 / wav sample rate (checked against the speech bursts).
"""
import csv, sys, wave

# SAPI viseme id -> (mouth open, mouth wide). Negative wide = rounded, narrow lips.
SHAPES = {
    0: (0.00, 0.0),   # silence
    1: (0.55, 0.1),   # ae, uh, schwa
    2: (0.80, 0.15),  # aa (father)
    3: (0.65, -0.5),  # ao (thought)
    4: (0.50, 0.25),  # eh, uh (bed, book)
    5: (0.35, -0.5),  # er
    6: (0.30, 0.5),   # y, iy, ih (see, sit)
    7: (0.22, -0.85), # w, uw (you, woo)
    8: (0.50, -0.7),  # ow (go)
    9: (0.70, -0.3),  # aw (how)
    10: (0.60, -0.4), # oy
    11: (0.75, 0.2),  # ay (my)
    12: (0.45, 0.0),  # h
    13: (0.30, -0.6), # r
    14: (0.35, 0.1),  # l
    15: (0.15, 0.55), # s, z
    16: (0.25, -0.7), # sh, ch, j
    17: (0.20, 0.2),  # th (that)
    18: (0.08, 0.2),  # f, v
    19: (0.25, 0.3),  # d, t, n, th
    20: (0.30, 0.15), # k, g, ng
    21: (0.00, 0.0),  # p, b, m: lips closed
}

base = sys.argv[1]
w = wave.open(base + ".wav"); sr = w.getframerate(); dur = w.getnframes() / sr
k = 16000 / sr
rows = list(csv.DictReader(open(base + ".visemes.csv")))
keys = []
for i, r in enumerate(rows):
    t = int(r["start_ms"]) / 1000 * k; d = int(r["dur_ms"]) / 1000 * k; v = int(r["viseme"])
    # Two visemes at one instant are a glide (e.g. "hi" = aa then iy): split the time between them.
    if keys and abs(keys[-1][0] - t) < 0.002:
        t += d * 0.5
    keys.append((round(t, 3),) + SHAPES[v])
keys.append((round(dur, 3), 0.0, 0.0))
with open(base + ".lips.txt", "w") as f:
    for t, o, wd in keys:
        f.write(f"{t} {o} {wd}\n")
print(f"{len(keys)} keys, voice {dur:.2f}s, last viseme at {keys[-2][0]:.2f}s -> {base}.lips.txt")
