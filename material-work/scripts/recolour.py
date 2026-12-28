"""Metal 058 A -> Dark Bordeaux metallic variant.

Method:
  1. Load the original 8K Color map (sRGB JPEG, untouched on disk).
  2. Extract perceptual luminance per pixel; normalise with percentile
     stretching so the full tonal range of the brushed metal survives.
  3. Gradient-map that luminance through three Bordeaux stops
     (#351018 -> #521522 -> #702033), interpolating in linear-light
     space so shading ramps stay physically plausible.
  4. Emit an 8K master plus 2K web derivatives of every map, plus
     tiled and close-up preview composites.

Originals are read-only inputs; nothing in the download is overwritten.
"""

import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

WORK = r"D:\New folder\material-work"
SRC = os.path.join(WORK, "metal058a-8k")
OUT = os.path.join(WORK, "bordeaux")
PREV = os.path.join(WORK, "previews")
PUBLIC = r"D:\Projects\Portfolio website\public\assets\materials\bordeaux\metal-058-a"

STOPS = [(0.00, (0x35, 0x10, 0x18)),
         (0.50, (0x52, 0x15, 0x22)),
         (1.00, (0x70, 0x20, 0x33))]

WEB_SIZE = 2048


def srgb_to_linear(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def recolor_image(path_in, path_out_full):
    img = Image.open(path_in).convert("RGB")
    arr = np.asarray(img)  # H x W x 3 uint8
    h, w, _ = arr.shape

    # --- luminance, percentile-normalised -------------------------------
    step = max(1, w // 1024)
    sample = arr[::step, ::step].reshape(-1, 3).astype(np.float32)
    lum_sample = (0.2126 * sample[:, 0] + 0.7152 * sample[:, 1]
                  + 0.0722 * sample[:, 2])
    p_lo, p_hi = np.percentile(lum_sample, [1.5, 98.5])

    stops_t = np.array([s[0] for s in STOPS], dtype=np.float32)
    lin_stops = np.stack([srgb_to_linear(np.array(s[1], dtype=np.float32))
                          for s in STOPS])  # 3 stops x 3 channels (linear)

    out = np.empty_like(arr)
    chunk = 512
    for y0 in range(0, h, chunk):
        blk = arr[y0:y0 + chunk].astype(np.float32)
        lum = (0.2126 * blk[:, :, 0] + 0.7152 * blk[:, :, 1]
               + 0.0722 * blk[:, :, 2])
        t = np.clip((lum - p_lo) / max(p_hi - p_lo, 1e-6), 0.0, 1.0)
        lin = np.empty_like(blk)
        for c in range(3):
            lin[:, :, c] = np.interp(t, stops_t, lin_stops[:, c])
        out[y0:y0 + chunk] = (linear_to_srgb(lin) * 255.0 + 0.5).astype(np.uint8)

    full = Image.fromarray(out, "RGB")
    full.save(path_out_full, quality=95, subsampling=0)
    return img, full, (p_lo, p_hi)


def downscale(img, size, path, quality=92, subsampling=0):
    im = img.resize((size, size), Image.LANCZOS)
    im.save(path, quality=quality, subsampling=subsampling)
    return im


def label(draw, xy, text, font):
    x, y = xy
    draw.rectangle([x, y - 6, x + draw.textlength(text, font=font) + 12, y + 26],
                   fill=(16, 18, 20))
    draw.text((x + 6, y), text, fill=(232, 222, 210), font=font)


def main():
    for d in (OUT, PREV, os.path.join(PUBLIC, "previews")):
        os.makedirs(d, exist_ok=True)

    color_in = os.path.join(SRC, "Metal058A_8K-JPG_Color.jpg")
    bordeaux_full_path = os.path.join(OUT, "Metal058A_Color_Bordeaux_8K.jpg")

    orig_img, bordeaux_img, stretch = recolor_image(color_in, bordeaux_full_path)
    print("luminance stretch percentiles:", stretch)

    # stats for the report
    for name, im in (("original", orig_img), ("bordeaux", bordeaux_img)):
        a = np.asarray(im.resize((512, 512), Image.BILINEAR), dtype=np.float32)
        print("%s mean RGB: %.1f %.1f %.1f" % ((name,) + tuple(a.reshape(-1, 3).mean(0))))

    # --- 2K web derivatives ---------------------------------------------
    pub = {
        "bordeaux-color": (bordeaux_img, 95),
        "metal-058-original-color": (orig_img, 90),
    }
    for name, (img, q) in pub.items():
        downscale(img, WEB_SIZE, os.path.join(OUT, name + "-2k.jpg"), quality=q)
        downscale(img, WEB_SIZE, os.path.join(PUBLIC, name + "-2k.jpg"), quality=q)

    passthrough = {
        "Metal058A_8K-JPG_NormalGL.jpg": ("metal-058-normal-gl", 95),
        "Metal058A_8K-JPG_Roughness.jpg": ("metal-058-roughness", 90),
        "Metal058A_8K-JPG_Metalness.jpg": ("metal-058-metalness", 90),
        "Metal058A_8K-JPG_Displacement.jpg": ("metal-058-displacement", 90),
    }
    for src_name, (out_name, q) in passthrough.items():
        src = os.path.join(SRC, src_name)
        with Image.open(src) as im:
            im = im.convert("RGB")
            downscale(im, WEB_SIZE, os.path.join(OUT, out_name + "-2k.jpg"), quality=q)
            downscale(im, WEB_SIZE, os.path.join(PUBLIC, out_name + "-2k.jpg"), quality=q)



    # --- tiled previews ----------------------------------------------------
    try:
        font = ImageFont.truetype("C:\\Windows\\Fonts\\consola.ttf", 22)
    except OSError:
        font = ImageFont.load_default()

    tile = 1024

    def tiled(img, path, caption):
        base = img.resize((tile, tile), Image.LANCZOS)
        comp = Image.new("RGB", (tile * 2, tile * 2 + 64), (16, 18, 20))
        comp.paste(base, (0, 64)); comp.paste(base, (tile, 64))
        comp.paste(base, (0, 64 + tile)); comp.paste(base, (tile, 64 + tile))
        d = ImageDraw.Draw(comp)
        d.rectangle([0, 0, tile * 2, 64], fill=(16, 18, 20))
        d.text((14, 18), caption, fill=(232, 222, 210), font=font)
        comp.save(path, quality=90)

    tiled(orig_img, os.path.join(PREV, "preview-original.jpg"),
          "Metal 058 A - original base color (2x2 tile)")
    tiled(bordeaux_img, os.path.join(PREV, "preview-bordeaux.jpg"),
          "Metal 058 A - Bordeaux base color (2x2 tile)")

    # --- close-up comparison ----------------------------------------------
    crop_box = (3200, 2800, 3200 + 1600, 2800 + 1600)
    crop_size = 640

    panels = [
        (orig_img.crop(crop_box), "ORIGINAL color"),
        (bordeaux_img.crop(crop_box), "BORDEAUX color"),
        (Image.open(os.path.join(SRC, "Metal058A_8K-JPG_NormalGL.jpg"))
         .crop(crop_box).convert("RGB"), "normal (GL) - unchanged"),
        (Image.open(os.path.join(SRC, "Metal058A_8K-JPG_Roughness.jpg"))
         .crop(crop_box).convert("RGB"), "roughness - unchanged"),
    ]
    pad = 12
    cw = crop_size * 2 + pad * 3
    ch = crop_size * 2 + pad * 3 + 56
    comp = Image.new("RGB", (cw, ch), (16, 18, 20))
    d = ImageDraw.Draw(comp)
    d.rectangle([0, 0, cw, 56], fill=(16, 18, 20))
    d.text((14, 14), "Metal 058 A close-up - crop at (3200,2800), 1600px",
           fill=(232, 222, 210), font=font)
    for i, (im, cap) in enumerate(panels):
        x = pad + (i % 2) * (crop_size + pad)
        y = 56 + pad + (i // 2) * (crop_size + pad)
        comp.paste(im.resize((crop_size, crop_size), Image.LANCZOS), (x, y))
        label(d, (x + 8, y + 8), cap, font)
    comp.save(os.path.join(PREV, "comparison-closeup.jpg"), quality=92)

    print("done")


if __name__ == "__main__":
    main()
