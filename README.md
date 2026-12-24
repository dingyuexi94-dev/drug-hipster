# Drug Hipster — Tales of the Herbal Atelier
### 药界潮人 · 百草奇遇

![Lotus crest and playable title screen](docs/rc-english.png)

[Play in English](https://dingyuexi94-dev.github.io/drug-hipster/#en) · [中文试玩](https://dingyuexi94-dev.github.io/drug-hipster/) · Live Demo links activate after Pages deployment &nbsp; | &nbsp; **3.0.0-rc.1** · Browser game · 简体中文 / English

A lantern festival is coming to Willow Creek. Gather imaginary flowers, stitch a keepsake and decide whether the best piece belongs in your shop or in a friend's hands.

| Explore the meadow | Discover Firefly Vale |
| --- | --- |
| ![Meadow](docs/meadow.png) | ![Firefly Vale](docs/grove.png) |
| ![A gift for the trail keeper](docs/rc-npc.png) | ![Silk discovery](docs/rc-discovery.png) |

## Origin and authorship

BioLink began as a team entry in the Kean University Business Plan Competition. Our BioLink team earned second place and won the audience vote. The team concept combined a wearable glucose-monitoring idea with family connections and playful participation. The awards belong to that competition entry.

After the competition I independently directed this reinterpretation as a standalone fantasy craft game. My work includes the choice of theme, design priorities, playtesting feedback and portfolio curation. AI assistance supported implementation, illustration generation, iteration, automated testing and documentation. The original team presentation and business materials are excluded. The game contains fictional plants and decorative gifts. It makes no medical claims and handles no patient data.

## A craft worth passing on

The three workshop activities ask for timing, visual memory and balance. Try the loom, stamp a remembered pattern or move bells until they hang level. A failed attempt keeps your materials. Separate experiments trade a second use for each flower against immediate order progress.

Song ties trail markers, Shuyao preserves family notes, Yan works with uneven cups and Xiaoman lights the night market. Each has a favorite piece. Their roles in the final gathering reflect gifts you actually made. The shop protects upgrade money, including a 25-coin shortfall in chapter two. Spend the rest on displays or save it for a travelling merchant.

![Finale from the twelve-order run](docs/finale.png)

## Technical design

Phaser 3 handles the fixed-camera scenes, tile collisions, pointer routes and animation. TypeScript modules separate save and economy rules from the panel UI and scene choreography. Vite builds a static distribution with relative asset URLs. See [architecture](docs/architecture.md), [production checks](docs/tests.md) and [art and audio credits](docs/assets.md).

## Play locally

Use Node.js 24 and npm. A fresh checkout needs `npm ci`. Start the game with `npm run dev` and open the localhost address printed by Vite. For the production version, run `npm run build` followed by `npm run preview`. Use HTTP rather than opening index.html from disk.

## GitHub Pages

The ready-to-serve game is in **docs/**. Once the repository contents are on the main branch of **dingyuexi94-dev/drug-hipster**, open **Settings → Pages → Deploy from a branch**, choose **main** and **/docs**, then save. Keep the hidden docs/.nojekyll file. No hosted build step is required. See [GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

For a local static check without npm, run `python -m http.server 8080 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8080/. The repository root index.html is the Vite development entry. Keep docs/art and the screenshot gallery when rebuilding. The Vite configuration preserves them and writes docs/index.html and docs/assets/game.js.

## A short visit

Choose **Quick Demo** (D) for a fresh session in memory. Tap the cache below the meadow path. Choose silk with a Rainbell, then gather the sparkling Ember. Use 3 to reach the workshop, tap the loom and stitch the first pouch. Visit the shop with 4, tap the counter, deliver and close. Use X to pick a wall slot and hang the free lamp. Tap the visit hint or press R to review results, retry, continue exploring or return to the title. Story mode (Enter) keeps its own browser save. Use L at the title to change language. The English URL ends in #en.

For a detour, bring Ember and Ginkgo to the workshop and press X. Leave a gap between matching flowers in the same row. Choose cotton or spend silk for a fine piece. The folio records discoveries. Give two matching keepsakes to a villager for a display emblem, or sell through Shop Decor. Gold highlights demand. After opening a cache, gather three patches and return outdoors to refresh the encounter. A twilight trader may offer materials. Optional spending reserves funds for the next upgrades.

![Experiment](docs/rc-lab.png)
![Shop](docs/rc-decor.png)

## Your first commission

1. Press Enter or tap the jade button. Find the two plants named at the upper left. The first sachet needs the red cluster and the blue bell-shaped flowers. Sparkles highlight missing materials. Tap a plant to walk over and gather it.
2. Open the travel map and choose the lower-left workshop. Approach the fabric bench. Choose the first blueprint and stitch when the needle crosses the gold band. Misses widen the band. Leaving or failing keeps your materials.
3. Go to the shop and tap the counter. Deliver the sachet for coins, experience and optional loyalty points. Pick the next commission. Complete all three, then buy the shop upgrade at the counter.
4. Cross the eastern bridge into Firefly Vale after the first upgrade. The archive lets you move extra plants into storage. Withdraw them before crafting. Replenishing plants have randomized timers. The best route depends on what has regrown.
5. Finish twelve orders to celebrate the festival. Random commissions continue afterwards. The optional BioLink souvenir in the satchel has no real monetary value.

![Gathering](docs/meadow.png)

## Controls

| Action | Keyboard | Touch / mouse |
| --- | --- | --- |
| Walk | WASD or arrows | Tap the ground |
| Gather, talk, open a station | E or Space nearby | Tap the target |
| Travel | M, or 1–4 outside menus | Map and destination |
| Journal, orders | B, Q | Upper toolbar |
| Menu choices | Arrow keys, Enter, or numbered actions | Tap an option |
| Close / satchel | Escape | Close or upper right satchel |
| Experiment or decorate | X in workshop or shop | Top-right action |
| Quick Demo recap | R | Visit ribbon |
| Stitch | Space | Tap the stitch button |

Use a landscape display on phones. Portrait fits the full scene with letterboxing. The satchel includes sound, fullscreen where supported, a short control guide, optional point redemption and a two-step reset.

## Craft disciplines

- **Brocade sachets** need a sequence of timed stitches. Advanced needle positions are shuffled.
- **Pressed bookmarks** ask you to remember a motif order. A wrong seal reveals the pattern again. Replay the pattern freely.
- **Hanging chimes** have sliding knots. Balance weight times distance on each arm before tightening the string.

[Archive](docs/archive.png) · [Journal](docs/journal.png) · [Workshop](docs/workshop.png) · [Blueprints](docs/blueprints.png) · [Stitching](docs/stitch.png) · [Balance](docs/balance.png) · [Shop](docs/shop.png) · [Orders](docs/orders.png) · [Firefly Vale](docs/grove.png) · [Touch viewport](docs/touch.png)

## Progress and scope

The target is a relaxed 10–20 minute first playthrough, not a measured playtime. There are four core locations, one unlocked gathering area, four recurring villagers, twelve fictional plant collectibles, six illustrated gift variants across three disciplines, three shop upgrades and a repeatable post-festival mode. Select English or Simplified Chinese on the title screen. This is a compact game demo with fixed-screen locations, not an open-world simulation.

A single browser-local save stores the current room, inventory, collections, respawn deadlines, orders, rewards and sound choice. Unfinished craft actions and exact avatar coordinates are transient. Refresh returns to the title, then Continue reopens the room. Site data deletion, browser profiles and changes in host or port affect save availability. There is no cloud backup.

This is an independent reinterpretation of the game engagement idea from the BioLink business competition. The project includes no product dashboard, original team presentation, medical data, old media, remedies or treatment mechanics. All craft combinations are fantasy art commissions.

## Development

`npm test` runs pure economy and route checks followed by a Playwright run against the production build. Run `npm run build` first. Use installed Windows Chrome, set CHROME_PATH, or provide Playwright Chromium. Set ATELIER_FULL=1 for the longer interactive campaign. Run `npm run test:rc` for the new systems. Browser tests use loopback ports 4187, 4189, 4191 and 4192 and write temporary screenshots in test-results/.

[Architecture](docs/architecture.md) · [Asset register](docs/assets.md) · [Verification](docs/tests.md)

## Limits and publication

Human first-play timing and satisfaction remain unmeasured. Tests use Chromium with simulated touch. Safari, physical phones, WebGL rendering and public hosting need separate checks. Effects are adjustable. No music recording is included. Some crafts share icons, portraits use gesture animation and the shop has three safe display positions. See [next steps](NEXT_STEPS.md).

The candidate is local. Third-party notices accompany the build. No project license or right to redistribute competition materials is granted here.
