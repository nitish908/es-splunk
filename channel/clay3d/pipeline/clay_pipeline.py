#!/usr/bin/env python3
"""Claymation video studio: one command per video.

  python clay_pipeline.py bootstrap            # one time: clone the renderer, create the Remotion project, npm install
  python clay_pipeline.py build trojan         # voiceover -> timeline -> render frames -> sound -> final MP4
  python clay_pipeline.py build trojan --prep-only      # only voiceover + timeline (fast, no rendering)
  python clay_pipeline.py build trojan --frames 0-30    # render only some frames (quick test)
  python clay_pipeline.py list

Needs: Python 3.10+, `pip install edge-tts numpy`, Node.js 20+, ffmpeg and ffprobe on PATH, git.
The renderer is a CPU renderer (JavaScript math on a canvas). A GPU does not speed it up; CPU cores do.
"""
import argparse, asyncio, hashlib, importlib.util, json, os, re, shutil, subprocess, sys, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
CLAY = HERE.parent                                   # channel/clay3d
STUDIO = Path(os.environ.get("CLAY_STUDIO", Path.home() / "clay-studio"))
STYLES_DIR = STUDIO / "animation-styles"             # clone of deenukhan/animation-styles (MIT)
PROJ = STUDIO / "proj"                               # Remotion project (copy of the renderer + our films)
OUT = STUDIO / "out"
STYLES_URL = "https://github.com/deenukhan/animation-styles"
OUTRO = CLAY.parent / "outros" / "outro_clay_2_8s_9x16.mp4"
VOICE = os.environ.get("CLAY_VOICE", "en-US-AndrewMultilingualNeural")
FPS_RENDER = 10                                      # claymation steps: 10 unique frames per second
LEAD, TAIL = 0.15, 0.45

# name -> film file, root file, composition id, timeline module, optional sound-effects script, spec
VIDEOS = {
    "cleopatra":   dict(film="cleo-v2.tsx", root="RootCleo2.tsx", comp="cleo-v2", timeline="timeline_cleo2.ts", sfx="cleo_sfx.py", spec="cleopatra2.py", out="01_short_cleopatra_vs_pyramid_clay.mp4"),
    "cleopatra_v1": dict(film="cleo-short.tsx", root="RootCleo.tsx", comp="cleo-short", timeline="timeline.ts", sfx=None, spec="cleopatra.py", out="01_short_cleopatra_v1.mp4"),
    "antikythera": dict(film="anti-v2.tsx", root="RootAnti2.tsx", comp="anti-v2", timeline="timeline_anti2.ts", sfx="anti_sfx.py", spec="antikythera2.py", out="02_short_antikythera_mechanism_clay.mp4"),
    "antikythera_v1": dict(film="anti-short.tsx", root="RootAnti.tsx", comp="anti-short", timeline="timeline_anti.ts", sfx=None, spec="antikythera.py", out="02_short_antikythera_v1.mp4"),
    "trojan3":     dict(film="trojan-v3.tsx", root="RootTroy3.tsx", comp="troy-v3", timeline="timeline_trojan3.ts", sfx="troy3_sfx.py", music="troy3_music.py", music_gain=1.0, spec="trojan3.py", out="03_short_trojan_horse_clay_v3.mp4", outro="outro_troy_2_8s_9x16.mp4"),
    "trojan":      dict(film="trojan-short.tsx", root="RootTroy.tsx", comp="troy-short", timeline="timeline_trojan.ts", sfx="troy_sfx.py", spec="trojan.py", out="03_short_trojan_horse_clay.mp4"),
}


def run(cmd, cwd=None, check=True, **kw):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    return subprocess.run([str(c) for c in cmd], cwd=cwd, check=check, **kw)


def need(tool):
    if not shutil.which(tool):
        sys.exit(f"'{tool}' was not found on PATH. See SETUP_LOCAL.md for the install links.")


def npx():
    return shutil.which("npx.cmd") or shutil.which("npx") or sys.exit("npx not found: install Node.js 20+ from https://nodejs.org")


# ---------------------------------------------------------------- bootstrap
def sync_films():
    """Copy our film and root files into the Remotion project (safe to run again)."""
    (PROJ / "src" / "films").mkdir(parents=True, exist_ok=True)
    for v in VIDEOS.values():
        shutil.copy2(CLAY / "film" / v["film"], PROJ / "src" / "films" / v["film"])
        shutil.copy2(CLAY / "film" / v["root"], PROJ / "src" / v["root"])
    shutil.copy2(CLAY / "film" / "RootOutro.tsx", PROJ / "src" / "RootOutro.tsx")


