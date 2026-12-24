import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
import { beats } from "../src/rules.ts";
const host = await preview({
  base: "/drug-hipster/",
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
let browser, p;
const url = "http://127.0.0.1:4192/drug-hipster/";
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


  await p.evaluate(()=>{
    const s=window.game.scene.getScenes(true).at(-1)
    if(!s)throw Error('Title unavailable')
  })
  await key('Enter');await room(0)
  await p.evaluate(()=>{
    const k='atelier.save.v1', s=JSON.parse(localStorage.getItem(k))
    s.sky=2;s.coins=8
    localStorage.setItem(k,JSON.stringify(s))
  })
  async function resume(){
    await p.reload();await wait(()=>window.world()?.children.length>=8);await delay(550)
    await key('Enter');await room(0)
  }
  await resume()
  await target('行商');await panel('cache');await shot('rc-trader')
  await click(640,596);await wait(()=>window.world().s.coins===2)
  await resume()
  assert(await p.evaluate(()=>window.world().s.bag[0]===2&&!window.world().targets.some(t=>t.label==='行商')))
  for(const id of [2,3,4])await collect(id)
  await travel(1);await travel(0)
  assert(await p.evaluate(()=>window.world().targets.some(t=>t.label==='旅匣')))
  assert.deepEqual(errors,[])
  console.log('PASS vendor purchase, restoration, new encounter')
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
