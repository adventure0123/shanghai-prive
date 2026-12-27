import tempfile
from pathlib import Path
from PIL import Image
from watermark_media import watermark_file, watermark_directory

with tempfile.TemporaryDirectory() as td:
    root=Path(td)
    src=root/"source"
    out=root/"dist"
    src.mkdir();out.mkdir()
    im=Image.new("RGB",(640,480),(80,140,180))
    im.save(src/"original.jpg",quality=95)
    before=(src/"original.jpg").read_bytes()
    watermark_file(src/"original.jpg",out/"original.jpg")
    assert (src/"original.jpg").read_bytes()==before
    with Image.open(out/"original.jpg") as marked:
        assert marked.size==(640,480)
        assert marked.getpixel((600,445))!=im.getpixel((600,445))
    a=Image.new("RGBA",(320,240),(20,100,140,255))
    b=Image.new("RGBA",(320,240),(150,80,40,255))
    a.save(out/"motion.gif",save_all=True,append_images=[b],duration=[100,200],loop=0)
    (out/"logo.svg").write_text("<svg/>")
    assert watermark_directory(out)==2
    with Image.open(out/"motion.gif") as marked:
        assert marked.n_frames==2
        assert marked.size==(320,240)
    assert (out/"logo.svg").read_text()=="<svg/>"
    for ext in ["png","webp","avif"]:
        a.save(src/("test."+ext))
        watermark_file(src/("test."+ext),out/("test."+ext))
        with Image.open(out/("test."+ext)) as marked:
            assert marked.size==(320,240)
    print("Watermark rendering, source preservation, animated GIF, raster formats and SVG exclusion passed")
