# Architecture

## Rendering and input

Vite bundles a Phaser 3 application. The HTML shell contains a canvas mount and a portrait hint. Title, world, inventory, conversations, commissions, shop and craft interactions are Phaser display objects. All scenes use 1280 × 720 design coordinates and FIT scaling. The engine chooses WebGL or Canvas.

```text
Boot → textures and directional animations → title
  → saved World scene or meadow
      → meadow ↔ eastern bridge ↔ Firefly Vale
      → archive / workshop / shop via travel map
      → nearby interaction or routed tap
         → Panels → craft / storage / sale / upgrades
              → rules → local save → HUD and scene feedback
```

- **src/main.ts** creates distinct Phaser Scene instances for each location. Map travel restarts a location with the same state. Sprite depth follows foot position. Arcade Physics resolves the small foot collider against a hidden TilemapLayer. World targets handle taps and nearby actions.
- **src/map.ts** describes 32-pixel walkability cells and furnishing barriers. Breadth-first routing searches reachable cells and follows orthogonal waypoints. A tap on a blocked prop targets an adjacent reachable cell. Keyboard movement cancels the pending path.
- **src/art.ts** defines source frame rectangles, four walking animations, ornate panels and short Web Audio cues. The WebP sheets are packed originals. Frame cuts happen at runtime.
- **src/panels.ts** manages modal layers, button focus, dialogue, collection browsing, storage, crafts and transactions. Timers stop when the player leaves a craft. The overlay intercepts pointer input, and active dialogs suspend walking.
- **src/rules.ts** holds recipes, commissions, stock transfers, progression, save validation, respawns and craft predicates. Inventory is deducted on successful completion only. A paid flag blocks duplicate sales. A full bag can be relieved at the archive. The four planned order sets precede random repeat orders.

## Balancing

The base bag has 24 slots, increasing by six each upgrade. Standard plants respawn in 13–27 seconds and rare valley plants in 22–36 seconds. Node placement is shuffled when establishing a save. Species remain tied to their patches afterwards so players can learn routes. All required species have guaranteed patches. Yield can include one extra item. Orders pay ten loyalty points each. A single cosmetic voucher costs 100 points.

The first three rounds pay 155, 205 and 354 coins. Required upgrades cost 120, 230 and 320. Carrying the remaining coins forward leaves 35, 10 and 44 after each upgrade. No transaction is required to play the crafting challenges. Shop appearance changes with tier. Experience is a record of play, while completed orders and gold determine the shop tier.

## Limitations

Story key atelier.save.v1, separate effects preference atelier.fx, no external calls or concurrent-tab merge. Storage failures fall back to current-session play and display a warning. Quitting mid-craft discards that attempt. Scene art is illustrated rather than a procedurally generated landscape. The tile grid supplies navigation and collision, while the painted layers supply visual detail. Web Audio may require a gesture. There is no recorded music track.

## Festival update

The title selects persisted Story or transient Quick Demo. Both use the same scenes. The save boundary skips writes for Quick Demo including reset. Story reads the legacy key with defaults for missing fields. Completed actions commit through World. Cache claims set nextCache to the current gather count plus three. Travel into either field after that threshold chooses a different sky. Sky also shifts the four-item demand index with the order wave.

Experiment pairs accept either order and require two distinct available plants. Failed attempts spend nothing. Fine pieces use silk. Gifts consume plain quality first, sales consume fine first. Base proceeds are 18, plus 24 for silk and 12 during high demand. Two gifts unlock an emblem. All displays use fixed anchors without input or physics bodies.

Optional purchases keep the current upgrade cost less outstanding guaranteed revenue, plus 25 during the first wave to cover the next deficit. Future orders never require optional loot. The locale layer translates Phaser text at render time while retaining internal Chinese target identifiers for routing. New panels also use bilingual literals.

## Release candidate

The ritual module composes UI and effects using existing atlas frames. Discovery, gifting and finale read current progress. A transient Phaser registry message survives a shop scene restart to report the actual debit. Wall decor never modifies the collision grid. The title supports language hashes and a one-use quick retry query removed by history replacement. The Web Audio amplitude preference is independent of story progression. The optional fields loaded from older saves are checked for length, type and range before merging defaults.

The development entry reads ./docs/art/. The production entry reads ./art/ relative to the site directory. vite.config.mjs disables automatic output cleanup so curated screenshots and assets survive rebuilds.
