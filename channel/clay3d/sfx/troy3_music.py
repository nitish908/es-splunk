# usage: python troy3_music.py <timeline.ts> <out.wav>   (needs numpy)
# Cinematic ancient-world score for the Trojan Horse Short: D Phrygian drone, wooden flute, frame drum that speeds up,
# rising string cluster during the reveal, war drums and brass at the gates, resolving chord at the end.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); t=np.arange(N)/SR; out=np.zeros(N); rng=np.random.default_rng(7)
def cue(i,w):
    h=[x for x in tl["words"][i] if x["w"]==w]; return h[0]["a"] if h else None
def add(at,sig,g=1.0):
    i=int(at*SR); j=min(N,i+len(sig))
    if 0<=i<N: out[i:j]+=g*sig[:j-i]
def env_between(a,b,lo,hi,curve=1.0):          # amplitude envelope that moves lo -> hi between times a and b
    x=np.clip((t-a)/max(1e-6,b-a),0,1)**curve; return lo+(hi-lo)*x
def lp(x,k):
    c=np.cumsum(x); y=np.zeros_like(x); y[k:]=(c[k:]-c[:-k])/k; return y
def tone(f,d,harm=(1,0.5,0.3,0.15),vib=0.0,vf=5.0,atk=0.05,rel=0.2):
    tt=np.arange(int(d*SR))/SR; ph=2*np.pi*f*tt+vib*np.sin(2*np.pi*vf*tt)
    x=sum(a*np.sin(ph*(k+1)) for k,a in enumerate(harm))
    e=np.clip(tt/atk,0,1)*np.clip((d-tt)/rel,0,1); return x*e
def flute(f,d):
    tt=np.arange(int(d*SR))/SR
    x=tone(f,d,(1,0.25,0.08),vib=0.9,vf=5.2,atk=0.12,rel=0.3)
    br=lp(rng.standard_normal(len(tt)),6)*0.5*np.clip(tt/0.1,0,1)*np.clip((d-tt)/0.3,0,1)
    return (x+0.12*br)
def drum(f=72,d=0.55,g=1.0):
    tt=np.arange(int(d*SR))/SR
    return g*(np.sin(2*np.pi*(f*(1+0.7*np.exp(-tt*22)))*tt)*np.exp(-tt*8)+0.25*lp(rng.standard_normal(len(tt)),5)*np.exp(-tt*35)*3)
def brass(f,d):
    tt=np.arange(int(d*SR))/SR
    x=sum((1/k)*np.sin(2*np.pi*f*k*tt) for k in range(1,9))
    return x*np.clip(tt/0.25,0,1)*np.clip((d-tt)/0.4,0,1)
D2,A2,D3,Eb3,F3,G3,A3,Bb3,C4,D4,Eb4,F4,G4,A4,Bb4=73.42,110.0,146.83,155.56,174.61,196.0,220.0,233.08,261.63,293.66,311.13,349.23,392.0,440.0,466.16
# --- drone: always there, swells toward the reveal and the attack
drone=(np.sin(2*np.pi*D2*t)+0.6*np.sin(2*np.pi*A2*t)+0.4*np.sin(2*np.pi*D3*t)+0.25*np.sin(2*np.pi*D2*2.01*t))*(0.8+0.2*np.sin(2*np.pi*0.11*t))
amp=env_between(0,ST[7],0.10,0.16)
amp=np.where(t>=ST[7],env_between(ST[7],ST[9],0.16,0.30),amp); amp=np.where(t>=ST[10],env_between(ST[10],ST[11],0.30,0.42),amp)
amp=np.where(t>=ST[11]+3.5,env_between(ST[11]+3.5,TOT,0.42,0.12),amp)
out+=drone*amp*np.clip(t/1.2,0,1)
# --- warm string-like pad in the mid register (audible on phone speakers): D minor, fades in slowly over the opening
def padtone(f,d,atk=1.6,rel=1.4):
    tt=np.arange(int(d*SR))/SR
    x=sum((1/k)*np.sin(2*np.pi*f*k*tt+0.4*np.sin(2*np.pi*(0.18+0.02*k)*tt)) for k in range(1,7))
    return x*np.clip(tt/atk,0,1)**2*np.clip((d-tt)/rel,0,1)
