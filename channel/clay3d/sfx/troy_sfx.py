# usage: python troy_sfx.py <timeline.ts> <out.wav>   (needs numpy)
# Dry, short effects only (no long ringing tails), so nothing sounds like an echo under the voice.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); out=np.zeros(N); rng=np.random.default_rng(5)
def cue(sc,w,occ=0):
    h=[x for x in tl["words"][sc+1] if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
def add(at,sig,g=1.0):
    if at is None: return
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=g*sig[:j-i]
def lp_noise(n,k):
    x=rng.standard_normal(n+k); c=np.cumsum(x); return (c[k:]-c[:-k])[:n]/k**0.5/3
def fade(sig,a=0.004,b=0.02):
    n=len(sig); x=sig.copy(); na=max(1,int(a*SR)); nb=max(1,int(b*SR)); x[:na]*=np.linspace(0,1,na); x[-nb:]*=np.linspace(1,0,nb); return x
def boom(d=0.8,f0=95,f1=42,k=7):
    tt=np.arange(int(d*SR))/SR; return fade(np.sin(2*np.pi*(f1*tt+(f0-f1)*(1-np.exp(-tt*6))/6))*np.exp(-tt*k))
def thud(g=1.0):
    tt=np.arange(int(0.14*SR))/SR; return fade(g*(np.sin(2*np.pi*120*tt)*np.exp(-tt*38)+0.6*lp_noise(len(tt),10)*np.exp(-tt*45)))
def knock(f=700):   # wood tap: very short, quick decay
    tt=np.arange(int(0.07*SR))/SR; return fade((np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*1.9*tt))*np.exp(-tt*70))
def tick(f=1800):
    tt=np.arange(int(0.04*SR))/SR; return fade(np.sin(2*np.pi*f*tt)*np.exp(-tt*120))
def swell(d,g):
    n=int(d*SR); return fade(lp_noise(n,28)*np.hanning(n)*g,0.01,0.05)
hw=tl["words"][0]
def hc(w): return [x["a"] for x in hw if x["w"]==w][0]
# hook: one impact, a riser, an impact on "exist"
add(0.0,boom(1.0,110,38,5),0.8); add(0.05,swell(1.2,2.4),0.35); add(hc("ended")-0.05,boom(0.7,100,45,8),0.5); add(hc("exist")-0.05,boom(0.9,90,32,6),0.75)
# scene 1: soldiers march; rocks hit shields (short taps, no ring)
for k in (0.3,0.7,1.1,1.5,1.9,2.3): add(ST[1]+k,thud(),0.22)
b=cue(0,"break")
for k in range(4): add((b or ST[1])+0.12*k,knock(1300+120*k),0.22)
# scene 2: hammering
h0=cue(1,"built") or ST[2]
for k in np.arange(0,3.4,0.42): add(h0+k,knock(520+80*(int(k/0.42)%3)),0.28)
# scene 3: cheer
add(cue(2,"victory"),swell(1.2,3.0),0.22)
add(cue(3,"begged"),thud(1.2),0.3)
# scene 5: cart rolling
for k in np.arange(0,3.0,0.6): add(ST[5]+0.3+k,thud(0.9),0.18)
add(cue(4,"celebrated"),swell(2.2,2.4),0.18)
# scene 6: hatch
add(cue(5,"hollow"),boom(0.9,80,34,6),0.6)
# scene 7: rope, gate creak (short), army
for k in (0.0,0.5,1.0): add((cue(6,"climbed") or ST[7])+k,thud(0.8),0.16)
n=int(1.0*SR); creak=lp_noise(n,60)*np.sin(2*np.pi*(90+50*np.linspace(0,1,n))*np.arange(n)/SR)*np.hanning(n)*7; add(cue(6,"opened"),creak,0.35)
for k in np.arange(0.5,2.5,0.28): add((cue(6,"opened") or ST[7])+k,thud(0.8),0.14)
# scene 8: fire crackle, sparse dry ticks
a8,b8=ST[8],ST[9]
for tt in np.sort(rng.uniform(a8+0.3,b8-0.2,26)): add(tt,tick(900+rng.random()*1800),0.12*rng.random()+0.05)
add(cue(8,"no"),boom(0.6,100,50,9),0.4)
# a gentle low drone, kept very quiet
t=np.arange(N)/SR
out+=0.03*(np.sin(2*np.pi*65*t)+0.5*np.sin(2*np.pi*97*t))*np.clip(t/3,0,1)*np.clip((TOT+0.4-t)/3,0,1)
out=np.tanh(out*1.1)*0.8
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("ok")
