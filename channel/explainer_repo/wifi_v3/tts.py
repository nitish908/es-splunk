# Voice: one clip per scene, placed at the storyboard start times. Writes voice.wav and timing.json.
import asyncio, json, subprocess, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")      # sandbox proxy only
VOICE, RATE = "en-US-GuyNeural", "+8%"
# (earliest start of the line, text)
LINES = [
 (0.15, "No wires. So how does this video reach your phone?"),
 (3.90, "WiFi is just radio. Your phone sends invisible radio waves to your router."),
 (8.90, "Your data travels as tiny packets, riding those waves. The router catches them."),
 (16.60, "Then the router sends your request through a cable, out to the internet."),
 (23.30, "The answer comes back the same way, in a fraction of a second. And your video plays!"),
 (29.90, "Invisible radio waves, connecting your world."),
 (34.60, "Like, share and subscribe!"),
]
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
async def one(i, text):
    words=[]
    with open(f"s{i}.mp3","wb") as f:
        async for ch in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append((ch["text"], ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"s{i}.mp3","-ar","48000","-ac","1",f"s{i}.wav"],check=True)
    return words
async def main():
    out=[]; end=0.0
    for i,(want,text) in enumerate(LINES):
        words=await one(i,text); d=dur(f"s{i}.wav")
        start=max(want, end-0.35)                      # edge-tts clips end with ~0.8 s of silence
        last=words[-1][2]
        out.append({"text":text,"start":round(start,3),"dur":round(d,3),"speechEnd":round(start+last,3),
                    "words":[{"w":w,"s":round(start+s,3),"e":round(start+e,3)} for w,s,e in words]})
        end=start+last+0.6
    total=max(out[-1]["speechEnd"]+1.5, 37.0)
    args=["ffmpeg","-y","-loglevel","error"]; flt=[]
    for i,l in enumerate(out):
        args+=["-i",f"s{i}.wav"]; ms=int(l["start"]*1000); flt.append(f"[{i}:a]adelay={ms}[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(out)))+f"amix=inputs={len(out)}:normalize=0,apad,atrim=0:{total}[m]")
    subprocess.run(args+["-filter_complex",";".join(flt),"-map","[m]","voice.wav"],check=True)
    json.dump({"voice":VOICE,"total":round(total,3),"lines":out},open("timing.json","w"),indent=1)
    for l in out: print(l["start"], l["speechEnd"], l["text"])
    print("total", total)
asyncio.run(main())
