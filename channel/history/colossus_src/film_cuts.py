import json,os
HERE=os.path.dirname(os.path.abspath(__file__))
TM=json.load(open(HERE+"/timing.json")); L=TM["lines"]; TOTAL=TM["total"]; FPS=24
def w(i,word,n=0): return [x["s"] for x in L[i]["words"] if x["w"].lower().replace("'","").strip(".,")==word][n]
S0=[0]+[l["start"]-.1 for l in L[1:]]
CUTS=[0,S0[1],S0[2],S0[3],S0[4],w(4,"build")-.35,S0[5],S0[6],S0[7],w(7,"one")-.1,S0[8],w(8,"then")-.1,S0[9],S0[10],TOTAL]   # shot starts
