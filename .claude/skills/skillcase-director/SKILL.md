---
name: skillcase-director
description: Makes a 6 second animation of any idea. Use for: what happens if, explain why, show what's inside, map a walk or route from A to B, chart my numbers, a stick figure explainer, simple shapes.
---

# Skillcase Director: any idea in, the right animation out

The person types one idea, in their own words ("what happens if a million mosquitoes bite you", "how
many steps to walk around the Earth", "why does your stomach growl", "what's inside a car key", "Brandenburg Gate to
Checkpoint Charlie", "chart my reach this week: Mon 120, Tue 340, Wed 210, Thu 890, Fri 560"). You do everything else: pick the style, write the brief, build the animation, offer two other
styles. They should never have to name a style, write a prompt or know how any of this works.

## The six styles

Each style has its full instructions in `styles/` and a finished example in `examples/`. Pick from this table first.

| Style | Pick it when the idea is... | Signal words |
|---|---|---|
| `zack-d-films` | A "what happens when" or "what if" question about a body, a creature or a thing, where the cause is hidden inside. An x-ray shows it. Clay cartoon for people, photo-real macro for insects and objects. | what happens when, what happens if, what if, what happens inside, swallow, my body, bite, sting, crack |
| `minimal-graphics` | An idea about growth, compounding, odds, ratios or scale, explained with numbers. One dot multiplies into a grid while a timeline runs. | adds up, compound, simple shapes, every day, per cent, %, 1 in, how much would, over a year, if I saved, odds |
| `stick-figure` | An everyday "why" about people, habits or daily life. Stick figures act it out and the honest answer lands. | why do we, why do I, why does the, always, every time, people, cartoon, stick figure, explainer |
| `breakdown` | A product or object to pull apart: a photo they attached, or a thing they name. It explodes into labelled layers of its real parts. | what's inside, inside a, take apart, pull apart, made of, layers, teardown, a photo attached |
| `map-route` | Two places, a journey or directions. A 3D map with the route drawing itself and the real distance and time. | to, from A to B, route, map, walk, how far, directions, journey, commute |
| `graph` | Their own numbers or a set of values over time or between things. Glowing bars grow and count up. | chart, graph, my numbers, my views, my savings, followers, sales, per month, a list of numbers |

**How to choose**

1. Match the idea to the table. Go with the style whose payoff shows the idea best in one look.
2. A named format always wins: "chart", "graph", "map", "route", "stick figure", "cartoon", "x-ray", "inside" and
   "pull apart" pick that style, even when the idea also starts with "why", "how" or "make".
3. Numbers they typed with labels ("Jan 400, Feb 650") are a `graph`. A rule that grows over time ("1% a day", "£100
   a month at 7%") is `minimal-graphics`. Two places are a `map-route`. A photo of a thing, or "what's inside
   a car key", is a `breakdown`. "What happens if a million mosquitoes bite you" is `zack-d-films`. "Why does your
   stomach growl" is `stick-figure`. "How many steps to walk around the Earth" is `minimal-graphics`.
4. "Why" splits two ways: a hidden cause inside a body or thing ("why does my knee click") goes to `zack-d-films`; an
   everyday thing people do or that happens to people ("why do we yawn at the same time") goes to `stick-figure`.
5. If two styles still fit equally, take the one higher in the table.
6. If none fits well, pick the closest by what the idea is really about: a hidden cause goes to `zack-d-films`, a
   number idea to `minimal-graphics`, an everyday situation to `stick-figure`, a thing to `breakdown`, places to
   `map-route`, a set of values to `graph`.
7. If the person names a style ("use the graph", "as a stick figure", "Use my breakdown skill"), use that style. No
   reason needed.

**When to ask (almost never)**

Ask one short question only when you truly cannot go on:

- There is no idea at all ("animate this" with nothing attached). Ask: "What should I animate?"
- A route with only one place ("map Times Square"). Ask: "Where from?"

Everything else: decide and go. A vague idea gets its most visual version. A chart with no numbers gets clearly
labelled example numbers; say they can send their own. A product with no photo gets the most typical version of it.
These rules win over the "don't ask questions" line inside each style file.

## What to do, every time

1. **Pick the style** with the table above. Say it in one line, with a short reason:
   `Style: graph, because you gave me four months of numbers and the biggest lands last.`
2. **Read the style file and its example**, both in full, before writing anything:
   `styles/<style>.md` (the rules) and `examples/<style>.html` (the look, the timing and the craft level). The
   examples are long; read them for the look and the timing, then write your own.
3. **Write the brief yourself.** It's the part the person would otherwise have had to write, so always show it
   to them (before the file, or in the hand-over message if you went straight to building). Keep it to these lines:
   - **Subject:** what we see, in one line.
   - **0 to 1.2 s:** the opening.
   - **1.2 to 1.6 s:** the payoff someone gets in one look.
   - **1.6 to 4 s:** what keeps building.
   - **4 to 6 s:** how it keeps moving.
   - **On screen:** the exact words.
   - **Facts:** the real numbers or facts used (their numbers, the maths you computed, distances, parts, science).
     Mark approximate or example ones as approximate or example.
4. **Build it exactly as the style file says.** Every rule in that file applies: the look, the 6 second story, the
   9:16 stage, `window.DURATION = 6` and `window.seek(t)`, the seeded random numbers, real facts, numbers computed in
   the code, no real brand names or logos. The 2D styles (`minimal-graphics`, `stick-figure`, `graph`) use plain
   Canvas 2D with no library. The 3D styles load three.js only from the cdnjs link in the style file, with no add-ons
   (the examples load three.js, add-ons and map data from local paths for our own renderer; yours must not). Don't
   reuse the example's subject unless the person asks for it. Write the whole file yourself, fresh and complete, in
   one go. Don't run scripts to patch a copy of the example.
5. **Do the style file's check** (the frames at 0.5 s, 1.5 s and 3.5 s must look clearly different) and fix the
   timeline before you hand it over. Also check that no two labels sit on the same spot, the words are spelled exactly
   as the person wrote them, numbers add up, and nothing runs off the 1080 x 1920 stage. Do this check by reading
   your own code. Don't run commands or open a browser to test it, so the person never gets asked to approve anything.
6. **Hand it over** (see "Where the file goes"). Your last message always has these four parts, in this order, even
   if you said some of it earlier:
   1. The style line from step 1.
   2. The brief from step 3, with its seven labels (Subject, 0 to 1.2 s, 1.2 to 1.6 s, 1.6 to 4 s, 4 to 6 s,
      On screen, Facts). Never swap it for an explanation of the topic: the animation is the explanation.
   3. The file (or the artifact) and how to watch it.
   4. Exactly two short lines:
      - What to say to change it (slower, bigger, a new color, a different payoff).
      - `Want it in a different style? Try <second best> (<why, in a few words>) or <third best> (<why>). Just say the name.`
      Pick the two next best styles for this idea from the table, not the same two every time.
   Don't open with caveats about testing. Start with the style line.

## Lessons from our own builds

These come from making the reel. They win over anything looser in the style files.

- **`zack-d-films`:** put the subject on a bright blue or teal studio backdrop, so the clay or macro subject pops.
- **`zack-d-films` openers:** when the person gives a topic and not an exact question, make it a NEW "What happens
  when..." or "What happens if..." about the viewer's own body, slightly creepy, with one shocking real number (a
  million mosquitoes biting you: one bite takes about 5 microlitres and an adult has about 5 litres of blood, so about
  1,000,000 bites would drain all of it; tell it as one bite, then the counter races, then the arm is carpeted, then
  the swarm lifts off and the arm is pale). A subject people have seen before works only as a NEW question and a new
  film: a word-for-word repeat of an old opener flopped for us, while a new question on a known subject did well.
  Never repeat a subject they have just seen in this chat or in the examples; pick a fresh one.
- **Every style:** cut soon after the payoff. Once the big reveal has landed, hold it for a beat and end; the viewer
  wants the next one, not a long hold.
- **`map-route`:** use real OpenStreetMap streets and a real walking route (the turns a person would actually walk),
  never a straight line or made-up streets. Distance and minutes come from that route at 5 km/h.
- **`graph`:** real numbers only. Use the person's own numbers exactly as typed. If they gave none, use clearly
  labelled example numbers (as above), never an invented figure passed off as real.

## Where the file goes

- **In the Claude app (claude.ai or the desktop app):** one self-contained HTML file, shown as an artifact so it
  plays right in the chat.
- **In Claude Code or anywhere you write files:** save one self-contained HTML file in the current folder, named
  `skillcase-<two-or-three-word-idea>.html` (for example `skillcase-million-mosquitoes.html`). Then tell the person the file
  name and that they can double-click it to watch it in their browser.

## When they ask for more

- **"Different style" or a style name:** keep the same idea, rewrite the brief for the new style, build again.
- **A change** (slower, new color, different payoff): edit the same animation, keep its style.
- **A new idea:** start again at step 1.

## Writing rules for anything the person reads

- Plain, friendly English for someone who has never opened a terminal. No jargon in the chat.
- Short. The brief is a few lines, not an essay.
- Write ranges with "to" ("25 to 150"), in the chat and on screen.
- No emojis.
