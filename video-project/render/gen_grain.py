#!/usr/bin/env python3
"""Pre-generate 4 cycling film-grain tiles as RGBA overlays (540x960, faint white noise).
Composited post-raster by sharp, because this librsvg build cannot load external images."""
import os
import numpy as np
from PIL import Image

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'grain')
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)
for k in range(4):
    a = rng.integers(0, 15, (960, 540)).astype(np.uint8)
    rgba = np.zeros((960, 540, 4), np.uint8)
    rgba[..., 0:3] = 242
    rgba[..., 3] = a
    Image.fromarray(rgba, 'RGBA').save(os.path.join(out, f'grain{k}.png'))
print('grain tiles:', sorted(os.listdir(out)))