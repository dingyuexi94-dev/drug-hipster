import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
import { beats } from "../src/rules.ts";
const host = await preview({
  base: "/drug-hipster/",
  preview: { host: "127.0.0.1", port: 4187, strictPort: true },
});
let browser, p;
const url = "http://127.0.0.1:4187/drug-hipster/";
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
async function start(mobile = false) {
  p = await browser.newPage({
    viewport: mobile
      ? { width: 844, height: 390 }
      : { width: 1280, height: 720 },
    hasTouch: mobile,
  });
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  // Expose only the game reference to the local test page, with no changes to disk or game rules.
  await p.route("**/assets/*.js", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /new [\w$]+\.Game\(\{type:[\w$]+\.AUTO,parent:"game"/,
      "window.game=$&",
    );
    await route.fulfill({ response, body });
  });
  await p.addInitScript(() => {
    window.world = () => window.game?.scene?.getScenes(true).at(-1);
  });
  await p.goto(url);
  await wait(
    () =>
      window.world()?.textures.exists("props") &&
      window.world()?.children.length >= 8,
  );
  await delay(350);
}
async function click(x, y, touch = false) {
  const box = await p.locator("canvas").boundingBox();
  const a = box.x + (x * box.width) / 1280,
    b = box.y + (y * box.height) / 720;
  if (touch) await p.touchscreen.tap(a, b);
  else await p.mouse.click(a, b);
  await delay(90);
}
const key = (k) => p.keyboard.press(k),
  wait = (fn, arg, timeout = 9000) => p.waitForFunction(fn, arg, { timeout });
