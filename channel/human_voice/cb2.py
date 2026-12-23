import json, os, sys, time, torch, torchaudio
torch.set_num_threads(4); L=json.load(open("lines.json")); L[0]=L[0].replace("Yeah... that","[chuckle] Yeah, that")
from chatterbox.tts_turbo import ChatterboxTurboTTS as M
m=M.from_pretrained(device="cpu")
for v in sys.argv[1:]:
    d="t_"+v; os.makedirs(d,exist_ok=True); m.prepare_conditionals(f"ref_{v}.wav")
    for i,t in enumerate(L):
        a=time.time(); torch.manual_seed(11); w=m.generate(t); torchaudio.save(f"{d}/{i}.wav",w,m.sr); print("DONE",v,i,round(w.shape[-1]/m.sr,1),round(time.time()-a,1),flush=True)