def bootstrap(_):
    need("git"); need("node"); need("ffmpeg")
    STUDIO.mkdir(parents=True, exist_ok=True)
    if not STYLES_DIR.exists():
        run(["git", "clone", "--depth", "1", STYLES_URL, STYLES_DIR])
    if not PROJ.exists():
        run(["node", STYLES_DIR / "scripts" / "new-project.mjs", PROJ])
    sync_films()
    if not (PROJ / "node_modules").exists():
        run([shutil.which("npm.cmd") or shutil.which("npm"), "install"], cwd=PROJ)
    print(f"\nReady. Studio folder: {STUDIO}\nNext: python clay_pipeline.py build trojan --prep-only   (then without --prep-only for the full render)")


# ---------------------------------------------------------------- voiceover + timeline
def load_spec(path):
    s = importlib.util.spec_from_file_location("spec", path)
    m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
    return m.SPEC


async def _tts(text, out_mp3, rate="+0%"):
    import edge_tts
    ca = os.environ.get("CLAY_CA_BUNDLE")           # only for sandboxes behind a proxy
    if ca:
        from edge_tts import communicate as C
        C.SSL_CTX.load_verify_locations(ca)
    words = []
    with open(out_mp3, "wb") as f:
        async for ch in edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary").stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
    return words


def probe_duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out)


def prepare(name, work):
    """Make voiceover per scene and write the timeline module that the film reads."""
    spec = load_spec(CLAY / "specs" / VIDEOS[name]["spec"])
    scenes = spec["scenes"]
    cap_words = spec.get("cap_words", 4)
    rate = spec.get("rate", "+0%"); lead = spec.get("lead", LEAD); tail = spec.get("tail", TAIL)
    (work / "audio").mkdir(parents=True, exist_ok=True)
    durs, tbs = [], []
    for i, sc in enumerate(scenes):
        key = hashlib.md5((VOICE + rate + sc["say"]).encode()).hexdigest()[:10]      # cache keyed on the text, so edits are never stale
        mp3, js = work / "audio" / f"s{i}_{key}.mp3", work / "audio" / f"s{i}_{key}.json"
        if not (mp3.exists() and js.exists()):
            for attempt in range(4):
                try:
                    words = asyncio.run(_tts(sc["say"], mp3, rate)); break
                except Exception as e:                                         # network hiccup: retry
                    print("tts retry:", e); import time; time.sleep(3)
            else:
                sys.exit("Text-to-speech failed. Check your internet connection (edge-tts uses Microsoft's online voices).")
            js.write_text(json.dumps(words))
        durs.append(probe_duration(mp3)); tbs.append(json.loads(js.read_text()))
        sc["_mp3"] = str(mp3)
    D = [lead + d + tail + sc.get("after", 0.0) for d, sc in zip(durs, scenes)]
    starts, t = [], 0.0
    for x in D:
        starts.append(t); t += x
    total = t + 0.4
    caps, wordlist = [], []
    for i, sc in enumerate(scenes):
        bw = tbs[i]; n = len(bw); toks = sc["say"].split()
        words = toks if len(toks) == n else [b["w"] for b in bw]
        if spec.get("cap_mode") == "phrase":
            # break at punctuation; long phrases are split in balanced halves, never right after "the", "of", "to"...
            STOP = {"the", "a", "an", "of", "to", "and", "its", "in", "on", "that", "their", "it", "but", "so", "or", "at", "for"}
            segs, cur = [], []
            for k, wd in enumerate(words):
                cur.append(k)
                if re.search(r"[,.?!:;…]$", wd):
                    segs.append(cur); cur = []
            if cur: segs.append(cur)
            def split(seg):
                if len(seg) <= cap_words: return [seg]
                half = len(seg) // 2
                for off in (0, 1, -1, 2, -2):
                    c = half + off
                    if 2 <= c <= len(seg) - 2 and re.sub(r"[^a-z']", "", words[seg[c - 1]].lower()) not in STOP:
                        return split(seg[:c]) + split(seg[c:])
                return split(seg[:half]) + split(seg[half:])
            groups = [g for sg in segs for g in split(sg)]
            merged, carry = [], []
            for g in groups:
                g = carry + g; carry = []
                if len(g) == 1:                                   # a lone word joins the next phrase, unless that would cross a sentence end
                    carry = g; continue
                merged.append(g)
            if carry:
                if merged: merged[-1] += carry
                else: merged.append(carry)
            spans = [(g[0], g[-1] + 1) for g in merged]
        else:
            spans, a = [], 0
            while a < n:
                b = min(n, a + cap_words)
                if n - b == 1: b = n
                spans.append((a, b)); a = b
        for ci, (a, b) in enumerate(spans):
            last = ci == len(spans) - 1
            nxt = bw[spans[ci + 1][0]]["t"] if not last else None
            end = (starts[i] + lead + nxt - 0.02) if nxt is not None else starts[i] + lead + bw[b - 1]["t"] + bw[b - 1]["d"] + 0.4
            caps.append(dict(i=i, a=starts[i] + lead + bw[a]["t"] - 0.04, b=end, t=" ".join(words[a:b])))
        wordlist.append([dict(w=re.sub(r"[^a-z0-9']", "", x["w"].lower()), a=round(starts[i] + lead + x["t"], 3),
                              b=round(starts[i] + lead + x["t"] + x["d"], 3)) for x in bw])
    tl = dict(starts=starts, d=D, total=total, caps=caps, words=wordlist, lead=lead)
    tl_path = PROJ / "src" / VIDEOS[name]["timeline"]
    tl_path.write_text("export const TL = " + json.dumps(tl) + " as const;\n")
    print(f"timeline: {len(scenes)} scenes, {total:.1f} s -> {tl_path}")
    return spec, tl, tl_path


