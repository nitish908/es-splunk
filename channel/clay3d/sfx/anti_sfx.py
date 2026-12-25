# usage: python anti_sfx.py <timeline.ts> <out.wav>   (needs numpy)
# Foley + ambience for the Antikythera video: dry, short sounds, ducked under the narrator by the pipeline.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); out=np.zeros(N); rng=np.random.default_rng(33)
def cue(sc,w,occ=0):
    ws=tl["words"][sc+1] if sc>=0 else tl["words"][0]
    h=[x for x in ws if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
def add(at,sig,g=1.0):
    if at is None or at<0: return
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=g*sig[:j-i]
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    m=np.clip((f-lo)/(lo*0.3+1),0,1)*np.clip((hi-f)/(hi*0.3+1),0,1); return np.fft.irfft(X*m,len(x))
def noise(n): return rng.standard_normal(n)
def fade(x,a=0.003,b=0.02):
    x=x.copy(); na=max(1,int(a*SR)); nb=max(1,int(b*SR)); x[:na]*=np.linspace(0,1,na); x[-nb:]*=np.linspace(1,0,nb); return x
def tt(d): return np.arange(int(d*SR))/SR
def drum(f=75,d=0.5):
    t=tt(d); return fade(np.sin(2*np.pi*(f*(1+0.6*np.exp(-t*25)))*t)*np.exp(-t*9)+0.3*bp(noise(len(t)),200,900)*np.exp(-t*40)*3,0.002,0.05)
def whoosh(d=0.35):
    n=int(d*SR); return fade(bp(noise(n),500,5000)*np.hanning(n)**1.5*4,0.01,0.05)
def swell(d,lo,hi,g):
    n=int(d*SR); return fade(bp(noise(n),lo,hi)*np.hanning(n)*g*5,0.01,0.05)
def tick(f=1800,g=1.0):
    t=tt(0.04); return fade(g*np.sin(2*np.pi*f*t)*np.exp(-t*120))
def clack(g=1.0):                     # small bronze gear click
    t=tt(0.05); return fade(g*(np.sin(2*np.pi*2600*t)*np.exp(-t*140)+0.5*bp(noise(len(t)),1500,6000)*np.exp(-t*120)*3))
def bell(f,d=0.45):
    t=tt(d); return fade((np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*8),0.002,0.05)
def thud(g=1.0):
    t=tt(0.14); return fade(g*(np.sin(2*np.pi*110*t)*np.exp(-t*36)+0.6*bp(noise(len(t)),60,500)*np.exp(-t*45)*3))
def tock(f=520):
    t=tt(0.09); return fade(np.sin(2*np.pi*(f*(1-0.3*t/0.09))*t)*np.exp(-t*55)+0.4*bp(noise(len(t)),600,3000)*np.exp(-t*80)*3)
def thunder(d=1.6):
    n=int(d*SR); return fade(bp(noise(n),30,220)*np.exp(-np.arange(n)/SR*2.2)*14,0.005,0.2)
def crack(g=1.0):
    n=int(0.25*SR); return fade(g*bp(noise(n),800,7000)*np.exp(-np.arange(n)/SR*18)*4,0.001,0.05)
def bed(a,b,kind,g):
    n=int((b-a)*SR)
    if n<10: return
    t=np.arange(n)/SR; env=np.clip(t/0.6,0,1)*np.clip(((b-a)-t)/0.6,0,1)
    if kind=="sea":    x=bp(noise(n),60,900)*(0.5+0.5*np.sin(2*np.pi*0.17*t+1)**2)*3
    elif kind=="under":x=bp(noise(n),40,260)*3*(0.7+0.3*np.sin(2*np.pi*0.3*t))
    elif kind=="wind": x=bp(noise(n),120,1100)*(0.6+0.4*np.sin(2*np.pi*0.22*t))*2.5
    elif kind=="room": x=bp(noise(n),60,300)*1.2
    else: x=np.zeros(n)
    add(a,x*env*g)
def steps(t0,t1,omega,offs,g=0.5,low=False):
    for k in offs:
        m=np.ceil((omega*t0+k)/np.pi)
        while (m*np.pi-k)/omega<=t1:
            ts=(m*np.pi-k)/omega; add(ts,thud(g*(1.4 if low else 0.8)) if low else thud(g*0.7)); m+=1
for i in range(1,len(ST)-1): add(ST[i]-0.12,whoosh(0.3),0.14)
# 0 hook: impact, riser, hits on the title words
add(0.0,drum(58,0.9),0.9); add(0.05,swell(1.6,300,4000,0.35),0.5)
for w_,v in (("machine",0.4),("could",0.4),("future",0.8)):
    add((cue(-1,w_) or 1)-0.05,drum(60 if w_!="future" else 48,0.7),v)
for k in np.arange(0.1,2.0,0.13): add(k,clack(0.3+0.4*k/2),0.15)
# 1 workshop
bed(ST[1],ST[2],"room",0.04)
b=cue(0,"built") or ST[1]+3
for k in np.arange(0,2.2,0.38): add(b+k,tock(480+60*(int(k/0.38)%3)),0.22)
for k in np.arange(0.2,ST[2]-ST[1],0.28): add(ST[1]+k,clack(0.5),0.08)
pl=cue(0,"planets") or ST[1]+6
for i,f in enumerate((784,988,1175,1397)): add(pl+0.08*i,bell(f),0.16)
# 2 storm
bed(ST[2],ST[3],"sea",0.06)
n_=cue(1,"nobody") or ST[2]+0.4
add(n_,thunder(),0.6); add(n_,crack(1.0),0.4); add(n_+0.9,thunder(1.4),0.4); add(n_+1.0,crack(0.8),0.3)
add(cue(1,"knew"),swell(1.6,80,900,0.5),0.3)
# 3 diver: underwater bed, heavy steps, bubbles, discovery sting
bed(ST[3],ST[4],"under",0.07)
steps(ST[3]+0.3,ST[3]+3.4,4.2,[0],0.6,True)
for tt_ in np.sort(rng.uniform(ST[3],ST[4],24)): add(tt_,(lambda t:fade(np.sin(2*np.pi*(400+rng.random()*700)*t)*np.exp(-t*50)))(tt(0.08)),0.06)
d_=cue(2,"discovered") or ST[3]+3; add(d_-0.1,swell(0.8,150,2000,0.5),0.25); add(d_,bell(659),0.2)
# 4 lump: metallic scrape + grab
bed(ST[4],ST[5],"under",0.06)
m_=cue(3,"metal") or ST[4]+2
add(m_-0.7,swell(0.7,600,4000,0.4),0.15); add(m_-0.05,thud(1.2),0.3); add(m_,clack(1.0),0.3)
# 5 lab: lamp hum, paper, gasp on "incredible"
bed(ST[5],ST[6],"room",0.05)
for k in np.arange(0.6,ST[6]-ST[5]-0.5,0.7): add(ST[5]+k,tick(900+rng.random()*600,0.6),0.06)
i_=cue(4,"incredible") or ST[5]+4
add(i_-0.1,swell(0.5,500,3000,0.5),0.3); add(i_,drum(60,0.7),0.55)
# 6 gears burst out word by word
for w_ in ("dozens","tiny","bronze","gears"):
    t0=cue(5,w_)
    if t0: add(t0,thud(1.1),0.35); add(t0,clack(1.0),0.3); add(t0,bell(1318+rng.random()*300),0.15)
h_=cue(5,"hidden") or ST[6]+0.2; add(h_,swell(0.9,100,1500,0.5),0.25)
for k in np.arange(0.3,ST[8]-ST[7],0.22): add(ST[7]+k,clack(0.6),0.07)
# 7 mechanism: ticks accelerate on "calculate", eclipse hush on "events"
c_=cue(6,"calculate") or ST[8]+4; e_=cue(6,"events") or ST[8]+9
k=0.0
while c_+k<ST[8]: add(c_+k,clack(0.7),0.1); k+=max(0.07,0.22-0.1*k)
add(e_-0.2,swell(1.8,80,900,0.6),0.35); add(e_+1.4,bell(523),0.2); add(e_+1.5,bell(784),0.2)
add(cue(6,"mechanism"),drum(62,0.6),0.35)
# 8 craftsman and scientist: heartbeat, then pride
add(cue(7,"think"),drum(60,0.6),0.4)
for k in np.arange(0.8,ST[9]-ST[8]-0.3,0.95): add(ST[8]+k,drum(62,0.3),0.15)
cp_=cue(7,"computers") or ST[8]+5; add(cp_,bell(1046),0.2); add(cp_+0.1,bell(1318),0.15)
# 9 mystery: low drone, drum pulses
bed(ST[9],ST[10],"wind",0.05)
for k in np.arange(0.4,ST[10]-ST[9]-0.3,0.9): add(ST[9]+k,drum(55,0.4),0.28)
add(cue(8,"who"),drum(48,0.9),0.7); add(cue(8,"who"),swell(0.6,200,3000,0.5),0.25)
# 10 lost: sand slides, dust
bed(ST[10],ST[11],"wind",0.05)
l_=cue(9,"lost") or ST[10]+3; add(l_-0.2,swell(1.4,200,2500,0.5),0.3); add(l_,drum(50,1.0),0.6)
# 11 ending: handshake chime
f_=cue(10,"first") or TOT-3
for kk,f in enumerate((523.3,659.3,784.0,1046.5)): add(f_+0.1*kk,bell(f,0.7),0.2)
bed(ST[-1],TOT,"wind",0.03)
out=np.tanh(out*1.1)*0.85
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("ok")
