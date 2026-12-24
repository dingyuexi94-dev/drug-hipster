import assert from "node:assert/strict";
import * as r from "../src/rules.ts";
import { grid, path, plots, grove } from "../src/map.ts";
const s = r.initial();
assert.equal(r.gather(s, 0, 30), 24);
assert(!r.gather(s, 1, 1));
assert(r.move(s, 0, false));
assert(r.move(s, 0, true));
assert(!r.finish(s, 0));
assert(!r.upgrade(s));
assert.equal(r.sell(s, 0), 0);
const game = r.initial();
for (let w = 0; w < 4; w++) {
  for (let n = 0; n < 3; n++) {
    const { gift: g, qty } = game.orders[n];
    for (let i = 0; i < qty; i++) {
      r.formulas[g].forEach((id) => r.gather(game, id, 1));
      assert(r.finish(game, g));
    }
    assert(r.sell(game, n) > 0);
    assert.equal(game.stock[g], 0);
    if (w < 3 || n < 2) assert.equal(r.sell(game, n), 0);
  }
  if (w < 3) assert(r.upgrade(game));
}
assert(game.cleared);
assert.equal(game.level, 3);
assert.equal(game.sold, 12);
assert(r.voucher(game));
assert(!r.voucher(game));
assert(r.balanced(3, 2) && !r.balanced(1, 2));
assert(r.inTime(0.26, 0, 0) && !r.inTime(0.9, 0, 0));
for (const room of [0, 4]) {
  const list = r.beds(game, room);
  list[0].due = 5;
  assert(!r.respawn(game, room, 0, 4));
  assert(r.respawn(game, room, 0, 5));
  const tiles = grid(room);
  for (const [x, y] of room ? grove : plots) {
    const walk = path(tiles, { x: 640, y: 485 }, { x, y });
    assert(
      walk.every(
        (p) => tiles[Math.floor(p.y / 32)][Math.floor(p.x / 32)] === -1,
      ),
    );
    assert(Math.hypot(walk.at(-1).x - x, walk.at(-1).y - y) < 95);
  }
}
console.log(
  "PASS capacity, storage, all recipes, 12 deliveries, 3 upgrades, repeat, coupon, respawn, maps",
);
