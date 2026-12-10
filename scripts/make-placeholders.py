#!/usr/bin/env python3
"""Generate local SVG placeholders for OnMyNumber demo photos.

These are created locally (not scraped and not stock hotlinks) so the demo
does not depend on external image hosts. Real listings should use photos
uploaded by the Property Manager.
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'placeholders')
os.makedirs(OUT, exist_ok=True)


def svg(title, subtitle, color='#0A7A42', light='#f0fdf4'):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="{light}"/>
  <rect x="0" y="0" width="800" height="14" fill="{color}"/>
  <!-- building body -->
  <rect x="220" y="220" width="360" height="260" fill="{color}" rx="8"/>
  <!-- roof -->
  <polygon points="200,220 400,140 600,220" fill="{color}"/>
  <!-- windows -->
  <g fill="#ffffff" opacity="0.95">
    <rect x="260" y="260" width="70" height="80" rx="4"/>
    <rect x="350" y="260" width="70" height="80" rx="4"/>
    <rect x="440" y="260" width="70" height="80" rx="4"/>
    <rect x="260" y="370" width="70" height="80" rx="4"/>
    <rect x="350" y="370" width="70" height="80" rx="4"/>
    <rect x="440" y="370" width="70" height="80" rx="4"/>
  </g>
  <!-- door -->
  <rect x="375" y="410" width="50" height="70" rx="4" fill="#ffffff" opacity="0.95"/>
  <!-- text -->
  <text x="400" y="540" text-anchor="middle" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="#052e16">{title}</text>
  <text x="400" y="575" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" fill="#15803d">{subtitle}</text>
</svg>
'''


def main():
    buildings = [
        ('B12', 'Al Reem Tower', 'building-1.svg'),
        ('C-14', 'Marina Heights', 'building-2.svg'),
        ('TOWER 3', 'Raha Gardens Tower', 'building-3.svg'),
    ]
    for label, name, filename in buildings:
        with open(os.path.join(OUT, filename), 'w', encoding='utf-8') as f:
            f.write(svg(label, name))
        print('wrote', filename)

    units = [
        ('Unit 402', '1 Bed · 65,000 AED/yr', 'unit-1.svg'),
        ('Unit 701', '2 Bed · 95,000 AED/yr', 'unit-2.svg'),
        ('Unit 105', 'Studio · 42,000 AED/yr', 'unit-3.svg'),
        ('Unit 1203', '2 Bed · 110,000 AED/yr', 'unit-4.svg'),
        ('Unit 506', '1 Bed · 72,000 AED/yr', 'unit-5.svg'),
        ('Unit 302', '2 Bed · 105,000 AED/yr', 'unit-6.svg'),
        ('Unit 303', '3 Bed · 135,000 AED/yr', 'unit-7.svg'),
        ('Unit 304', 'Studio · 55,000 AED/yr', 'unit-8.svg'),
    ]
    for label, subtitle, filename in units:
        with open(os.path.join(OUT, filename), 'w', encoding='utf-8') as f:
            f.write(svg(label, subtitle, color='#0f7a4a', light='#ecfdf5'))
        print('wrote', filename)


if __name__ == '__main__':
    main()