# a caption or label that dips on 1-3 frames while both sides have it = a paint fault: copy the neighbour's layer
import numpy as np,shutil
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
def f(i):
    a=np.asarray(Image.open(f"layer/element-{i:04d}.png").convert("RGBA").getchannel("A").reduce(4)); return (a[350:420]>200).sum(),(a[40:175]>200).sum()
with P(4) as p: r=np.array(list(p.map(f,range(1045)))).astype(float)
fix=[]; i=1
while i<1044:
    done=False
    for n in (1,2,3):
        if i+n>1044: break
        for c in (0,1):
            lo=min(r[i-1,c],r[i+n,c])
            if lo>300 and (r[i:i+n,c]<0.55*lo).all():
                for j in range(i,i+n): shutil.copy(f"layer/element-{i-1:04d}.png",f"layer/element-{j:04d}.png"); r[j]=r[i-1]; fix.append(j)
                done=True; break
        if done: break
    i+=1
print("healed",fix)
