# Why Does AI Make Things Up? (movie style, 26 s, fast voice)
Replaces the old-style cut in `week1/05`; post only one. Planned: Wed 23 Dec 2026, 6:30 PM.

**Title:** Why Does AI Make Things Up? 🤖 #shorts

**Description:**
```
The AI was 100% sure. It was also wrong. 🤖

Why do chatbots make things up? On its own, a chatbot doesn't look up facts. It predicts which words are likely to come next, so an answer can sound right and still be wrong. This is often called an AI "hallucination".

Some AI tools can also search the web, which helps, but they can still make mistakes.

Simple tip: for anything important, ask for a source, then open it and check.

Follow TechStick for simple tech, explained.

#AI #ChatGPT #TechExplained #AIHallucination #Shorts
```
**Tags:** why does ai make things up, ai hallucination, chatgpt wrong answers, how chatgpt works, ai explained, chatbot, fact check ai, stickman animation, tech for beginners

**Pinned comment:** What's the funniest wrong answer an AI ever gave you? 😂

Note: the bars on the screen are illustrations of "more likely / less likely", not measured numbers.

## Rebuild
`tts.py` -> `build.py` -> `core/audio/mix_master.py --bgm finance_drive --bgm-gain 0.16` -> `core/render/render-video.mjs`. Uses `../movie_style/rig.js`.

Voice: `python3 tts.py en-US-BrianNeural` (sped up 1.2x, short pauses). The earlier 36 s cut with the Guy voice is in `previous/`. Other voices to compare are in `voice_options/`.