# ---------------------------------------------------------------- audio
def decode_mono(path, sr=44100):
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ar", str(sr), "-ac", "1", "-"])
    return np.frombuffer(raw, dtype=np.float32).astype("float64")


def write_wav(path, sig, sr=44100):
    import numpy as np
    w = wave.open(str(path), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(sig, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def make_audio(name, spec, tl, tl_path, work):
    import numpy as np
    sr = 44100; total = tl["total"]; n = int((total + 0.5) * sr); mix = np.zeros(n)
    t = np.arange(n) / sr
    music = VIDEOS[name].get("music")
    lead = tl.get("lead", LEAD)
    # soft chord pad (used only when a video has no music script of its own)
    chords = [(130.81, 164.81, 196.0), (110.0, 130.81, 164.81), (87.31, 110.0, 130.81), (98.0, 123.47, 146.83)]
    pad = np.zeros(n)
    for k in range(int(total / 3.2) + 2):
        c = chords[k % 4]; tt = np.arange(int(3.2 * sr)) / sr
        seg = sum(np.sin(2 * np.pi * f * tt) for f in (*c, c[0] * 2)) / 4
        seg *= np.clip(tt / 0.4, 0, 1) * np.clip((3.2 - tt) / 0.4, 0, 1)
        i = int(k * 3.2 * sr)
        if i >= n:
            break
        j = min(n, i + len(seg)); pad[i:j] += seg[: j - i]
    if not music:
        mix += 0.05 * pad * np.clip(t / 1.5, 0, 1) * np.clip((total - t) / 2, 0, 1)
    # voice
    voice_track = np.zeros(n)
    for i, sc in enumerate(spec["scenes"]):
        v = decode_mono(sc["_mp3"]); s0 = int((tl["starts"][i] + lead) * sr); j = min(n, s0 + len(v)); voice_track[s0:j] += v[: j - s0]
    mix += voice_track
    # (scene cuts are marked by each video's own sound-effects script)
    def duck_env(m, depth):
        env = np.abs(voice_track[:m]); k = int(0.06 * sr)
        env = np.convolve(env, np.ones(k) / k, mode="same"); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
        env = np.convolve(env, np.ones(int(0.25 * sr)) / int(0.25 * sr), mode="same")
        return 1.0 - depth * np.clip(env, 0, 1)
    if music:
        mwav = work / "music.wav"
        run([sys.executable, CLAY / "sfx" / music, tl_path, mwav])
        ms = decode_mono(mwav); mm = min(n, len(ms))
        mix[:mm] += ms[:mm] * duck_env(mm, 0.55) * VIDEOS[name].get("music_gain", 1.0)   # music sits under the narration
    # optional per-video sound effects (booms, ticks, gate creaks...)
    sfx = VIDEOS[name]["sfx"]
    if sfx:
        wav = work / "sfx.wav"
        run([sys.executable, CLAY / "sfx" / sfx, tl_path, wav])
        s = decode_mono(wav); m = min(n, len(s))
        # duck the effects while the narrator speaks, so they never smear over the words
        env = np.abs(voice_track[:m]); k = int(0.06 * sr)
        env = np.convolve(env, np.ones(k) / k, mode="same"); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
        env = np.convolve(env, np.ones(int(0.15 * sr)) / int(0.15 * sr), mode="same")
        mix[:m] += s[:m] * (1.0 - 0.75 * np.clip(env, 0, 1))
    pre = work / "mix_raw.wav"; write_wav(pre, np.tanh(mix))
    out = work / "mix.m4a"
    # two-pass loudness normalisation (measure, then apply a straight gain: no pumping, no smearing)
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(pre), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", pre, "-af", f"{ln},atrim=0:{total:.3f},aformat=sample_rates=44100:channel_layouts=mono",
         "-c:a", "aac", "-b:a", "192k", out])
    return out


