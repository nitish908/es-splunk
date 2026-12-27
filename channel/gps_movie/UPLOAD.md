# This Driver Followed GPS 900 Miles the Wrong Way (how GPS works), 40 s
File: `gps_900_miles_wrong_way_short.mp4`. Thumbnail: `thumbnail_1080x1920.jpg`. Made with the Skillcase Director skill (`map-route` + `stick-figure` styles).

**Title:** GPS Took This Driver 900 Miles the Wrong Way 😳 #shorts

**Description:**
```
In 2013, a driver in Belgium set off to pick up a friend in Brussels, about an hour away. The trip ended in Croatia, about 900 miles later. 😳

So how does GPS know where you are?
🛰️ Satellites can't see you. They only send out the time and their position.
⏱️ Your phone hears each signal a tiny bit late. The later it is, the farther the satellite.
📍 Three circles cross at one spot. That's you. A fourth satellite fixes your phone's clock.

The route on the map is approximate. The exact roads were never reported.

Follow TechStick for simple tech, explained.

#GPS #HowItWorks #TechExplained #TrueStory #Shorts
```
**Tags:** how gps works, gps explained, gps fail, belgium to croatia gps, wrong way gps, satellites explained, how does gps know where you are, true story, tech explained, stickman animation

**Pinned comment:** What's the worst place GPS ever sent you? 😂

## Facts checked (27 Dec 2026)
- The trip, Jan 2013: https://www.theregister.com/2013/01/15/belgian_odyssey/ , https://www.irishexaminer.com/world/arid-30581283.html , https://www.croatiaweek.com/?p=5647
- Reports differ on how long it took and on the planned distance. The video says "about an hour away" and gives no trip time. Why the car went wrong is not known; the video says only that the driver followed GPS. The driver is not named.
- Satellites: about 20,200 km (12,550 miles) up; they send time and position; a fourth fixes the receiver clock: https://www.gps.gov/systems/gps/space , https://www.gps.gov/multimedia/poster/poster.txt
- 0.067 s = 20,200 km divided by the speed of light. Circles are a flat picture of what are really spheres. The 2 second clock error on screen is an exaggerated example.
- Map outlines: Natural Earth via world-atlas (npm).

## Rebuild
`tts.py` (voice, timing), `build.py` (joins `scene.html`, `timing.json`, `geo.json`, `rig_plain.js` into `techstick_gps.html`), `mkev.py` and `mix.py` (sound), `all.sh` (frames and MP4), `thumb.cjs`. Open `techstick_gps.html` in a browser to preview without sound.
