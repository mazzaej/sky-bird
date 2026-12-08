# Sky Bird

A daily rare-answer game for the browser. You get 7 prompts ("Name a fruit", "Name a dog breed"…), with 25 seconds each. Rare answers score more and make your bird fly higher. Share your emoji result.

## Play locally
```bash
cd ~/sky-bird && python3 -m http.server 8765
```
Then open http://localhost:8765.

## Files
- `index.html`: the game (daily, endless, results, sharing, ads).
- `match.js`: the answer matcher. It forgives case, accents, punctuation, "the/a/an", plurals, typos, swapped letters and doubled letters. A clear typo is fixed automatically ("brocolli" becomes Broccoli). A close or partial answer gets "Did you mean…?" buttons ("golden" offers Golden Retriever).
- `data.js`: 208 categories and about 14,000 answers. Fun ones (movies, TV, music, games, history stars) are marked `f: 1`. Each answer has an estimated popularity, which sets its tier.
- `arcade.html`: a bonus arcade game.
- `test/match.test.js`: matcher tests. Run them with `node test/match.test.js`.
- `test/schedule.test.js`: daily schedule check (flights #1–38 never change; no prompt comes back within about a month; 2–4 fun prompts a day). Run it with `node test/schedule.test.js`.

## Scoring
| Tier | Popularity | Points |
|---|---|---|
| 🐤 Common | 8% or more | 50 |
| 🐦 Solid | 2–8% | 150 |
| 🦜 Rare | 0.4–2% | 300 |
| 🦅 Legendary | under 0.4% | 500 |

You also get a speed bonus of up to +50, and a timeout scores ☁️ 0. As your score climbs, the sky darkens through these zones: Treetops, Low Clouds, Cloud Nine, Jet Stream, Edge of Space, Orbit, The Moon.

## Adding a category
Add categories at the **end** of `data.js` (never insert in the middle or edit a live one's position: past flights are picked by position): `{ p: "Name a …", e: "🙂", f: 1, a: "answer/alias 12|other 3|rare" }`. Use `f: 1` only for fun ones. Changing a category's `f` later reshuffles every day from #39 on, including days already played, so leave it alone once live. The number is the rough % of people who'd give that answer; leave it off for very rare answers. A name that ends in a number needs an explicit number after it. Then add `{ from: <first new day>, n: <new total> }` to `VERSIONS` in `index.html` (from must be a day nobody has played yet) and run both tests. Each 7 new categories add about a day to the gap between repeats.

## Daily schedule
Flights up to #38 used the original 32 categories and stay exactly as they were. From #39 on, a category rests until most others have had a turn: with 208 categories, a prompt comes back after 27 days at the soonest and about 30 on average. Each day picks at random among the most rested categories, with 2 to 4 fun prompts. The pick is seeded by the day number, so everyone gets the same flight.

## Modes and screens
- **Daily flight:** the same 7 prompts for everyone, once a day, with a streak.
- **Archive:** play any past daily. Archive flights don't change your streak.
- **Themed packs:** 7 prompts from one theme. Nature is free; the rest unlock for the day with a rewarded ad.
- **Endless ∞:** 3 feathers 🪶, and you lose one on each timeout.
- **Results:** score out of 3,850, a curve showing how you compare, a flight log (higher = rarer), an altitude guide, Share result, Text a friend, and Keep flying.

The comparison curve uses simulated players: answers are picked by popularity and players vary in skill. It needs real answer data to become a true percentile, and the page says so.

## Sharing and challenges (no login)
Everything lives in the link, so there are no accounts and no server.
- **💬 Text a friend** opens Messages with the result and a challenge link filled in.
- A link like `?f=36&s=1600` opens a "You've been challenged!" card. Your friend plays the same 7 prompts and then sees who won, with their score and yours on the curve. Pack links (`?p=food&q=…`) carry the exact prompts and skip the ad unlock, so a friend can always play. Endless links carry only the score.
- **📣 Share result** sends the score itself. On phones it opens the share sheet with text only, ending in a short `mazzaej.github.io/sky-bird` line. On computers it copies the result; pasted into email or docs, the link is a small hyperlink.
- **💬 Text a friend** opens Messages with the score and the challenge link.
- Links show a small icon-style preview (`twitter:card` summary, no `og:image`), not a big picture card. `og.png` is kept in case you want the big card back. `manifest.webmanifest` and the icons let people add Sky Bird to their home screen like an app.
- To redraw the preview image or icons, run the Chrome commands on `tools/og.html` and `tools/icon.html` (see git history).

**When you deploy:** set `SITE_URL` in `index.html` to your public https address, and update `SHORT_URL` and the `og:url` tag to match.

## Ads (making money)
- **Sticky bottom banner** on every screen. This is the main earner.
- **Rewarded ads:** +1 feather in Endless, and unlocking a themed pack for the day.
- **Interstitial:** before every 2nd Endless or pack run after the first.

To switch them on, host on your own domain, get approved for AdSense and H5 Games Ads, then set `AD_CLIENT` and `BANNER_SLOT` at the top of `index.html` (and in `arcade.html`). Set `SOCIAL` to show a "Follow Sky Bird" card on the results page. Put `ads.txt` (from `ads.txt.example`) at the site root. While `AD_CLIENT` is empty, a fake 3-second ad lets you test the flow.

## Deploy
It's a static site: Netlify Drop, Cloudflare Pages, GitHub Pages or Vercel all work.