for f in (D3,A3,D4,F4): add(0.0,padtone(f,ST[1]+1.5,atk=2.2),0.045)
for f in (D3,A3,D4): add(ST[1],padtone(f,ST[3]-ST[1],atk=1.0),0.025)
# --- wooden flute phrases (mystery): hook and acts 1-3, returns at the finale
def phrase(t0,notes,g=0.11):
    x=t0
    for f,d in notes: add(x,flute(f,d),g); x+=d*0.92
phrase(1.0,[(D4,1.3),(Eb4,0.9),(F4,0.9),(Eb4,0.7),(D4,1.2)],0.09)
phrase(ST[2]+0.2,[(A3,0.8),(Bb3,0.6),(A3,0.6),(G3,0.7),(A3,1.2)])
phrase(ST[4]+0.1,[(D4,0.7),(F4,0.7),(Eb4,0.7),(D4,1.0)])
phrase(ST[11]+3.6,[(A4,1.0),(G4,0.8),(F4,0.8),(Eb4,0.9),(D4,2.0)])
# --- frame drum: heartbeat that accelerates from the discovery to the attack
def pulse(a,b,bpm0,bpm1,g,pat=(1,0.0)):
    x=a; 
    while x<b:
        bpm=bpm0+(bpm1-bpm0)*(x-a)/(b-a); add(x,drum(70,0.5,1.0),g)
        if pat[1]: add(x+60/bpm*0.28,drum(82,0.4,1.0),g*pat[1])
        x+=60/bpm
pulse(ST[1],ST[3],70,78,0.22); pulse(ST[3],ST[6],78,88,0.26,(1,0.5)); pulse(ST[6]+2.0,ST[7],88,92,0.22)
pulse(ST[7],ST[9],54,78,0.38,(1,0.7)); pulse(ST[9],ST[10],82,110,0.5,(1,0.8)); pulse(ST[10],ST[11],120,144,0.55,(1,1.0)); pulse(ST[11],ST[11]+3.6,96,96,0.5,(1,0.8))
# --- rising string cluster: hollow -> hatch -> climb out (the suspense riser)
a,b=ST[8],ST[10]
cl=sum(np.sin(2*np.pi*(f*(1+0.06*np.clip((t-a)/(b-a),0,1)))*t+0.8*np.sin(2*np.pi*5*t)) for f in (D3*2,Eb3*2,Bb3*2,G3*2*1.0594))
out+=cl*np.where((t>=a)&(t<b),env_between(a,b,0.0,0.07,1.6),0)
# --- opening: one soft, round drum hit (not sub-bass only), well after the fade-in has started
def softdrum(d=1.1):
    tt=np.arange(int(d*SR))/SR
    body=np.sin(2*np.pi*(95*(1+0.5*np.exp(-tt*18)))*tt)*np.exp(-tt*5.5)
    skin=np.sin(2*np.pi*190*tt)*np.exp(-tt*9)*0.45+0.18*lp(rng.standard_normal(len(tt)),8)*np.exp(-tt*28)*3
    return (body+skin)*np.clip(tt/0.012,0,1)
add(0.45,softdrum(),0.42)
# --- stings on key words
for w_,i,g in (("hollow",8,0.6),("hatch",9,0.7)):
    c=cue(i,w_)
    if c: add(c-0.1,drum(48,1.0,1.0),g)
c=cue(8,"hidden"); 
if c: add(c-0.1,tone(D3,1.6,(1,0.7,0.5),atk=0.4,rel=0.8),0.12)
# --- the gates: brass call and battle drums
c=cue(10,"army")
if c: add(c-0.4,brass(D3,1.8),0.16); add(c+0.9,brass(A2*2/2*1.0,1.4),0.12)
# --- finale: choir-like minor chord that resolves, plus one last hit at the end
c=ST[11]
for f in (D3,F3,A3,D4):
    d=TOT-c+0.5; add(c+0.2,tone(f,d,(1,0.35,0.15),vib=1.0,vf=4.6,atk=1.2,rel=1.6),0.07)
w_=cue(11,"wrong")
if w_: add(w_-0.05,drum(50,1.2,1.0),0.9)
out*=np.clip(t/0.5,0,1)**1.5
out=np.tanh(out*1.0)*0.9
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("music ok")
