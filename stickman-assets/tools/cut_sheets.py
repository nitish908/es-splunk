#!/usr/bin/env python3
"""Cut the stickman pose sheets in ../originals/<sheet>.png into one transparent PNG per pose.

Usage:  python3 tools/cut_sheets.py            (needs: pillow, numpy, scipy)
Adds a new sheet: copy it to originals/<name>.png and add a line to SHEETS below.
Writes: ../<name>/<prefix>_<index>[_<name>].png, ../manifest.json, ../originals/<name>_numbered.png, ../contact_<name>.png
Names come from ../names.json (optional).
"""
import json, os, math, shutil
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as ndi
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
# name, attach distance (px), min area of a character piece, rows, grid (cols,rows) or None
SHEETS=[("sheet1_basic",60,2500,3,None),
        ("sheet2_actions",50,2500,5,(7,5)),
        ("sheet3_poses",30,1200,7,(12,7))]
NAMES=json.load(open(f"{ROOT}/names.json")) if os.path.exists(f"{ROOT}/names.json") else {}
manifest=[]
def bdist(p,q):
    dx=max(p[0]-q[2],q[0]-p[2],0); dy=max(p[1]-q[3],q[1]-p[3],0); return math.hypot(dx,dy)
for name,attach,minarea,rows,grid in SHEETS:
    im=Image.open(f"{ROOT}/originals/{name}.png").convert("RGBA"); a=np.array(im); Hh,Ww=a.shape[:2]
    m=a[...,3]>20
    lab,n=ndi.label(ndi.binary_dilation(m,iterations=1))
    comps={i:[sl[1].start,sl[0].start,sl[1].stop,sl[0].stop,int((m&(lab==i)).sum())] for i,sl in enumerate(ndi.find_objects(lab),1)}
    def cellof(c):
        cols,rws=grid; return (min(rws-1,int((c[1]+c[3])/2/(Hh/rws))),min(cols-1,int((c[0]+c[2])/2/(Ww/cols))))
    big=[i for i,c in comps.items() if c[4]>=minarea]
    if grid:
        cell={}
        for i in big: cell.setdefault(cellof(comps[i]),[]).append(i)
        group={v[0]:list(v) for v in cell.values()}; bycell={k:v[0] for k,v in cell.items()}
    else:
        group={i:[i] for i in big}; bycell={}
    def gbox(j):
        mem=group[j]; return [min(comps[i][0] for i in mem),min(comps[i][1] for i in mem),max(comps[i][2] for i in mem),max(comps[i][3] for i in mem)]
    placed={i for g in group.values() for i in g}
    for i,c in comps.items():                      # small marks (hearts, sparks, bulbs) join their own grid cell first
        if i in placed or c[4]<60: continue
        cx=(c[0]+c[2])/2; cy=(c[1]+c[3])/2
        def key(j):
            b=gbox(j); return (round(bdist(c,b)/4),math.hypot(cx-(b[0]+b[2])/2,cy-(b[1]+b[3])/2))
        tgt=min(group,key=key)
        if bdist(c,gbox(tgt))>attach: continue
        group[tgt].append(i)
    items=[]
    for j,mem in group.items():
        b=gbox(j); items.append((b,np.isin(lab,mem)&m))
    items.sort(key=lambda t:(int(((t[0][1]+t[0][3])/2)/(Hh/rows)),t[0][0]))
    d=f"{ROOT}/{name}"; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    num=Image.new("RGB",(Ww,Hh),(255,255,255)); dr=ImageDraw.Draw(num); prefix=name.split("_")[0]
    for k,((x0,y0,x1,y1),mask) in enumerate(items):
        sub=np.zeros_like(a); sub[mask]=a[mask]
        spr=Image.fromarray(sub).crop((max(0,x0-6),max(0,y0-6),min(Ww,x1+6),min(Hh,y1+6)))
        bb=spr.getbbox(); spr=spr.crop(bb) if bb else spr
        nm=NAMES.get(name,{}).get(str(k)); fn=f"{prefix}_{k:02d}"+(f"_{nm}" if nm else "")+".png"
        spr.save(f"{d}/{fn}"); num.paste(spr,(max(0,x0-6)+(bb[0] if bb else 0),max(0,y0-6)+(bb[1] if bb else 0)),spr); dr.text((x0+2,y0+2),str(k),fill=(222,52,88))
        manifest.append({"file":f"{name}/{fn}","sheet":name,"index":k,"name":nm or f"pose_{k:02d}","width":spr.width,"height":spr.height})
    num.save(f"{ROOT}/originals/{name}_numbered.png")
    fs=sorted(os.listdir(d)); cols=7 if grid!=(12,7) else 12; cell_px=200 if cols==7 else 128
    rws=(len(fs)+cols-1)//cols; sheet=Image.new("RGB",(cols*cell_px,rws*(cell_px+22)),(255,255,255)); dr=ImageDraw.Draw(sheet)
    for k,f in enumerate(fs):
        p=Image.open(f"{d}/{f}"); s=min((cell_px-12)/p.width,(cell_px-12)/p.height); p=p.resize((max(1,int(p.width*s)),max(1,int(p.height*s))))
        x=(k%cols)*cell_px+(cell_px-p.width)//2; y=(k//cols)*(cell_px+22)+(cell_px-p.height)//2
        sheet.paste(p,(x,y),p); dr.text(((k%cols)*cell_px+4,(k//cols)*(cell_px+22)+cell_px+4),f[:-4][:26 if cols==7 else 20],fill=(222,52,88))
    sheet.save(f"{ROOT}/contact_{name}.png"); print(name,len(items))
json.dump(manifest,open(f"{ROOT}/manifest.json","w"),indent=1)
