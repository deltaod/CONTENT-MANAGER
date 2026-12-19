"""Make a face free copy of the supplied Manta Scout art so animated eyes and mouth can be drawn on top.
Lighting inside each feature is rebuilt by inpainting from the surrounding fur, then fine plush grain is
added back from the belly just below, so no patch edge shows. The original PNG is not changed.
"""
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
rgba = cv2.imread(str(HERE / "manta_scout_dealdock.png"), cv2.IMREAD_UNCHANGED)
bgr, alpha = rgba[:, :, :3], rgba[:, :, 3]
H, W = bgr.shape[:2]

# (cx, cy, rx, ry, dy): feature ellipse (with its shadow rim) and where to borrow fur grain from
features = [(474, 355, 52, 66, 185), (735, 340, 62, 40, 175), (607, 413, 66, 50, 160)]

hole = np.zeros((H, W), np.uint8)
for cx, cy, rx, ry, _ in features:
    cv2.ellipse(hole, (cx, cy), (rx, ry), 0, 0, 360, 255, -1)

# 1. smooth lighting: inpaint a blurred copy so the fill follows the face shading
small = cv2.resize(bgr, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
small_hole = cv2.resize(hole, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
# treat purple fur as unknown too, so the face fill is built only from cream fur
b_, g_, r_ = [small[:, :, i].astype(np.int16) for i in range(3)]
purple = ((b_ - g_) > 35).astype(np.uint8) * 255
small_hole = cv2.bitwise_or(small_hole, purple)
low = cv2.inpaint(small, cv2.dilate(small_hole, np.ones((5, 5), np.uint8)), 9, cv2.INPAINT_TELEA)
low = cv2.GaussianBlur(cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6).astype(np.float32)

# 2. fine grain: high frequency fur from directly below each feature
grain = np.zeros((H, W, 3), np.float32)
f = bgr.astype(np.float32)
detail = f - cv2.GaussianBlur(f, (0, 0), 4)
for cx, cy, rx, ry, dy in features:
    m = np.zeros((H, W), np.uint8)
    cv2.ellipse(m, (cx, cy), (rx + 14, ry + 14), 0, 0, 360, 255, -1)
    shifted = np.roll(detail, -dy, axis=0)
    grain[m > 0] = shifted[m > 0]

fill = np.clip(low + grain, 0, 255)

# 3. feathered blend
mask = cv2.GaussianBlur(cv2.dilate(hole, np.ones((9, 9), np.uint8)).astype(np.float32) / 255, (0, 0), 7)
mask = np.clip(mask * 1.15, 0, 1)[..., None]
out = f * (1 - mask) + fill * mask
result = np.dstack([np.clip(out, 0, 255).astype(np.uint8), alpha])
cv2.imwrite(str(HERE / "manta_scout_faceless.png"), result)
print("saved manta_scout_faceless.png")
