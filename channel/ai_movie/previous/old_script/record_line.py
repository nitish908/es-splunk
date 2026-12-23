import asyncio, sys, json, subprocess, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")
i=int(sys.argv[1]); t=json.load(open("../hum/lines.json"))[i]
async def go():
    for k in range(40):
        try:
            w=[]
            with open(f"s{i}.mp3","wb") as f:
                async for c in edge_tts.Communicate(t,"en-US-AndrewMultilingualNeural",boundary="WordBoundary").stream():
                    if c["type"]=="audio": f.write(c["data"])
                    elif c["type"]=="WordBoundary": w.append((c["text"],c["offset"]/1e7,(c["offset"]+c["duration"])/1e7))
            json.dump(w,open(f"raw{i}.json","w")); print("line",i,"ok after",k,"retries"); return
        except Exception as e: err=type(e).__name__+": "+str(e)[:90]; await asyncio.sleep(2+i*.3)
    print("line",i,"failed",err)
asyncio.run(go())
