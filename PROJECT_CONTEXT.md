# Drug Hipster · 3.0.0-rc.1

This independent post-competition game is designed for cozy exploration and culturally inspired craft choices. Keep progression possible without rare loot. Preserve the fixed-camera Phaser game, short prompts, choice of input and browser-only storage.

## Entry points

Use Node 24 with npm ci and npm run dev. Start the story with Enter. D starts a fresh in-memory visit. L reloads the title in the other language. X opens the workshop folio or shop displays. R opens visit results during Quick Demo. The first story button changes to Continue when a journey is in progress. The satchel has a confirmed reset for story mode.

## Code map

- main.ts owns Boot, World, lighting, actor motion, gathering and travel. map.ts owns walkability and path search.
- art.ts handles atlas frames, shared drawing and Web Audio effects. ritual.ts owns the lotus wordmark, settings card, gift stories, discovery effects, visit summary and festival.
- panels.ts handles modal input and recipes. extras.ts implements caches, experiments and display selection. locale.ts translates shared interface strings and exposes bilingual helpers.
- rules.ts owns the campaign and legacy save migration. season.ts owns optional spending, sales, gifts and decor. Story saves remain on atelier.save.v1 with payload version 2. Quick Demo avoids story writes. The independent effects preference is shared.

## Handoff

Read CHANGELOG.md, NEXT_STEPS.md and docs/tests.md. The release directory is a curated copy. Keep private backups and presentation files outside it. Build using npm run build. No hosted repository, deployment or project license is part of this candidate.

Pages uses main /docs. Keep docs/art, docs/.nojekyll, screenshots and notes. Build from the root. No separate dist or public directory is required.
