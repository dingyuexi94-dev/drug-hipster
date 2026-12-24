# Asset register

All five PNG sheets were newly generated for this project with OpenAI image generation from original text prompts. No competition files, outside game screenshots, recognizable franchise characters, downloaded sound packs or commercial font files were supplied as references. Generated art is disclosed here rather than described as hand-drawn. No independent exclusivity or trademark clearance has been performed.

| File | Purpose |
| --- | --- |
| docs/art/places.webp | Four environment plates: a sunlit meadow, drawer archive, artisan workshop and lantern shop |
| docs/art/grove.webp | Moonlit wisteria valley and eastern stream |
| docs/art/people.webp | Four rows of heroine poses with a villager in the fourth column of each row |
| docs/art/items.webp | Twelve collectible plant motifs, three gift symbols and a brass coin |
| docs/art/props.webp | Peach tree, stones, silk lantern, archive stand, workbench, shop counter, chest, direction sign and vase |

The original PNGs are retained in the private development archive. The distribution uses lossless WebP encoded with libwebp. Phaser cuts atlas frames in memory. Styling, game UI, particle effects, water highlights, choreography and typography are implemented in the project. Fonts are resolved from the system. Short feedback tones are synthesized with Web Audio and no recorded audio is distributed. Variants of the same gift discipline share a symbol.

Phaser and EventEmitter3 are installed through npm. Their upstream MIT notices are copied as docs/art/Phaser-LICENSE.txt and docs/art/eventemitter3-LICENSE.txt so static builds retain them. TypeScript, Vite and Playwright are development tools. No new project-wide license is assigned.

## Festival update

Reuses the five original sheets above, including the storage chest, character frames, plant motifs, gift sprites and hanging lantern. Shop frames, light halos, rain streaks, dusk tint and reveal motion use Phaser primitives and tweens. Audio uses the existing browser oscillator. No new third-party art, fonts, recordings, license grants or external services. The screenshots are captures from local Playwright sessions.

## Release candidate

The playable title renders a custom composition of the existing lotus sprite, gold rule ornaments, system serif lettering, the heroine and the original meadow. The README banner is an in-engine capture. The new particles, lighting and motion reuse the Phaser renderer. No new character artwork or facial frames were sourced. All gallery images are local game captures. The main finale screenshot uses the campaign run. The optional festival preview uses seeded progress for layout testing.

Only pre-existing interaction tones are included, with an adjustable gain. An original instrumental request was made with OpenAI Sound, but the recording could not be saved and reviewed locally. It is excluded from the game and candidate. No external audio files or newly synthesized music are used.
