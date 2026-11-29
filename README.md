# Mind Gym

Daily adaptive training for **focus**, **processing speed** and **memory**, plus learning the **times tables up to 10 × 10** by memory.

Plain HTML/CSS/JavaScript: no install, no build step, no accounts, no tracking.

## Run it

- **On the PC:** double-click `index.html` (opens in Edge/Chrome). Progress saves in that browser.
- **Optional local server** (adds offline/"install app" support):
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\serve.ps1
  ```
  then open http://localhost:8765

## Your data stays private

All progress is stored in the browser's `localStorage` on that device only. Nothing is uploaded, and nothing about you is in this repo.
To move progress between PC and phone: **Settings → Download backup**, then **Load backup** on the other device. Backups (`mind-gym-backup-*.json`) are ignored by git.

## What's inside

| Area | Game | Based on |
|---|---|---|
| Focus | Arrow Focus | Eriksen flanker task (ignore distractors); reports your "distraction cost" in ms |
| Focus | Hold Fire | Go / no-go (sustained attention, impulse control) |
| Focus | Color Clash | Stroop task, with INK/WORD rule switching at higher levels |
| Speed | Symbol Code | Symbol-digit coding (60 s) |
| Speed | Quick Flash | Useful-field-of-view drill, like the ACTIVE study's speed training |
| Memory | N-Back | Single then dual n-back (working memory) |
| Memory | Pattern Span | Corsi blocks, forwards then backwards |
| Reading (optional) | Paced Reading | A highlight sweeps through a short original story at a set speed, then 4 comprehension questions; speed (140 → 425 wpm) only rises while comprehension stays high |
| Reading (optional) | Word Flash | Recognise a briefly flashed word among look-alikes (form / from / foam / farm) |
| Bonus | Times Tables | Spaced retrieval practice (Leitner boxes), 3 new facts at a time |

**Daily workout** = one game per area (the one you played least recently) + times tables, about 10–15 minutes. Reading can be switched off for the workout in Settings, and Settings has a longer version.

## How difficulty adapts (`js/adaptive.js`)

- 90 %+ accuracy and fast enough = "excellent". **Two excellent sessions in a row → up one level.**
- 75–90 % = stay (the learning zone).
- 65–75 % twice in a row, or under 65 % once → **back off one level**.
- Levels move one step at a time. The first 3 sessions of a game can level up after a single near-perfect (97 %+) session, so you don't start too easy.

Times tables: a fast correct answer (default under 3 s, changeable) moves a fact up a box; review gaps grow 1 → 2 → 5 → 14 days. A mistake sends it back to box 1. Box 4+ = "known by memory". New facts only arrive while fewer than 8 are still being learned, and pause after a session under 70 %.

## Tracking

The **Progress** page shows: day streak, minutes per day (14 days, with your daily goal), this week vs last week, accuracy per area, levels gained/eased off, area scores, a level chart for every game, a times-table mastery grid, past weeks, and a daily log.

## Hosting it (optional, cheap/free)

It's a static site, so any static host works. The repo has no personal data, so it's safe to publish the code:
- **GitHub Pages:** free for public repos (private-repo Pages needs a paid GitHub plan).
- **Cloudflare Pages** or **Netlify:** free, and can deploy from a private repo.

On the phone, open the site and use "Add to Home screen" to get an app-like icon that works offline.

## Honest note on the science

You will clearly get better at the trained tasks. How far that carries over to everyday focus and memory is debated: speed-of-processing training has some of the strongest long-term evidence; working-memory (n-back) transfer is smaller and contested. Spaced, self-tested practice for times tables is well supported. Short sessions most days beat long sessions now and then.
