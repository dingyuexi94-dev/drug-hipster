# 3.0.0-rc.1 verification · 2026-12-24

Local Windows run with Node 24, Phaser 3.88.2, TypeScript 5.9.3, Vite 7.3.6 and Playwright 1.61.1. The tests launch local Chromium or Chrome with WebGL disabled. Story browser tests use a scoped script interception to observe Phaser and drive actual inputs. The client bundle ships without the test hook.

## Reproduce

```powershell
npm ci
npm run build
$env:ATELIER_FULL="1"
npm test
npm run test:rc
```

Use a local Playwright Chromium installation or set CHROME_PATH. The browser tests write screenshots to ignored test-results/. Run on a working copy if preserving the release checksums. Servers bind to loopback on ports 4187, 4189, 4191 and 4192. Pages preparation used npm ci from the offline cache in a separate working copy.

## Results

| Check | Evidence |
| --- | --- |
| Baseline | The pre-polish build, economic tests and standard browser run passed. The baseline browser route ends after upgrade one. |
| Build | tsc --noEmit and Vite relative build passed. JS 1264.74 kB, 359.78 kB gzip. Vite emits a large chunk warning. |
| Campaign | Full browser run completed 12 orders, 3 upgrades, finale and voucher. Also checked movement, collision, click routing, storage, reload, retry, stitching, stamps, torque, rare gathering, reset and touch. The rules suite covers repeat orders. |
| Visit | Cache, real pickup, stitching, counter sale, free lamp, recap, silk experiment, gift and return to story passed. Verified the prior story save string remained unchanged during play. Tested retry and title exit. Fast automated inputs reached the lamp and recap in about 16 seconds. This is a script duration only. |
| Story and economy | Rules suite covers all gift pairs, two friendship stages, fine sales, duplicate transactions, failed recipe, protected upgrade reserves, saved and moved decor, old saves and invalid extension fields. The browser visit tests one gift. The trader fixture uses eight coins at dusk and verifies purchase, reload and reappearance after three more gathers. |
| Interface | Chinese desktop 1280 × 720 and English title switch tested. Touch emulation at 844 × 390 checked title, field, cache, bag, orders, settings, map, villager, folio, recipes and decor. A 390 × 844 check covers the title. The English checks look for horizontal canvas overflow and remaining Chinese except the language control. |
| Audio | Exercised title effects adjustment and checked preference storage. No music included. Listening quality and physical device volume are unverified. |
| Static build | Production browser tests load under /drug-hipster/. The English suite requests every atlas and both third-party notice files. No public deployment. |

The first retry regression read the scene manager before initialization. The test hook now waits safely through reload. The rerun passed. Screenshot finale.png is the actual twelve-order run. rc-festival-preview.png uses a deliberately seeded collection and friendships for English layout inspection. No fixture is a claim about actual players.

## Open checks

Real-player enjoyment, 3–5 minute pacing, device and browser matrix, WebGL, every translated string, all overlap combinations, simultaneous tabs, externally damaged core saves, live Pages hosting and independent rights review remain open.

## Pages packaging

A relative Vite build places the HTML and bundle under docs. The tests target /drug-hipster/ and request all five WebP sheets and both attribution files. Decoded alpha values and visible RGB values match the PNGs. Chrome canvas comparison over a brown backing showed a maximum difference of one channel step for transparent sheets and zero for the backgrounds. Public hosting remains unverified.
