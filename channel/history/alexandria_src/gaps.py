# caption band: list every stretch with no caption, next to the pauses between spoken lines
import numpy as np,json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
def f(i):
    a=np.asarray(Image.open(f"layer/element-{i:04d}.png").convert("RGBA").getchannel("A").reduce(4)); return (a[350:420]>200).sum(),(a[40:175]>100).sum()
r=np.array(list(P(4).map(f,range(1045))))
def runs(b):
    o=[];s=None
    for i,x in enumerate(list(b)+[False]):
        if x and s is None:s=i
        if not x and s is not None:o.append((round(s/24,2),round(i/24,2)));s=None
    return o
print("no caption:",runs(r[:,0]<300)); print("label on:",runs(r[:,1]>300))
print("speech:",[(l["start"],l["speechEnd"]) for l in json.load(open("timing.json"))["lines"]])