const panel = async (m) => { await wait((m) => window.world()?.pan?.mode === m, m); await delay(210) };
const room = async (r) => {
  await wait(
    (r) =>
      window.world()?.r === r &&
      window.world()?.player?.active &&
      !window.world().changing,
    r,
  );
  await delay(390);
};
const travel = async (r) => {
  await key(String(r + 1));
  await room(r);
};
const shot = async (n) => {
  await delay(200);
  await p.screenshot({ path: "test-results/" + n + ".png" });
};
const target = async (name, touch = false) => {
  const coords = await p.evaluate((name) => {
    let t = window.world().targets.find((a) => a.label === name);
    return [t.x, t.y - 35];
  }, name);
  await click(...coords, touch);
};
const collect = async (id, touch = false) => {
  const [x, y, n] = await p.evaluate((id) => {
    const w = window.world(),
      a = w.targets.find(
        (a) =>
          a.object.texture.key === "items" &&
          a.object.visible &&
          Number(a.object.frame.name) === id,
      );
    if (!a) throw Error("no plant " + id);
    return [a.x, a.y - 36, w.s.bag[id]];
  }, id);
  await click(x, y, touch);
  await wait(([id, n]) => window.world()?.s?.bag[id] > n, [id, n]);
};
try {
  const exe = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || (existsSync(exe) ? exe : undefined),
    args: ["--disable-webgl"],
  });
  await start();
  await shot("title");
  await key("Enter");
  await room(0);
  await shot("meadow");
  await p.keyboard.down("w");
  await wait(() => window.world().player.y < 300);
  await delay(1100);
  await p.keyboard.up("w");
  const y = await p.evaluate(() => window.world().player.y);
  assert(y >= 189 && y < 250, "collision at " + y);
  console.log("PASS movement + terrain collision", y);
  for (let j = 0; j < 6; j++) {
    await collect(j);
    console.log("gather", j);
  }
  await travel(1);
  await shot("archive");
  await target("寄存花材");
  await panel("bag");
  await shot("journal");
  await click(841, 558);
  await wait(() => window.world().s.vault[0] === 1);
  await click(1018, 558);
  await wait(() => window.world().s.vault[0] === 0);
  await key("Escape"); await delay(210);
  await p.reload();
  await wait(() => window.world()?.children.length >= 8);
  await key("Enter");
  await room(1);
  assert(await p.evaluate(() => window.world().s.bag[0] > 0));
  console.log("PASS archive and reload");
  await travel(2);
  await shot("workshop");
  await target("制作礼品");
  await panel("recipes");
  await shot("blueprints");
  await click(341, 296);
  await panel("craft");

  await wait(
    () =>
      window
        .world()
        .pan.layer.list.find((o) => o.type === "Rectangle" && o.height === 80)
        .x > 800,
  );
  await key("Space");
  await panel("craft");
  await shot("stitch");
  for (const t of beats) {
    await wait(
      (x) =>
        Math.abs(
          window
            .world()
            .pan.layer.list.find(
              (o) => o.type === "Rectangle" && o.height === 80,
            ).x - x,
        ) < 28,
      310 + t * 660,
    );
    await key("Space");
    await delay(110);
  }
  await panel("success");
  await click(790, 568);
  await panel("recipes");
  await click(641, 296);
  await panel("craft");
  const seq = await p.evaluate(() =>
    window
      .world()
      .pan.layer.list.filter((o) => o.y === 361)
      .map((o) => Number(o.frame.name)),
  );
  assert.equal(seq.length, 3);
  await delay(3120);
  for (const j of seq) await click(396 + [0, 2, 4, 7].indexOf(j) * 163, 473);
  await panel("success");
  await click(790, 568);
  await click(941, 296);
  await panel("craft");
  await shot("balance");
  await click(640, 509);
  await panel("craft");
  for (const x of [361, 361, 919, 919, 919, 640]) await click(x, 509);
  await panel("success");
  console.log("PASS stitching, stamp sequence, torque and recovery");
  await click(489, 568);
  await room(3);
  await shot("shop");
  await target("委托柜台");
  await panel("orders");
  await shot("orders");
  for (const y of [249, 376, 503]) await click(987, y);
  await wait(() => window.world().s.sold === 3);
  await click(640, 611);
  await wait(() => window.world().s.level === 1);
  await delay(900);
  assert(await p.evaluate(() => window.world().s.coins === 35));
  await travel(0);
  await target("东桥");
  await room(4);
  await shot("grove");
  await collect(10);
  console.log("PASS sale, level, locked-area travel and rare pickup");
  if (process.env.ATELIER_FULL) {
    for (let w = 1; w < 4; w++) {
      const orders = await p.evaluate(() => window.world().s.orders);
      const needs = Array(12).fill(0);
      for (const o of orders) {
        const [j, k] = [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 8],
          [7, 9],
          [10, 11],
        ][o.gift];
        needs[j] += o.qty;
        needs[k] += o.qty;
      }
      await travel(0);
      for (let id = 0; id < 12; id++) {
        if (id === 8) {
          await target("东桥");
          await room(4);
        }
        while (
          (await p.evaluate((id) => window.world().s.bag[id], id)) < needs[id]
        ) {
          await wait(
            (id) =>
              window
                .world()
                .targets.some(
                  (a) =>
                    a.object.visible &&
                    a.object.texture.key === "items" &&
                    Number(a.object.frame.name) === id,
                ),
            id,
            41000,
          );
          await collect(id);
        }
      }
      await travel(2);
      await target("制作礼品");
      await panel("recipes");
      for (const o of orders)
        for (let z = 0; z < o.qty; z++) {
          const g = o.gift;
          await click(341 + 300 * (g % 3), 296 + 211 * Math.floor(g / 3));
          await panel("craft");
          if (g % 3 === 0) {
            for (let j = 0; j < 12; j++) { if(await p.evaluate(()=>window.world().pan.mode==="success")) break;
              await wait(() => {
                const rects = window
                  .world()
                  .pan.layer.list.filter(
                    (o) => o.type === "Rectangle" && o.y === 385,
                  );
                return (
                  rects.length === 2 && Math.abs(rects[0].x - rects[1].x) < 34
                );
              });
              await key("Space");
              await delay(260);
            }
          } else if (g % 3 === 1) {
            const seq = await p.evaluate(() =>
              window
                .world()
                .pan.layer.list.filter((o) => o.y === 361)
                .map((o) => Number(o.frame.name)),
            );
            await delay(3600);
            for (const j of seq)
              await click(396 + [0, 2, 4, 7].indexOf(j) * 163, 473);
          } else {
            for (const x of g === 5
              ? [361, 361, 919, 640]
              : [361, 361, 919, 919, 919, 640])
              await click(x, 509);
          }
          await panel("success");
          await click(790, 568);
          await panel("recipes");
          console.log("crafted", g, z + 1);
        }
      await key("Escape"); await delay(210);
      await travel(3);
      await target("委托柜台");
      await panel("orders");
      for (const y of [249, 376, 503]) await click(987, y);
      await wait((n) => window.world().s.sold === n, (w + 1) * 3);
      if (w < 3) {
        await click(640, 611);
        await wait((l) => window.world().s.level === l, w + 1);
        await delay(900);
      } else {
        await panel("final");
        await delay(2000);
        await shot("finale");
        await key("Escape"); await delay(210);
        await key("Escape"); await delay(210);
        await panel("settings");
        await click(640, 493);
        await wait(() => window.world().s.coupon);
        await key("Escape"); await delay(210);
      }
      console.log("PASS full campaign wave", w + 1);
    }
  }
  await key("Escape"); await delay(210);
  await panel("settings");
  await click(640, 606);
  await panel("reset");
  await click(820, 527);
  await room(0);
  assert.equal(await p.evaluate(() => window.world().s.xp), 0);
  await p.close();
  await start(true);
  await click(274, 523, true);
  await room(0);
  await collect(0, true);
  await shot("touch");
  await click(114, 661, true);
  await panel("map");
  await click(409, 557, true);
  await room(2);
  assert.deepEqual(errors, []);
  console.log(
    "PASS reset, landscape touch, scene transition, nested production base",
  );
} catch (e) {
  if (p && !p.isClosed()) {
    await shot("failure");
    console.log(
      await p.evaluate(() => {
        let w = window.world?.();
        return [
          w?.r,
          w?.pan?.mode,
          w?.player?.x,
          w?.player?.y,
          w?.route?.length,
          w?.s?.bag,
        ];
      }),
    );
  }
  throw e;
} finally {
  await browser?.close();
  host.httpServer.close();
}
