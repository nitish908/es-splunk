# transcript of one quarter of the finished video's sound, compared with the script
import sys,json,re,subprocess
from faster_whisper import WhisperModel
i=int(sys.argv[1]); T=json.load(open("timing.json"))["lines"]; n=len(T); a=T[i*n//4]; e=T[(i+1)*n//4-1]; s=a["start"]+9.2-.1; d=e["speechEnd"]+9.2+.3-s
subprocess.run(["ffmpeg","-y","-loglevel","error","-ss",str(s),"-t",str(d),"-i","audio.wav","-ac","1","-ar","16000",f"v{i}.wav"],check=True)
import wave,numpy as np
w=wave.open(f"v{i}.wav"); P=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel("base.en",device="cpu",compute_type="int8",cpu_threads=1); h=" ".join(x.text for x in m.transcribe(P,beam_size=1)[0])
N=lambda t:re.sub(r"[^a-z0-9 ]"," ",t.lower().replace("'","").replace("wi-fi","wifi").replace("wi fi","wifi").replace("-"," ")).split()
import difflib
A=N(" ".join(x["text"] for x in T[i*n//4:(i+1)*n//4])); B=N(h); sm=difflib.SequenceMatcher(None,A,B,False)
print(i,"match %.3f"%sm.ratio(),[(" ".join(A[p:q])," ".join(B[r:u])) for o,p,q,r,u in sm.get_opcodes() if o!="equal"])
