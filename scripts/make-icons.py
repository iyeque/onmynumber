#!/usr/bin/env python3
"""Generate simple OnMyNumber PWA icons and OG image as PNGs."""
import struct
import zlib
import os

OUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'public')
GREEN = (10, 122, 66, 255)  # #0A7A42
WHITE = (255, 255, 255, 255)
LIGHT_GREEN = (172, 210, 188, 255)


def create_png(width, height, pixel_fn):
    """Write a PNG from a function(x, y) -> (r, g, b, a)."""
    raw = bytearray()
    for y in range(height):
        raw.append(0)  # filter type 0
        for x in range(width):
            raw.extend(pixel_fn(x, y))

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        c += struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)
        return c

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    return png


def icon_pixels(size):
    """Green rounded square with white building silhouette."""
    s = size
    # Rounded corner mask
    def in_rounded(x, y):
        # simple rounded rect with radius ~18% of size
        r = int(s * 0.16)
        # distance from corners
        def corner(px, py, cx, cy):
            dx = max(0, abs(px - cx) - (s - r - cx) if False else 0)
            return 0
        # easier: square with cut corners via distance to center edges
        # Build mask using distance to rounded rectangle
        cx, cy = s / 2, s / 2
        # Rounded rect: if x within [0,s], y within [0,s], and corner circles
        # Approximate: check corners
        def corner_dist(px, py, cx0, cy0):
            dx = abs(px - cx0) - (s / 2 - r)
            dy = abs(py - cy0) - (s / 2 - r)
            if dx <= 0 and dy <= 0:
                return 0
            return (dx * dx + dy * dy) ** 0.5
        d1 = corner_dist(x, y, r, r)
        d2 = corner_dist(x, y, s - r, r)
        d3 = corner_dist(x, y, r, s - r)
        d4 = corner_dist(x, y, s - r, s - r)
        return min(d1, d2, d3, d4) <= r

    # Building: centered rect + roof triangle
    def in_building(x, y):
        # main block
        if 0.28 * s <= x <= 0.72 * s and 0.42 * s <= y <= 0.82 * s:
            return True
        # roof triangle
        if 0.34 * s <= x <= 0.66 * s and 0.26 * s <= y <= 0.42 * s:
            # triangle apex at (0.5s, 0.26s), base at y=0.42s
            base_y = 0.42 * s
            apex_y = 0.26 * s
            half_base = 0.16 * s
            # interpolate half width at this y
            t = (y - apex_y) / (base_y - apex_y)
            hw = half_base * t
            return abs(x - 0.5 * s) <= hw
        return False

    def pixel(x, y):
        if not in_rounded(x, y):
            return (0, 0, 0, 0)
        if in_building(x, y):
            return WHITE
        # small window cutouts on the building
        if in_building(x, y):
            # windows
            for wx in (0.40, 0.50, 0.60):
                for wy in (0.50, 0.60, 0.70):
                    if abs(x - wx * s) < 0.045 * s and abs(y - wy * s) < 0.05 * s:
                        return GREEN
            return WHITE
        return GREEN

    return pixel


def og_pixels(width, height):
    """1200x630 OG image: white bg, green band, building silhouette."""
    def pixel(x, y):
        # white background
        if x >= 0 and y >= 0:
            # green band at top 120px
            if y < 140:
                # diagonal green accent
                return GREEN if (x - y * 2) < width * 0.9 else WHITE
            # building silhouette centered
            # building block
            bx0, bx1 = 0.22 * width, 0.78 * width
            by0, by1 = 0.38 * height, 0.86 * height
            if bx0 <= x <= bx1 and by0 <= y <= by1:
                return GREEN
            # roof
            if 0.30 * width <= x <= 0.70 * width and 0.20 * height <= y <= 0.38 * height:
                base_y = 0.38 * height
                apex_y = 0.20 * height
                t = (y - apex_y) / (base_y - apex_y)
                hw = 0.20 * width * t
                return GREEN if abs(x - 0.5 * width) <= hw else WHITE
            # windows (white)
            if bx0 <= x <= bx1 and by0 <= y <= by1:
                for wx in (0.30, 0.42, 0.54, 0.66):
                    for wy in (0.46, 0.58, 0.70):
                        if abs(x - wx * width) < 0.05 * width and abs(y - wy * height) < 0.05 * height:
                            return WHITE
            return WHITE
        return WHITE
    return pixel


def png_to_ico(png_bytes):
    """Wrap a PNG in a minimal ICO container."""
    header = struct.pack('<HHH', 0, 1, 1)
    # directory entry: width, height, colorCount, reserved, planes, bitCount, bytes, offset
    # Use 32x32 scaled? We'll embed the full PNG as-is; ICO allows PNG payload for >=256 but for smaller use BMP.
    # For simplicity, create a 32x32 PNG and embed as PNG (Vista+ supports).
    dir_entry = struct.pack('<BBBBHHII', 32, 32, 0, 0, 1, 32, len(png_bytes), 22)
    return header + dir_entry + png_bytes


def main():
    os.makedirs(OUT_DIR, exist_ok=True)

    for size, name in [(192, 'icon-192.png'), (512, 'icon-512.png')]:
        png = create_png(size, size, icon_pixels(size))
        with open(os.path.join(OUT_DIR, name), 'wb') as f:
            f.write(png)
        print(f'wrote {name}')

    og = create_png(1200, 630, og_pixels(1200, 630))
    with open(os.path.join(OUT_DIR, 'og-image.png'), 'wb') as f:
        f.write(og)
    print('wrote og-image.png')

    # favicon: 32x32 PNG embedded in ICO
    png32 = create_png(32, 32, icon_pixels(32))
    ico = png_to_ico(png32)
    with open(os.path.join(OUT_DIR, 'favicon.ico'), 'wb') as f:
        f.write(ico)
    print('wrote favicon.ico')


if __name__ == '__main__':
    main()