"""Check rendered hero text colours against every background pixel in each line box.

Run verify-about.cjs first to capture text geometry and text-free screenshots.
"""
import json
import math
import re
from pathlib import Path
from PIL import Image


def luminance(rgb):
    channels = [value / 255 for value in rgb[:3]]
    return sum(weight * (value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4)
               for weight, value in zip((.2126, .7152, .0722), channels))


for width in (1440, 768, 390, 320):
    root = Path('output/about-review')
    background = Image.open(root / f'background-{width}.png').convert('RGB')
    for text in json.loads((root / f'contrast-{width}.json').read_text()):
        foreground = luminance(tuple(map(int, re.findall(r'\d+', text['color'])[:3])))
        ratios = []
        for rect in text['rects']:
            pixels = background.crop((math.floor(rect['x']), math.floor(rect['y']),
                                      math.ceil(rect['x'] + rect['width']), math.ceil(rect['y'] + rect['height'])))
            for pixel in pixels.getdata():
                back = luminance(pixel)
                ratios.append((max(foreground, back) + .05) / (min(foreground, back) + .05))
        minimum = min(ratios)
        assert minimum >= 4.5, f'{width}px {text["selector"]}: {minimum:.2f}:1 below 4.5:1'
        print(f'PASS {width}px {text["selector"]}: minimum contrast {minimum:.2f}:1')
