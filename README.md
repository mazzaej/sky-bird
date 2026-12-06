# Sky Bird

An original browser game in one file. You're a bird: eat bugs and berries, gobble smaller birds, flee bigger ones, and dodge storm clouds. Become the top bird in the sky.

## Play locally
```bash
cd ~/sky-bird && python3 -m http.server 8765
```
Then open http://localhost:8765.

## Features
- Mouse, touch (with a boost button) and keyboard (WASD/arrows + Space).
- 26 AI birds that hunt, flee and avoid storms.
- Bird names are colored: green = you can eat it, red = run.
- Power-ups: 🛡️ Shield, 🧲 Magnet, ⚡ Turbo. Combo multiplier for chained eats.
- Storm clouds shrink you, a day/night sky cycle, a crown for the top bird, a leaderboard and a minimap.
- Best score and name are saved on the device. A share button for word of mouth.
- Sound with a mute toggle. Pauses when the tab is hidden.

## Ads (making money)
Three ad placements are already wired in `index.html`:
1. **Rewarded:** "Watch an ad to revive" on the game-over screen (once per run). This earns the most.
2. **Interstitial:** between rounds, every 2nd "Play again".
3. **Banner:** on the menu and game-over screens only, never during play.

To switch them on:
1. Host the game on your own domain (see Deploy).
2. Apply for Google AdSense, then sign up for **H5 Games Ads** (Google's Ad Placement API for web games).
3. In `index.html`, set `AD_CLIENT = 'ca-pub-…'`, and `BANNER_SLOT` to a display ad unit id.
4. Put an `ads.txt` file at the site root: copy `ads.txt.example` and fill in your publisher id.

While `AD_CLIENT` is empty, a fake 3-second "ad" stands in so you can test revive.

**Faster path to revenue:** submit the game to portals like CrazyGames, Poki or GameDistribution. They bring the players and run the ads for a revenue share. Each one has its own SDK, which you'd swap into the `Ads` object in `index.html`.

## Deploy
It's a static site, so any static host works: Netlify Drop (drag the folder), Cloudflare Pages, GitHub Pages or Vercel. Point a custom domain at it before you apply for AdSense.
