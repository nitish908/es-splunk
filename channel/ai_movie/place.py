# speeds each recorded line up 1.12x, places the lines on one track, writes voice.wav and timing.json
import json,subprocess
L=json.load(open("lines.json")); G=[.35,.3,.95,.3,.35,.75,1.5]; t=.1; out=[]
for i,x in enumerate(L):
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"s{i}.mp3","-af","atempo=1.12","-ar","48000",f"q{i}.wav"],check=True)
    k=x.split(); w=[]
    for a,s,e in json.load(open(f"raw{i}.json")):
        p=a.split(); st=(e-s)/len(p); w+=[(s+j*st,s+(j+1)*st) for j in range(len(p))]
    assert len(w)==len(k),(i,len(w),len(k))
    ws=[{"w":q,"s":round(t+a/1.12,3),"e":round(t+b/1.12,3)} for q,(a,b) in zip(k,w)]
    out.append({"text":x,"start":round(t,3),"speechEnd":ws[-1]["e"],"words":ws}); t=ws[-1]["e"]+G[i]
tot=round(t,2); json.dump({"voice":"en-US-AndrewMultilingualNeural","total":tot,"lines":out},open("timing.json","w"),indent=1)
a=["ffmpeg","-y","-loglevel","error"]; f=[]
for i,l in enumerate(out): a+=["-i",f"q{i}.wav"]; f.append(f"[{i}:a]adelay={int(l['start']*1000)}:all=1[a{i}]")
f.append("".join(f"[a{i}]" for i in range(len(out)))+f"amix=inputs={len(out)}:normalize=0,apad,atrim=0:{tot}[m]"); subprocess.run(a+["-filter_complex",";".join(f),"-map","[m]","voice.wav"],check=True); print(tot)
