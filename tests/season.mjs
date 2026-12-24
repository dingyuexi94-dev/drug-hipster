import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
import { beats } from "../src/rules.ts";
const host = await preview({
  base: "/drug-hipster/",
  preview: { host: "127.0.0.1", port: 4189, strictPort: true },
});
let browser, p;
const url = "http://127.0.0.1:4189/drug-hipster/";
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

  await shot("rc-title")
  await click(577,612);await delay(300);await click(640,367)
  assert.equal(await p.evaluate(()=>localStorage.getItem('atelier.fx')),'4')
  await shot('rc-settings');await click(640,459);await delay(300)
  await key('Enter');await room(0)
  const before=await p.evaluate(()=>localStorage.getItem('atelier.save.v1'))
  await p.reload();await wait(()=>window.world()?.children.length>=8);await delay(500)
  const now=Date.now()
  await click(579,523);await room(0)
  await target('旅匣');await panel('cache');await shot('rc-cache')
  await click(846,508);await collect(0)
  await travel(2);
  await shot("quick-workshop");
  await target("制作礼品");
  await panel("recipes");
  await shot("quick-blueprints");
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
  await shot("quick-stitch");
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

  await click(489,568);await room(3);await target("委托柜台");await panel("orders")
  await click(987,249);await wait(()=>window.world().s.sold===1)
  await key('Escape');await delay(200);await key('x');await panel('decor');await click(240,399);await room(3)
  await wait(()=>window.world().s.owned[0]);await shot('rc-decor')
  await key('r');await panel('recap');await shot('rc-recap');await click(640,543);await delay(350)
  console.log('Quick seconds',(Date.now()-now)/1000)
  await travel(0);await collect(0);await collect(2);await travel(2);await key('x');await panel('lab')
  await click(260,310);await click(552,310);await click(435,572);await shot('rc-lab')
  await click(825,572);await panel('discovery');await delay(500);await shot('rc-discovery')
  await key('Escape');await delay(150);await travel(0);await target('松伯');await panel('npc');await click(813,410)
  await wait(()=>window.world().s.bond[0]===1);await shot('rc-npc')
  assert.equal(await p.evaluate(()=>localStorage.getItem('atelier.save.v1')),before)
  await key('Escape');await delay(320);await key('r');await panel('recap')
  await click(360,543);await p.waitForLoadState('load');await room(0)
  assert(await p.evaluate(()=>window.world().s.quick&&window.world().s.sold===0&&window.world().s.bond[0]===0))
  await key('r');await panel('recap');await click(920,543)
  await wait(()=>window.world()?.children.length>=8&&!window.world()?.pan);await delay(450)
  await click(1160,54);await wait(()=>document.documentElement.lang==='en');await wait(()=>window.world()?.children.length>=8);await delay(500)
  await shot('rc-english');await key('Enter');await room(0);await shot('rc-field')
  await key('q');await panel('orders');await shot('rc-orders')
  await key('Escape');await delay(250)
  await p.evaluate(()=>{const w=window.world();Object.assign(w.s,{bond:[2,2,2,2],known:[true,true,true,true],slots:[0,3,5],sold:12});w.pan.finale()})
  await panel('final');await delay(520);await shot('rc-festival-preview')
  assert.deepEqual(errors,[])
  console.log('PASS cache, demo isolation, decor, experiment, friendship, English boot')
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
