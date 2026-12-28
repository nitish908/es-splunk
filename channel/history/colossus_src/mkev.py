import json; from overlay import w,L; from film_cuts import CUTS
E=[]; a=lambda t,s,g:E.append({"t":round(max(0,t),3),"sfx":s,"gain":g})
a(0,"whoosh",.5); [a(c-.06,"whoosh",.4) for c in CUTS[1:-1]]
[a(.42+i*.13,"stamp" if i%3==0 else "click",.16) for i in range(14)]
[a(3.1+i*.37,"stamp",.13) for i in range(8)]; a(w(1,"attacked"),"sub_drop",.4)
[a(7.8+i*.3,"click",.13) for i in range(10)]; a(w(2,"rhodes")-.1,"stamp",.6); a(w(2,"rhodes")-.1,"sub_drop",.5); a(w(2,"rhodes")+.1,"chime",.25)
a(w(3,"left"),"pop",.35); a(w(3,"weapons"),"chime",.25)
a(w(4,"sold"),"pop",.4); [a(w(4,"sold")+.3+i*.08,"chime",.11) for i in range(9)]
[a(w(4,x),"stamp",.55) for x in("build","bronze","god")]; a(w(4,"god"),"sub_drop",.35); a(w(4,"hundred"),"pop",.35)
a(w(5,"no"),"pop",.3); a(w(5,"myth"),"stamp",.6)
a(w(6,"earthquake")-.05,"sub_drop",.7); [a(w(6,"earthquake")+i*.17,"stamp",.16) for i in range(5)]; a(w(6,"snapped"),"glitch",.4); a(w(6,"snapped")+.93,"sub_drop",.75); a(w(6,"snapped")+.93,"stamp",.7)
a(w(7,"thumb"),"pop",.4); a(w(7,"around")+.05,"pop",.25)
[a(w(8,"lay")+i*.5,"chime",.12) for i in range(4)]; a(w(8,"nine"),"pop",.4); [a(35.8+i*.4,"click",.12) for i in range(9)]
a(w(9,"sold"),"stamp",.6); a(w(9,"scrap",1)+.2,"pop",.3); [a(w(10,x),"pop",.4) for x in("like","share","subscribe")]
json.dump(E,open("events.json","w"))
