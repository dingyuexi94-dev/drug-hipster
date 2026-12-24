import {L,tr,english} from "./locale"
import Phaser from "phaser";
export const paper = 0xffebbc,
  ink = "#462b23",
  gold = "#ffdc8e",
  snow = "#fff2d3",
  dark = 0x34202a,
  jade = 0x23574d;
export type Group = Phaser.GameObjects.Container;
export function txt(
  c: Group,
  x: number,
  y: number,
  value: string,
  size = 23,
  color = snow,
  align = 0.5,
) {
  const t = c.scene.add
    .text(x, y, value, {
      fontFamily: "Microsoft YaHei, PingFang SC, sans-serif",
      fontSize: size + "px",
      fontStyle: "bold",
      color,
      padding: { top: 3, bottom: 3 },
      align: align === 0.5 ? "center" : "left",
    })
    .setOrigin(align, 0.5);
  if(english){
    const set=t.setText.bind(t)
    t.setText=((v:string)=>set(tr(String(v)))) as typeof t.setText
    t.setText(value)
    t.setScale(Math.min(1,(size>60?595:x===98?385:x===932?340:x===640?940:900)/t.width))
  }
  c.add(t);
  return t;
}
export function pic(
  c: Group,
  x: number,
  y: number,
  key: string,
  k: number,
  w: number,
  h = w,
) {
  const img = c.scene.add.image(x, y, key, k).setDisplaySize(w, h);
  c.add(img);
  return img;
}
export function block(
  c: Group,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = dark,
  r = 13,
) {
  const g = c.scene.add.graphics().setPosition(x, y);
  g.fillStyle(0x1d1019, 0.55).fillRoundedRect(-w / 2, h / -2 + 5, w, h, r);
  g.fillStyle(fill).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  g.lineStyle(2, 0xdba358).strokeRoundedRect(
    -w / 2 + 1,
    -h / 2 + 1,
    w - 2,
    h - 2,
    r,
  );
  if(h>500){
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        g.fillStyle(0xdba358,.13)
        g.fillEllipse(side*(w/2-42-i*5),-h/2+46+i*12,15+i*3,6)
      }
    }
  }
  if (h > 86) {
    g.lineStyle(1, 0xc98745, 0.73).strokeRoundedRect(
      -w / 2 + 7,
      -h / 2 + 7,
      w - 14,
      h - 14,
      r - 4,
    );
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const px = a * (w / 2 - 15),
          py = b * (h / 2 - 15);
        g.fillStyle(0xd69749);
        g.fillPoints(
          [
            { x: px - 6, y: py },
            { x: px, y: py - 6 },
            { x: px + 6, y: py },
            { x: px, y: py + 6 },
          ],
          true,
        );
      }
  }
  c.add(g);
  return g;
}
export function button(
  c: Group,
  x: number,
  y: number,
  w: number,
  label: string,
  fn: () => void,
  fill = jade,
  h = 53,
  size = 22,
) {
  const a = c.scene.add.container(x, y);
  c.add(a);
  block(a, 0, 0, w, h, fill, 10);
  const caption=txt(a, 0, 0, label, size); caption.setScale(Math.min(1,(w-15)/caption.width));
  a.setSize(w, h)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => a.setScale(1.035))
    .on("pointerout", () => a.setScale(1))
    .on("pointerdown", () => {
      sound(520, 0.06);
      fn();
    });
  return a;
}
export let volume=3
try{volume=Math.max(0,Math.min(4,Number(localStorage.getItem("atelier.fx")??3)||0))}catch{}
export function adjust(){
 volume=(volume+1)%5
 try{localStorage.setItem("atelier.fx",String(volume))}catch{}
 sound(640)
}
let ctx: AudioContext | undefined;
export let silent = false;
export function mute(q: boolean) {
  silent = q;
}
export function sound(hz = 670, d = 0.13) {
  if (silent||!volume) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = hz;
    g.gain.value = 0.055*volume/4;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + d);
  } catch {}
}
export function frames(scene: Phaser.Scene) {
  for (const [key, xs, ys] of [
    ["places", [0, 836, 1672], [0, 470, 940]],
    ["items", [0, 313, 627, 940, 1254], [0, 313, 612, 893, 1254]],
    ["props", [0, 418, 836, 1254], [0, 418, 782, 1254]],
    ["people", [0, 313, 626, 939, 1252], [0, 313, 626, 939, 1252]],
  ] as [string, number[], number[]][]) {
    let k = 0;
    const tx = scene.textures.get(key);
    for (let y = 0; y < ys.length - 1; y++)
      for (let x = 0; x < xs.length - 1; x++)
        tx.add(
          k++,
          0,
          xs[x] + 1,
          ys[y] + 1,
          xs[x + 1] - xs[x] - 2,
          ys[y + 1] - ys[y] - 2,
        );
  }
  for (let i = 0; i < 4; i++)
    scene.anims.create({
      key: "walk" + i,
      frames: [0, 1, 2, 1].map((j) => ({ key: "people", frame: i * 4 + j })),
      frameRate: 9,
      repeat: -1,
    });
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xffffff).fillRect(0, 0, 32, 32).generateTexture("tile", 32, 32);
  g.destroy();
}
