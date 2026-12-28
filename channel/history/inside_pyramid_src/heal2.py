import numpy as np,shutil,json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
N=929; L=json.load(open("timing.json"))["lines"][:-1]; fn=lambda i:f"layer/element-{i:03d}.png"
def f(i): a=np.asarray(Image.open(fn(i)).convert("RGBA").getchannel("A").reduce(4)); return (a[350:420]>200).sum()
with P(4) as p: r=np.array(list(p.map(f,range(N)))).astype(float)
inline=lambda i:any(l["start"]-.03<=i/24<l["speechEnd"]+.2 for l in L)
bad=[]
for i in range(1,N-1):
    if inline(i) and (r[i]<300 or r[i]<.55*min(r[i-1],r[i+1])): shutil.copy(fn(i-1),fn(i)); r[i]=r[i-1]; bad.append(i)
print("healed",bad); print("still empty in speech",[i for i in range(N) if inline(i) and r[i]<300])