# ---------------------------------------------------------------- render + mux
def render_frames(name, tl, work, frames=None, concurrency=None):
    seq = work / "seq"
    if seq.exists() and frames is None:
        shutil.rmtree(seq)
    n = os.cpu_count() or 4
    cmd = [npx(), "remotion", "render", f"src/{VIDEOS[name]['root']}", VIDEOS[name]["comp"], seq, "--sequence", "--image-format=png",
           "--scale=1", f"--concurrency={concurrency or min(n, 8)}"]
    if frames:
        cmd.append(f"--frames={frames}")
    run(cmd, cwd=PROJ, env={**os.environ, "DO_NOT_TRACK": "1"})
    return seq


def final_mux(name, tl, work, seq, mix_m4a):
    files = sorted(p.name for p in seq.glob("element-*.png"))
    width = len(files[0]) - len("element-.png")
    pattern = str(seq / f"element-%0{width}d.png")
    main = work / "main.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS_RENDER), "-i", pattern, "-i", mix_m4a, "-vf", "fps=30,scale=1080:1920",
         "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", main])
    OUT.mkdir(parents=True, exist_ok=True)
    final = OUT / VIDEOS[name]["out"]
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", main, "-i", (CLAY.parent / "outros" / VIDEOS[name]["outro"]) if VIDEOS[name].get("outro") else OUTRO, "-filter_complex",
         "[0:a]aformat=sample_rates=44100:channel_layouts=mono[a0];[1:a]aformat=sample_rates=44100:channel_layouts=mono[a1];"
         "[0:v][a0][1:v][a1]concat=n=2:v=1:a=1[v][a]", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final])
    return final


def build(a):
    name = a.name
    if name not in VIDEOS:
        sys.exit(f"unknown video '{name}'. Choose: {', '.join(VIDEOS)}")
    need("ffmpeg"); need("ffprobe")
    if not PROJ.exists():
        sys.exit("Run `python clay_pipeline.py bootstrap` first.")
    sync_films()
    work = STUDIO / "work" / name; work.mkdir(parents=True, exist_ok=True)
    spec, tl, tl_path = prepare(name, work)
    mix = make_audio(name, spec, tl, tl_path, work)
    print("audio ready:", mix)
    if a.prep_only:
        return
    seq = work / "seq" if a.skip_render else render_frames(name, tl, work, a.frames, a.concurrency)
    if a.frames:
        print("Partial render written to", seq); return
    final = final_mux(name, tl, work, seq, mix)
    print("\nDONE:", final)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("bootstrap").set_defaults(fn=bootstrap)
    sub.add_parser("list").set_defaults(fn=lambda a: print("\n".join(VIDEOS)))
    b = sub.add_parser("build"); b.add_argument("name"); b.add_argument("--prep-only", action="store_true")
    b.add_argument("--frames", help="e.g. 0-30"); b.add_argument("--skip-render", action="store_true", help="reuse frames already in work/<name>/seq"); b.add_argument("--concurrency", type=int); b.set_defaults(fn=build)
    a = ap.parse_args(); a.fn(a)


if __name__ == "__main__":
    main()
