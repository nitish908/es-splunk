# usage: python troy_sfx.py <timeline.ts> <out.wav>   (needs numpy)
import numpy as np, wave, json
SR=44100
import sys
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); t=np.arange(N)/SR; out=np.zeros(N); rng=np.random.default_rng(5)
def cue(sc,w,occ=0):
    h=[x for x in tl["words"][sc+1] if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
def add(at,sig,g=1.0):
    if at is None: return
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=g*sig[:j-i]
def noise_lp(n,k):
    x=rng.standard_normal(n+k); c=np.cumsum(x); return (c[k:]-c[:-k])[:n]/k**0.5/3
def boom(d=0.9,f0=100,f1=38): tt=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(f1*tt+(f0-f1)*(1-np.exp(-tt*6))/6))*np.exp(-tt*4.5)
def clang(f=900): tt=np.arange(int(0.5*SR))/SR; return (np.sin(2*np.pi*f*tt)+0.6*np.sin(2*np.pi*f*2.76*tt)+0.4*np.sin(2*np.pi*f*5.4*tt))*np.exp(-tt*9)
def thud(): tt=np.arange(int(0.18*SR))/SR; return np.sin(2*np.pi*140*tt)*np.exp(-tt*30)+noise_lp(len(tt),8)*np.exp(-tt*40)
hw=tl["words"][0]
def hc(w): return [x["a"] for x in hw if x["w"]==w][0]
add(0.0,boom(1.6,120,30),0.9)
n=int(1.3*SR); add(0.05,noise_lp(n,25)*np.linspace(0,1,n)**2*3,0.5)
for k in (0.9,1.2,1.5): add(k,boom(0.35,90,50),0.35)
add(hc("ended")-0.05,boom(1.0,110,40),0.6); add(hc("exist")-0.05,boom(1.4,90,28),0.8)
for k in (3.6,3.9): add(k,clang(500),0.2)
dr=(0.5*np.sin(2*np.pi*65*t)+0.3*np.sin(2*np.pi*97*t)+0.25*np.sin(2*np.pi*130*t))*(0.7+0.3*np.sin(2*np.pi*0.1*t))
out+=0.06*dr*np.clip(t/3,0,1)*np.clip((TOT+0.4-t)/3,0,1)
for i in range(1,11): add(ST[i],boom(),0.35)
for k in (0.3,0.6,0.9,1.2,1.5,1.8,2.1): add(ST[1]+k,thud(),0.25)        # marching
add(cue(0,"break"),boom(1.2,90,40),0.6); 
for k in range(5): add((cue(0,"break") or 0)+0.15*k,clang(700+90*k),0.25)   # rocks on shields
for k in np.arange(0,4.0,0.33): add((cue(1,"built") or ST[2])+k,clang(500+60*(int(k*3)%3)),0.18)   # hammering
add(cue(2,"victory"),noise_lp(int(1.4*SR),30)*np.hanning(int(1.4*SR))*3,0.5)                         # cheer
add(cue(3,"begged"),boom(0.5,120,60),0.3)
for k in np.arange(0,3.0,0.5): add(ST[5]+0.3+k,thud(),0.2)  # cart rolling
add(cue(4,"celebrated"),noise_lp(int(2.5*SR),25)*np.hanning(int(2.5*SR))*2.5,0.35)
add(cue(5,"hollow"),boom(1.4,70,32),0.7)
for k in (0.0,0.5,1.0): add((cue(6,"climbed") or ST[7])+k,thud(),0.2)
add(cue(6,"opened"),(lambda n:(noise_lp(n,120)*np.sin(2*np.pi*(80+60*np.linspace(0,1,n))*np.arange(n)/SR)*np.hanning(n)*8))(int(1.4*SR)),0.5)  # gate creak
a,b=ST[8],ST[9]; n=int((b-a)*SR); crack=noise_lp(n,6)*(rng.random(n)>0.9985)*40
out[int(a*SR):int(a*SR)+n]+=0.15*noise_lp(n,40)*np.clip(np.arange(n)/SR/0.6,0,1)+0.1*np.convolve(crack,np.ones(30)/30,"same")
add(cue(8,"no"),boom(0.8,110,50),0.5)
for f in (196,246.9,293.7):
    d=np.arange(int(5*SR))/SR; add(ST[10]-0.2,np.sin(2*np.pi*f*d)*np.clip(d/1.5,0,1)*np.clip((5-d)/1.5,0,1),0.05)
out=np.tanh(out*1.2)*0.8
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("ok")
