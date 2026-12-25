# Framing audit
`audit_framing.ts` projects every character and prop onto the 1080x1920 frame for every frame of the video and reports any that touch the edge.
Run inside the Remotion project (it imports `src/films/trojan-v3` and `src/timeline_trojan3`):
`npx esbuild audit_framing.ts --bundle --platform=node --outfile=audit.cjs --loader:.tsx=tsx && node audit.cjs`
Expected output after the framing fix: "no actor crosses the frame edge".
