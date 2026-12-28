# speeds every line up 1.12x, places the lines on one track, writes voice.wav and timing.json
import json,subprocess,wave,re
import numpy as np
from concurrent.futures import ThreadPoolExecutor as P
L=json.load(open("lines.json")); K=json.load(open("keys.json")); R=48000
def dec(i): return np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f"s{i}.mp3","-af","atempo=1.12","-ar",str(R),"-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)
A=list(P(4).map(dec,range(len(L)))); t=.35; out=[]; bad=[]
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
for i,x in enumerate(L):
    k=x.split(); w=[]
    for a,s,e in json.load(open(f"raw{i}.json")):
        p=[q for q in re.split(r"[\s]+",a) if n(q)]; st=(e-s)/max(1,len(p)); w+=[(q,s+j*st,s+(j+1)*st) for j,q in enumerate(p)]
    if len(w)!=len(k): bad.append((i,len(w),len(k),[q for q,_,_ in w])); continue
    ws=[{"w":q,"s":round(t+a/1.12,3),"e":round(t+b/1.12,3)} for q,(_,a,b) in zip(k,w)]
    nx=L[i+1] if i+1<len(L) else ""
    g=1.15 if re.match(r"Sign (one|two|three|four|five|six|seven)\.",nx) or nx.startswith(("So, how many signs did you count? If","But before you count","Now let's lock")) else .75 if x.startswith("Sign ") or nx.startswith("Clue") or re.match(r"(One|Two|Three|Four|Five)\. ",nx) else 1.1 if nx.startswith(("And Stick?","Hi, Mom")) else 1.5 if x=="Hi, Mom." else .5
    out.append({"k":K[i],"text":x,"start":round(t,3),"speechEnd":ws[-1]["e"],"words":ws}); t=ws[-1]["e"]+g
if bad: print(bad); raise SystemExit(1)
tot=round(t+1.6,2); m=np.zeros(int(tot*R)+R)
for i,l in enumerate(out): p=int(l["start"]*R); m[p:p+len(A[i])]+=A[i]
m=m[:int(tot*R)]; w=wave.open("voice.wav","wb"); w.setparams((1,2,R,0,"NONE","")); w.writeframes((np.clip(m,-1,1)*32000).astype("<i2").tobytes()); w.close()
json.dump({"voice":"en-US-AndrewMultilingualNeural","total":tot,"lines":out},open("timing.json","w")); print("total",tot)
