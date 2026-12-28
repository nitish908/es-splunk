"""our own effects: goose honks, wing flaps, shield clang, body thuds, whistle fall, crowd murmur, festive drum -> fx.wav; plus events.json"""
import json,numpy as np; from scipy import signal
from overlay import w,L
SR=48000; T=json.load(open("timing.json"))["total"]; N=int(T*SR); fx=np.zeros((N,2)); R=np.random.default_rng(4)
def add(t,x,g=1,pan=0):
    i=int(max(0,t)*SR); x=x[:max(0,N-i)]; fx[i:i+len(x),0]+=x*g*(1-max(0,pan)); fx[i:i+len(x),1]+=x*g*(1+min(0,pan))
def bp(x,lo,hi): return signal.sosfilt(signal.butter(2,[lo,hi],"band",fs=SR,output="sos"),x)
def honk(f=390,d=.24):
    n=int(d*SR); t=np.arange(n)/SR; k=t/d; f0=f*(1+.32*np.exp(-t*30))*(1-.12*k)*(1+.02*np.sin(2*np.pi*38*t)); f0=np.where(k<.28,f0*.72,f0)
    s=signal.sawtooth(2*np.pi*np.cumsum(f0)/SR); x=bp(s,650,1250)*1.4+bp(s,1700,2700)*.8+bp(s,300,500)*.5+bp(R.normal(size=n),900,2600)*.12
    return np.tanh(x*1.6)*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.06)*.5
def flap(): n=int(.11*SR); t=np.arange(n)/SR; return bp(R.normal(size=n),180,1400)*np.sin(np.pi*t/.11)**2*.6
def thud(f=70,d=.35): n=int(d*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(f*t+18*(1-np.exp(-t*30))/30*4))*np.exp(-t*11)*.8+bp(R.normal(size=n),100,900)*np.exp(-t*30)*.5
def clang(): n=int(1.1*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*t)*np.exp(-t*a)*g for f,a,g in((523,5,.25),(1187,6,.3),(1893,8,.2),(2711,11,.15),(3920,16,.1)))+bp(R.normal(size=n),800,5000)*np.exp(-t*60)*.6
def fall(d): n=int(d*SR); t=np.arange(n)/SR; f=1150*np.exp(-1.0*t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.minimum(1,t/d))**.5*.16
def noise(d,lo,hi): n=int(d*SR); return bp(R.normal(size=n),lo,hi)*np.sin(np.pi*np.arange(n)/n)**.4
def rustle(): n=int(.16*SR); t=np.arange(n)/SR; return bp(R.normal(size=n),1200,6000)*np.exp(-t*24)*.35
def honks(a,b,step,g):
    t=a
    while t<b: add(t,honk(R.uniform(330,460),R.uniform(.18,.28)),g*R.uniform(.7,1),R.uniform(-.5,.5)); t+=step*R.uniform(.7,1.4)
def flaps(a,b,g):
    for t in np.arange(a,b,.115): add(t,flap(),g)
s=lambda i:L[i]["start"]; sd=lambda i:L[i]["speechEnd"]
add(0,honk(430,.28),.5); add(.02,flap(),.6); honks(.45,2.2,.55,.13); honks(3.1,3.45,.16,.42); flaps(w(0,"very"),3.4,.22)      # loud where nobody speaks
for i in range(9): add(3.55+i*.42,thud(85,.18),.2)
for i in range(6): add(3.5+i*.09,rustle(),.5)
add(w(1,"the",1)-.1,thud(48,.8),.7); [add(w(1,"the",1)+i*.06,rustle(),.5) for i in range(5)]; add(w(1,"romans"),rustle(),.6)
add(s(2)-.1,noise(6,250,700),.045)                                                                      # night wind
for i in range(7): add(s(2)+.2+i*.4,rustle(),.3,-.3)
for t in(12.5,13.9): add(t,bp(R.normal(size=int(.9*SR)),120,420)*np.sin(np.pi*np.arange(int(.9*SR))/(.9*SR))**2,.35)   # snores
add(w(4,"nobody")+.2,honk(400,.2),.3); add(w(4,"eat")+.75,honk(440,.2),.3)
honks(w(5,"geese"),21.6,.24,.22); honks(21.7,22.55,.11,.42); flaps(20.3,22.6,.22); honks(22.7,24.6,.4,.12)
add(w(6,"grabbed"),clang(),.16); hit=w(6,"knocked")+.12; add(hit,clang(),.5); add(hit,thud(60,.5),.8); add(hit+.1,fall(1.4),.5,-.4)
add(w(7,"next")+.02,thud(90,.3),.7,-.2); add(w(7,"next")+.34,thud(80,.3),.6,-.2); add(w(7,"down"),thud(75,.3),.6,-.2); land=w(7,"down")+.42
for i,d in enumerate((.05,.18,.3)): add(land+d,thud(52-i*4,.6),.8,-.2)
add(land,noise(.8,200,1800),.22)
add(s(8)-.1,noise(5.4,350,1500),.07); add(s(9)-.1,noise(2.7,350,1500),.045); add(s(10)-.1,noise(3.0,350,1500),.08)              # crowd
for i in range(20):
    t=s(8)+i*.52
    if t<T-.6: add(t,thud(95,.2),.24); add(t+.26,rustle(),.22)
add(w(8,"gold")-.05,honk(430,.26),.22); [add(s(10)+x,honk(f,.24),g) for x,f,g in((1.5,420,.4),(1.95,470,.42))]
fx=np.tanh(fx); import wave
o=wave.open("fx.wav","wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(fx,-1,1)*32767).astype("<i2").tobytes()); o.close()
E=[{"t":round(t,3),"sfx":k,"gain":g} for t,k,g in [(w(1,"three"),"pop",.3),(w(4,"sacred"),"chime",.25),(w(6,"manlius"),"pop",.3),(w(8,"every"),"pop",.3),(w(8,"gold"),"chime",.3),(w(9,"they"),"sub_drop",.25)]+[(w(10,x),"pop",.45) for x in("like","share","subscribe")]+[(s(i)-.12,"paper_flip",.3) for i in range(1,11)]]
json.dump(E,open("events.json","w"))
