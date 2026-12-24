import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
import { beats } from "../src/rules.ts";
const host = await preview({
  base: "/drug-hipster/",
  preview: { host: "127.0.0.1", port: 4191, strictPort: true },
});
let browser, p;
const url = "http://127.0.0.1:4191/drug-hipster/";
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
  await p.goto(url+"#en");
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

  await start(true)
  async function check(name){
    await delay(300)
    const issues=await p.evaluate(()=>{
      const bad=[]
      function walk(a){
        if(!a.visible||a.alpha===0)return
        if(a.type==='Text'){
          const b=a.getBounds()
          if(a.text!=="中文"&&/[一-龥]/.test(a.text)||b.left< -1||b.right>1281)bad.push([a.text,b.left,b.right])
        }
        if(a.type==='Container')a.list.forEach(walk)
      }
      window.world().children.list.forEach(walk)
      return bad
    })
    console.log(name,issues)
    assert.deepEqual(issues,[])
  }
  await check('title')
  for(const path of ['items.png','people.png','props.png','places.png','grove.png','Phaser-LICENSE.txt','eventemitter3-LICENSE.txt']){
    const result=await p.request.get(url+'art/'+path.replace('.png','.webp'))
    assert(result.ok()&&(await result.body()).length>1000,path)
  }
  await p.setViewportSize({width:390,height:844});await check('portrait title')
  await p.setViewportSize({width:844,height:390});await delay(350)
  await click(579,523,true);await room(0);await check('field')
  await target('旅匣',true);await panel('cache');await check('cache');await click(413,508,true)
  for(const [x,y,name] of [[893,52,'bag'],[1046,52,'orders'],[1196,52,'settings'],[114,661,'map']]){
    await click(x,y,true);await panel(name);await check(name);await click(1082,103,true);await delay(280)
  }
  await target("松伯",true);await panel("npc");await check('npc');await click(1082,103,true)
  await delay(300);await click(114,661,true);await panel('map');await click(409,557,true);await room(2)
  await click(1150,135,true);await panel('lab');await check('lab');await shot('rc-touch')
  await click(1082,103,true);await delay(250);await target("制作礼品",true);await panel("recipes");await check('recipes')
  await click(1082,103,true);await delay(200);await travel(3);await click(1150,135,true);await panel('decor');await check('decor')
  assert.deepEqual(errors,[])
} catch (e) {
  if (p && !p.isClosed()) {
    await shot("english-failure");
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
