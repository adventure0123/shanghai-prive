"""Brand owned/authorized uploads in the deployment copy, not the source tree.
Remote references, logos and SVG artwork are intentionally excluded."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageSequence
import sys

BRAND = "SHANGHAI PRIVÉ"
FORMATS = {".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG",
           ".webp": "WEBP", ".gif": "GIF", ".avif": "AVIF"}

def branded_frame(frame):
    base = ImageOps.exif_transpose(frame.copy()).convert("RGBA")
    w, h = base.size
    size = max(1, round(min(w, h) * .035))
    margin = max(1, round(min(w, h) * .025))
    pad = max(1, round(size * .40))
    overlay = Image.new("RGBA", base.size)
    draw = ImageDraw.Draw(overlay)
    while True:
        try:
            font = ImageFont.truetype("DejaVuSerif.ttf", size)
        except OSError:
            font = ImageFont.load_default(size=size)
        left, top, right, bottom = draw.textbbox((0, 0), BRAND, font=font)
        tw, th = right-left, bottom-top
        if (tw+2*pad+2*margin <= w and th+2*pad+2*margin <= h) or size == 1:
            break
        size = max(1, size-1)
        pad = max(1, round(size*.40))
    x = max(0, w-margin-tw-2*pad)
    y = max(0, h-margin-th-2*pad)
    draw.rounded_rectangle((x,y,min(w-1,x+tw+2*pad),min(h-1,y+th+2*pad)),
                           radius=max(1,pad//2),fill=(19,45,64,135))
    draw.text((x+pad-left,y+pad-top),BRAND,font=font,fill=(255,255,255,220))
    result = Image.alpha_composite(base, overlay)
    result.info.clear()
    return result

def watermark_file(source, destination):
    source, destination = Path(source), Path(destination)
    fmt = FORMATS[source.suffix.lower()]
    destination.parent.mkdir(parents=True, exist_ok=True)
    # Atomic replacement is safe even if source and destination are the same.
    temporary = destination.with_name(destination.name+".watermark-tmp")
    try:
        with Image.open(source) as im:
            animated = bool(getattr(im,"is_animated",False))
            loop = im.info.get("loop",0)
            frames, durations = [], []
            for frame in ImageSequence.Iterator(im):
                durations.append(frame.info.get("duration",100))
                marked = branded_frame(frame)
                if fmt=="JPEG":
                    rgb = Image.new("RGB", marked.size, "white")
                    rgb.paste(marked, mask=marked.getchannel("A"))
                    marked = rgb
                frames.append(marked)
                if not animated:
                    break
            options = {"format":fmt}
            if fmt=="JPEG":
                options.update(quality=90,optimize=True)
            elif fmt=="WEBP":
                options.update(quality=88,method=4)
            elif fmt=="AVIF":
                options.update(quality=85)
            if animated and fmt!="JPEG":
                options.update(save_all=True,append_images=frames[1:],
                               duration=durations,loop=loop)
                if fmt=="GIF":
                    options["disposal"]=2
            frames[0].save(temporary,**options)
        temporary.replace(destination)
    finally:
        temporary.unlink(missing_ok=True)

def watermark_directory(directory):
    directory = Path(directory)
    count = 0
    if directory.is_dir():
        for path in sorted(directory.rglob("*")):
            if path.is_file() and path.suffix.lower() in FORMATS:
                watermark_file(path,path)
                count += 1
    return count

if __name__ == "__main__":
    if len(sys.argv)==3:
        watermark_file(sys.argv[1],sys.argv[2])
    elif len(sys.argv)==2:
        print("Watermarked uploaded photos:",watermark_directory(sys.argv[1]))
    else:
        raise SystemExit("Usage: watermark_media.py DIRECTORY or SOURCE DESTINATION")
