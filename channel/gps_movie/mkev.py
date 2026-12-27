import json
L=json.load(open("timing.json"))["lines"]; S=[0]+[l["start"]-.12 for l in L[1:]]
def w(i,x,n=0): return [v["s"] for v in L[i]["words"] if v["w"].lower()==x][n]
E=[]; a=lambda t,s,g:E.append({"t":round(max(0,t),3),"sfx":s,"gain":g})
a(0,"whoosh",.5); [a(.55+i*.85,"whoosh",.25) for i in range(4)]; a(w(0,"wrong")-.05,"pop",.45)
[a(S[i],"whoosh",.35) for i in (1,2,3,4,5,7,8)]
a(w(1,"brussels")-.05,"pop",.45); a(w(1,"hour")-.1,"click",.4)
[a(S[2]+.7+i*.45,"click",.18) for i in range(7)]; a(w(2,"croatia")+.34,"stamp",.6); a(w(2,"croatia")+.36,"sub_drop",.5)
a(S[3]+.2,"pop",.35); a(w(3,"can't")-.08,"pop",.35); [a(w(3,"shout")+i*.12,"chime",.25) for i in range(3)]; a(w(3,"time")-.1,"pop",.35)
a(w(4,"late")-.2,"pop",.4); a(w(4,"later"),"whoosh",.35)
a(w(5,"satellite")+.1,"whoosh",.3); [a(w(5,"circle")-.5+i*.16,"pop",.25) for i in range(3)]; a(w(5,"three"),"whoosh",.25); a(w(5,"three")+.35,"whoosh",.25); a(w(5,"spot")+.1,"stamp",.6); a(w(5,"that's"),"chime",.45)
a(S[6]+.4,"pop",.35); a(w(6,"clock")-.1,"chime",.45)
a(S[7]+.45,"sub_drop",.45); a(S[7]+.2,"pop",.4); a(w(7,"it")-.05,"click",.35); a(w(7,"why")-.1,"stamp",.5); a(w(7,"why")+.05,"glitch",.3)
a(w(8,"like"),"pop",.5); a(w(8,"share"),"pop",.5); a(w(8,"subscribe"),"chime",.5)
json.dump(sorted(E,key=lambda q:q["t"]),open("events.json","w"))
