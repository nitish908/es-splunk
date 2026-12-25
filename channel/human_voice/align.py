# word times from the finished recordings, placed on one track
import json, re, sys, difflib, subprocess, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
d=sys.argv[1]; L=json.load(open("lines.json")); GAP=[.75,.3,.45,1.75,1.6,1.6]; W=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=4)
n=lambda s:re.sub(r"[^a-z']","",s.lower()); t=.12; out=[]; segs=[]
for i,text in enumerate(L):
    x,sr=sf.read(f"{d}/{i}.wav"); x=x if x.ndim==1 else x[:,0]
    e=np.convolve(np.abs(x),np.ones(480)/480,"same"); on=np.where(e>.012)[0]; a=max(0,on[0]-int(.04*sr)); b=min(len(x),on[-1]+int(.09*sr)); x=x[a:b].astype(np.float32); m=int(len(x)*16000/sr)
    hy=[w for s in W.transcribe(np.interp(np.arange(m)*sr/16000,np.arange(len(x)),x).astype(np.float32),word_timestamps=True,initial_prompt=text)[0] for w in s.words]
    tk=text.split(); st=[None]*len(tk); en=[None]*len(tk)
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,[n(w) for w in tk],[n(h.word) for h in hy],autojunk=False).get_opcodes():
        if op=="equal" or (op=="replace" and i2-i1==j2-j1):
            for p,q in zip(range(i1,i2),range(j1,j2)): st[p],en[p]=hy[q].start,hy[q].end
    miss=[tk[p] for p in range(len(tk)) if st[p] is None]
    for p in range(len(tk)):
        if st[p] is None: st[p]=en[p-1] if p else 0; en[p]=next((s for s in st[p+1:] if s is not None),len(x)/sr)
    D=len(x)/sr; print(i,round(D,2),"unmatched:",miss)
    out.append({"text":text,"start":round(t,3),"speechEnd":round(t+D,3),"words":[{"w":w,"s":round(t+a_,3),"e":round(t+b_,3)} for w,a_,b_ in zip(tk,st,en)]}); segs.append((t,x,sr)); t+=D+GAP[i]
tot=round(t,2); sr=segs[0][2]; y=np.zeros(int(tot*sr)+sr,np.float32)
for s,x,_ in segs: k=int(s*sr); y[k:k+len(x)]+=x
sf.write("voice_raw.wav",y[:int(tot*sr)],sr); subprocess.run(["ffmpeg","-y","-loglevel","error","-i","voice_raw.wav","-af","highpass=f=65,equalizer=f=3500:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=2dB","-ar","48000","voice.wav"],check=True)
json.dump({"voice":"Chatterbox Turbo, male tone","total":tot,"lines":out},open("timing.json","w"),indent=1); print("total",tot); print([(w["w"],w["s"]) for l in out for w in l["words"]][:26])
