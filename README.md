# Long Shot ⛳

Daily trivia golf for the browser. You play 7 holes ("Name a fruit", "Name a Disney villain"…), each a par 4, with 20 seconds a shot. The rarer your answer, the better the shot: rare answers make birdies, eagles and holes in one, while common answers find the trees, the bunker or the pond. Each answer plays a short tee-shot animation, then the game moves on to the next hole. At the end you get a real scorecard and your score to par. (The game was called Sky Bird before 10 Dec 2026. The address and saved data still use that name.)

## Play locally
```bash
cd ~/sky-bird && python3 -m http.server 8765
```
Then open http://localhost:8765.

## Files
- `index.html`: the game (daily, endless, the shot animation, scorecard, sharing, ads).
- `match.js`: the answer matcher. It forgives case, accents, punctuation, "the/a/an", plurals, typos, swapped letters and doubled letters. A clear typo is fixed automatically ("brocolli" becomes Broccoli). A close or partial answer gets "Did you mean…?" buttons ("golden" offers Golden Retriever).
- `data.js`: 208 categories and about 14,000 answers. Fun ones (movies, TV, music, games, history stars) are marked `f: 1`. Each answer has an estimated popularity, which sets its tier.
- `arcade.html`: an older bonus arcade game from the Sky Bird days (no longer linked from the home screen).
- `test/match.test.js`: matcher tests. Run them with `node test/match.test.js`.
- `test/schedule.test.js`: daily schedule check (rounds #1–38 never change; no prompt comes back within about a month; 2–4 fun prompts a day). Run it with `node test/schedule.test.js`.

## Scoring
Every hole is a par 4. Popularity is the rough % of players who'd give that answer.

| Result | Popularity | Strokes | Points | Emoji | The shot |
|---|---|---|---|---|---|
| Hole in one | under 0.1% | 1 (−3) | 500 | 🏆 | straight in the cup, confetti |
| Eagle | 0.1–0.5% | 2 (−2) | 400 | 🦅 | lands on the green and rolls in |
| Birdie | 0.5–2% | 3 (−1) | 300 | 🐦 | stops a few feet from the cup |
| Par | 2–6% | 4 (E) | 200 | ⛳ | on the green |
| Bogey | 6–15% | 5 (+1) | 100 | 🌲 | hooked into the trees |
| Double bogey | 15% or more | 6 (+2) | 50 | 🏖️ | in the bunker |
| Triple bogey | no answer in time | 7 (+3) | 0 | 💦 | shanked into the pond |

The round score is strokes to par ("−3", "E", "+5"). Points (plus up to +50 a hole for speed) break ties and drive the "how you compare" curve. The round guide runs from 💦 Ball hawk (+10 or worse) through ⛳ Even par and 🐦 Broke par up to 🏆 Legend of the links (−10 or better). Simulated players finish around +3 on a typical day, and about a third break par.

After the ball stops, the next hole starts by itself after 3 seconds. Enter or the button goes straight away, and tapping the card pauses. During the shot the answer box stays focused but hidden, so phones keep the keyboard up from hole to hole.

Rounds saved before the golf update are shown with the nearest golf result (Legendary → eagle, Rare → birdie, Solid → par, Common → bogey, Missed → triple bogey).

## Adding a category
Add categories at the **end** of `data.js` (never insert in the middle or edit a live one's position: past rounds are picked by position): `{ p: "Name a …", e: "🙂", f: 1, a: "answer/alias 12|other 3|rare" }`. Use `f: 1` only for fun ones. Changing a category's `f` later reshuffles every day from #39 on, including days already played, so leave it alone once live. The number is the rough % of people who'd give that answer; leave it off for very rare answers. A name that ends in a number needs an explicit number after it. Then add `{ from: <first new day>, n: <new total> }` to `VERSIONS` in `index.html` (from must be a day nobody has played yet) and run both tests. Each 7 new categories add about a day to the gap between repeats.

## Daily schedule
Rounds up to #38 used the original 32 categories and stay exactly as they were. From #39 on, a category rests until most others have had a turn: with 208 categories, a prompt comes back after 27 days at the soonest and about 30 on average. Each day picks at random among the most rested categories, with 2 to 4 fun prompts. The pick is seeded by the day number, so everyone gets the same round.

## Modes and screens
- **Daily round:** the same 7 holes for everyone, once a day, with a streak.
- **Archive:** play any past daily. Archive rounds don't change your streak.
- **Themed packs:** 7 holes from one theme. Nature is free; the rest unlock for the day with a rewarded ad.
- **Endless ∞:** 3 balls ⚪, and each ball in the water (a timeout) costs one. Out of balls, a rewarded ad gives you a mulligan.
- **Results:** score to par, strokes and points, a scorecard (circles for birdies and better, squares for bogeys and worse), the comparison curve, a round guide, Share result, Text a friend, and Endless.

The comparison curve uses simulated players: answers are picked by popularity and players vary in skill. It needs real answer data to become a true percentile, and the page says so.

## Sharing and challenges (no login)
Everything lives in the link, so there are no accounts and no server.
- **💬 Text a friend** opens Messages with the result and a challenge link filled in.
- A link like `?f=36&s=1600&g=-3` (points and score to par) opens a "You've been challenged!" card. Your friend plays the same 7 prompts and then sees who won: fewer strokes wins, and points break a tie. Older links without `g` compare on points. Pack links (`?p=food&q=…`) carry the exact prompts and skip the ad unlock, so a friend can always play. Endless links carry only the score.
- **📣 Share result** sends the score itself. On phones it opens the share sheet with text only, ending in a short `mazzaej.github.io/sky-bird` line. On computers it copies the result; pasted into email or docs, the link is a small hyperlink.
- **💬 Text a friend** opens Messages with the score and the challenge link.
- Links show a small icon-style preview (`twitter:card` summary, no `og:image`), not a big picture card. `og.png` is kept in case you want the big card back. `manifest.webmanifest` and the icons let people add Long Shot to their home screen like an app.
- To redraw the preview image or icons, run the Chrome commands on `tools/og.html` and `tools/icon.html` (see git history).

**When you deploy:** set `SITE_URL` in `index.html` to your public https address, and update `SHORT_URL` and the `og:url` tag to match.

## Ads (making money)
- **Sticky bottom banner** on every screen. This is the main earner.
- **Rewarded ads:** a mulligan (+1 ball) in Endless, and unlocking a themed pack for the day.
- **Interstitial:** before every 2nd Endless or pack run after the first.

To switch them on, host on your own domain, get approved for AdSense and H5 Games Ads, then set `AD_CLIENT` and `BANNER_SLOT` at the top of `index.html` (and in `arcade.html`). Set `SOCIAL` to show a "Follow Long Shot" card on the results page. Put `ads.txt` (from `ads.txt.example`) at the site root. While `AD_CLIENT` is empty, a fake 3-second ad lets you test the flow.

## Deploy
It's a static site: Netlify Drop, Cloudflare Pages, GitHub Pages or Vercel all work.
