"""Reproduce _data/figure_bounds.json from the public files without altering them.

Run from repo root with Pillow, NumPy, SciPy and PyMuPDF. Candidate is a
near-white edge flood. Strict includes every non-white pixel composited on
white. View adds five pixels of breathing room. SVG rasterization is diagnostic
only: the view always keeps the complete vector. All rectangles use x,y,w,h.
"""
from pathlib import Path
import hashlib, json
from PIL import Image
import numpy as np
from scipy.ndimage import binary_propagation

def pixels(f):
    if f.suffix == '.svg':
        import fitz
        with fitz.open(str(f)) as doc:
            page = doc[0]
            pix = page.get_pixmap(matrix=fitz.Matrix(1587/page.rect.width,892/page.rect.height),alpha=False)
            return np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height,pix.width,3)
    with Image.open(f) as im:
        rgba = im.convert('RGBA')
        white = Image.new('RGB', im.size, 'white')
        white.paste(rgba, mask=rgba.getchannel('A'))
        return np.asarray(white)

def analyze(f):
    rgb=pixels(f)
    h,w=rgb.shape[:2]
    low=rgb.min(axis=2)
    seed=np.zeros((h,w),bool)
    seed[[0,-1],:]=seed[:,[0,-1]]=True
    def bounds(t):
        background=low>=t
        outside=binary_propagation(seed & background,mask=background)
        y,x=np.where(~outside)
        a,b,c,d=map(int,(x.min(),y.min(),x.max()+1,y.max()+1))
        return [a,b,c-a,d-b]
    strict=bounds(255)
    soft=bounds(246)
    x,y,cw,ch=strict
    l,t=max(0,x-5),max(0,y-5)
    r,b=min(w,x+cw+5),min(h,y+ch+5)
    if f.suffix=='.svg':
        l,t,r,b=0,0,w,h
    assert not np.any(low[:t]<255) and not np.any(low[b:]<255) and not np.any(low[:,:l]<255) and not np.any(low[:,r:]<255)
    return dict(file=f.name,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),source=[w,h],
                candidate=soft,strict=strict,view=[l,t,r-l,b-t],
                margin_pct=round(100*(1-cw*ch/(w*h)),2),removed_nonwhite=0)
if __name__=='__main__':
    files=sorted(f for f in Path('assets/academic/papers').iterdir() if f.suffix in {'.png','.webp','.svg'})
    result={'/'+f.as_posix():analyze(f) for f in files}
    print('{'+',\n '.join(json.dumps(k)+': '+json.dumps(v) for k,v in result.items())+'}')
