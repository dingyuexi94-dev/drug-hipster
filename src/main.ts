import {brand,settingsCard,recap} from "./ritual"
import {L,tr,english} from "./locale"
import {initial} from "./rules"
import Phaser from "phaser";
import {
  frames,
  button,
  pic,
  block,
  txt,
  sound,
  mute,
  dark,
  jade,
  gold,
  type Group,
} from "./art";
import {
  herbs,
  folks,
  gifts,
  rooms,
  ranks,
  formulas,
  beds,
  respawn,
  gather,
  read,
  save,
  nextGoal,
  type State,
} from "./rules";
import { grid, path, plots, grove, npcs, dist, T, type Point } from "./map";
import { Panels } from "./panels";
class Boot extends Phaser.Scene {
  constructor() {
    super("boot");
  }
  preload() {
    const bg = this.add.container();
    txt(bg, 640, 311, "药界潮人  ·  百草奇遇", 43, gold);
    const label = txt(bg, 640, 398, "准备行囊", 21);
    this.load.on("progress", (p: number) =>
      label.setText("绘制山水    " + Math.round(p * 100) + "%"),
    );
    for (const k of ["people", "items", "props", "places", "grove"])
      this.load.image(k, (import.meta.env.DEV ? "./docs/art/" : "./art/") + k + ".webp");
  }
  create() {
    frames(this);
    let s = read();
    mute(s.quiet);
    const c = this.add.container();
    pic(c, 640, 360, "places", 0, 1280, 720);
    c.add(this.add.rectangle(640, 360, 1280, 720, 0x1e1725, 0.28));
    const shade = this.add.graphics();
    shade.fillGradientStyle(
      0x151824,
      0x10192b,
      0x131521,
      0x17202a,
      0.88,
      0.04,
      0.95,
      0.12,
    );
    shade.fillRect(0, 0, 1280, 720);
    c.add(shade);
    pic(c, 1009, 376, "props", 0, 590);
    pic(c, 984, 531, "items", 3, 130);
    pic(c, 781, 569, "items", 0, 148);
    pic(c, 879, 400, "people", 1, 420);
    brand(c)
    let card:ReturnType<typeof settingsCard>|undefined
    const settings=()=>{if(card?.active)card.destroy();else card=settingsCard(c)}
    button(c,577,612,245,L("设置","Settings"),settings,jade,57,23)
    this.input.keyboard?.on("keydown-S",settings)
    this.input.keyboard?.on("keydown-ESC",()=>card?.destroy())
    const toggle=()=>{location.hash=english?"zh":"en";location.reload()}
    button(c,1160,54,172,english?"中文":"English",toggle,jade)
    this.input.keyboard?.once("keydown-L",toggle)
    let started = false;
    const start = () => {
      if (started||card?.active) return;
      started = true;
      sound(480);
      this.cameras.main.fadeOut(145,30,16,26);this.time.delayedCall(150,()=>this.scene.start("world"+s.room,s));
    };
    button(
      c,
      274,
      523,
      312,
      s.xp||s.nextCache||s.room ? L("继续旅程","Continue") : L("故事模式","Story Mode"),
      start,
      jade,
      76,
      30,
    );
    txt(c,274,610,L("点地移动 · 空格互动","Tap to walk · Space to use"),19,gold)
    const quick=()=>{if(card?.active||started)return;s=initial();s.quick=true;s.sky=1;start()}
    button(c,579,523,246,"快速试玩",quick,0x994631,76,26)
    if(location.search.startsWith("?quick=")){
      history.replaceState(null,"",location.pathname+location.hash)
      quick()
    }
    this.input.keyboard?.on("keydown-D",quick)
    this.input.keyboard?.on("keydown-ENTER", start);
    this.input.keyboard?.on("keydown-SPACE", start);
    this.time.addEvent({ delay: 260, loop: true, callback: () => petal(this) });
  }
}
function petal(scene: Phaser.Scene) {
  const x = Phaser.Math.Between(40, 1210),
    y = Phaser.Math.Between(10, 284);
  const p = scene.add
    .ellipse(
      x,
      y,
      Phaser.Math.Between(6, 11),
      5,
      Phaser.Utils.Array.GetRandom([0xffcf76, 0xffab9c, 0xffdda2]),
      0.84,
    )
    .setDepth(910);
  scene.tweens.add({
    targets: p,
    x: x - 130,
    y: y + 260,
    angle: 290,
    alpha: 0,
    duration: 4200,
    onComplete: () => p.destroy(),
  });
}
type Target = {
  x: number;
  y: number;
  label: string;
  act: () => void;
  object: Phaser.GameObjects.Image;
  range: number;
};
function sGuide(s: State) {
  const o = s.orders[s.focus];
  if (!o) return "地图 M → 小铺柜台升级";
  if (s.stock[o.gift] >= o.qty) return "地图 M → 小铺 · 轻点柜台交货";
  if (formulas[o.gift].every((k) => s.bag[k]))
    return "地图 M → 工坊 · 轻点织台挑选图纸";
  if (formulas[o.gift].some((k) => k >= 8 && !s.bag[k]))
    return "东边木桥通往流萤谷 · 轻点路牌";
  return "点花丛采集 · 方向键移动 · 金光提示所需花材";
}
class World extends Phaser.Scene {
  s!: State;
  r: number;
  player!: Phaser.Physics.Arcade.Sprite;
  shade!: Phaser.GameObjects.Ellipse;
  pan!: Panels;
  hud!: Group;
  targets: Target[] = [];
  route: Point[] = [];
  goal?: Target;
  tiles: number[][] = [];
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  notice?: Group;
  guidance!: Phaser.GameObjects.Text;
  moving = 0;
  face = 0;
  stuck = 0;
  old = { x: 0, y: 0 };
  saved = true;
  changing = false;
  constructor(r: number) {
    super("world" + r);
    this.r = r;
  }
  init(data: State) {
    this.s = data;
    this.s.room = this.r;
    this.targets = [];
    this.route = [];
    this.goal = undefined;
    this.face = 0;
    this.stuck = 0;
    this.moving = 0;
    this.notice = undefined;
    this.changing = false;
  }
  create() {
    const r = this.r,
      s = this.s;
    if (r === 4) this.add.image(640, 360, "grove").setDisplaySize(1280, 720);
    else this.add.image(640, 360, "places", r).setDisplaySize(1280, 720);
    this.add
      .zone(640, 360, 1280, 720)
      .setInteractive()
      .on("pointerdown", (p: Phaser.Input.Pointer) => {
        if (this.pan.mode) return;
        this.walk({ x: p.x, y: p.y });
      });
    if(r===4||r===3||r===2||r===1){
      const tint=r===4?0x8db7ff:0xffc067
      for(let j=0;j<17;j++){
        const dot=this.add.circle(120+Math.random()*1020,170+Math.random()*380,1+Math.random()*2,tint,.48).setDepth(785)
        this.tweens.add({targets:dot,y:dot.y-60,x:dot.x+28,alpha:0,duration:2400+j*200,repeat:-1,yoyo:true})
      }
    }
    this.tiles = grid(r);
    const map = this.make.tilemap({
      data: this.tiles,
      tileWidth: T,
      tileHeight: T,
    });
    const set = map.addTilesetImage("tile", "tile", T, T, 0, 0, 0)!;
    const layer = map.createLayer(0, set, 0, 0)!.setVisible(false);
    map.setCollision(0, true, true, layer);
    this.shade = this.add.ellipse(0, 0, 64, 19, 0x281a24, 0.35);
    this.player = this.physics.add
      .sprite(640, 495, "people", 1)
      .setDisplaySize(119, 119)
      .setOrigin(0.5, 1);
    this.player.setBodySize(54, 44, false).setOffset(128, 265);
    this.physics.add.collider(this.player, layer);
    this.keys = this.input.keyboard!.addKeys(
      "W,A,S,D,UP,DOWN,LEFT,RIGHT",
    ) as typeof this.keys;
    this.input.keyboard!.addCapture([
      "SPACE",
      "UP",
      "DOWN",
      "LEFT",
      "RIGHT",
      "TAB",
    ]);
    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      if (e.repeat || this.changing) return;
      if (this.pan.mode) {
        this.pan.key(e.key);
        return;
      }
      switch (e.key.toLowerCase()) {
        case "r":if(s.quick)recap(this.pan);break;
        case "x": if(r===2)this.pan.lab();if(r===3)this.pan.decorate();break;
        case "m":
          this.pan.map();
          break;
        case "b":
          this.pan.bag();
          break;
        case "q":
          this.pan.orders();
          break;
        case "escape":
          this.pan.settings();
          break;
        case " ":
        case "enter":
        case "e":
          this.interact();
          break;
        case "1":
        case "2":
        case "3":
        case "4":
          this.travel(+e.key - 1);
          break;
      }
    });
    this.pan = new Panels(this);
    if ((r === 3 && s.level === 2) || (r === 3 && s.level === 3)) {
      for (let j = 6; j <= 8; j++) this.tiles[14][j] = 0;
      layer.putTilesAt([[0, 0, 0]], 6, 14);
      map.setCollision(0, true, true, layer);
    }
    this.hud = this.add.container().setDepth(2000);
    if (r === 0 || r === 4) this.field();
    else this.interior();
    const [nx, ny] = npcs[r],
      index = r === 4 ? 0 : r;
    const npc = this.target(
      nx,
      ny,
      "people",
      index * 4 + 3,
      123,
      folks[index],
      () => this.pan.talk(index),
    );
    this.tag(npc, folks[index] + "  ···", 129);
    this.tweens.add({
      targets: npc.object,
      y: ny - 4,
      yoyo: true,
      repeat: -1,
      duration: 1100,
    });
    this.cameras.main.fadeIn(270, 31, 24, 32);
    this.commit();
    const note=this.registry.get("shopNote")
    if(r===3&&note){
      this.registry.remove("shopNote")
      this.flash(note);this.burst(640,320,15)
    }
    this.time.addEvent({
      delay: 400,
      loop: true,
      callback: () => {
        if ((r === 0 || r === 4) && !this.changing) this.refresh();
      },
    });
  }
  commit() {
    this.saved = save(this.s);
    this.drawHud();
  }
  drawHud() {
    const c = this.hud,
      s = this.s;
    c.removeAll(true);
    block(c, 181, 52, 330, 72, dark);
    txt(c, 44, 51, rooms[this.r], 27, gold, 0);
    txt(c, 314, 51, "Lv." + (s.level + 1), 22, "#ffefcf", 1);
    block(c, 582, 52, 445, 72);
    pic(c, 402, 52, "items", 15, 49);
    txt(c, 443, 52, "" + s.coins, 23, gold, 0);
    txt(c, 548, 52, "历练 " + s.xp, 21, "#ffefd3", 0);
    txt(c, 775, 52, "交付 " + s.sold, 20, "#ffefd3", 1);
    button(c, 893, 52, 140, "图鉴 B", () => this.pan.bag(), jade, 65);
    button(c, 1046, 52, 140, "委托 Q", () => this.pan.orders(), 0x894631, 65);
    button(c, 1196, 52, 135, "行囊", () => this.pan.settings(), dark, 65);
    if(this.r===2||this.r===3)button(c,1150,135,210,this.r===2?"试作 X":"布置 X",()=>this.r===2?this.pan.lab():this.pan.decorate(),jade)
    if(s.quick){
      const hint=!s.nextCache&&!s.sold&&this.r===0?L("点左下旅匣","Open cache below left"):
        s.owned[0]?L("灯已点亮 · 看成果","Lamp lit · My visit"):
        s.sold?L("小铺 X · 挂灯","Shop X · Hang lamp"):
        s.stock[0]?L("4 小铺 · 柜台交货","4 Shop · Counter"):
        s.bag[0]&&s.bag[1]?L("3 工坊 · 左侧织台","3 Workshop · Loom"):L("采集金光花丛","Gather gold sparkles")
      button(c,762,135,395,hint+"  ›",()=>recap(this.pan),0x733f30,53,20)
    }
    const order = s.orders[s.focus];
    block(c, 256, 135, 477, 75, 0x293831);
    if (order) pic(c, 60, 135, "items", 12 + (order.gift % 3), 58);
    txt(
      c,
      98,
      118,
      order
        ? gifts[order.gift] + "  ·  " + s.stock[order.gift] + " / " + order.qty
        : ranks[s.level],
      17,
      gold,
      0,
    );
    txt(c, 98, 149, nextGoal(s), 21, "#fff4d6", 0);
    const guide = this.add
      .zone(256, 135, 477, 75)
      .setInteractive({ useHandCursor: true });
    guide.on("pointerdown", () => this.pan.orders());
    c.add(guide);
    if (!this.saved)
      txt(c, 850, 118, "存档不可用 · 本局临时游玩", 20, "#ffefbf").setStroke(
        "#481f23",
        5,
      );
    button(c, 114, 661, 190, "地图  M", () => this.pan.map(), 0x78402c, 73, 26);
    block(c, 629, 666, 755, 62);
    this.guidance = txt(c, 629, 665, "", 21);
    button(c, 1158, 661, 210, "互动  E", () => this.interact(), jade, 73, 26);
    for (const a of this.targets) {
      if (a.label.startsWith("采集")) {
        const id = herbs.indexOf(a.label.slice(2)),
          needed =
            order &&
            formulas[order.gift].includes(id) &&
            s.bag[id] < order.qty - s.stock[order.gift];
        a.object.setData("needed", !!needed);
      }
    }
  }
  travel(r: number) {
    if (this.changing || (r === 4 && !this.s.level)) return;
    if((r===0||r===4)&&this.s.picked>=this.s.nextCache&&this.s.nextCache>0){
       this.s.sky=(this.s.sky+1+Math.floor(Math.random()*2))%3
       this.s.nextCache=0
    }
    this.changing = true;
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(175, 31, 24, 32);
    this.time.delayedCall(185, () => this.scene.start("world" + r, this.s));
  }
  target(
    x: number,
    y: number,
    key: string,
    k: number,
    size: number,
    label: string,
    act: () => void,
    range = 112,
  ) {
    const object = this.add
      .image(x, y, key, k)
      .setOrigin(0.5, 1)
      .setDisplaySize(size, size)
      .setDepth(y)
      .setInteractive({ useHandCursor: true });
    const a: Target = { x, y, label, object, act, range };
    this.targets.push(a);
    object.on("pointerdown", () => {
      if (this.pan.mode) return;
      if (dist(this.player, a) <= range) {
        this.stop();
        act();
      } else this.walk(a, a);
    });
    return a;
  }
  tag(a: Target, l: string, off: number) {
    const txt = this.add
      .text(a.x, a.y - off, tr(l), {
        fontFamily: "Microsoft YaHei,sans-serif",
        fontSize: "19px",
        fontStyle: "bold",
        backgroundColor: "#39212b",
        color: "#ffe7a4",
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true });
    txt.on("pointerdown", () => a.object.emit("pointerdown"));
  }
  prop(x: number, y: number, k: number, size: number) {
    return this.add
      .image(x, y, "props", k)
      .setOrigin(0.5, 1)
      .setDisplaySize(size, size)
      .setDepth(y);
  }
  interior() {
    const r = this.r;
    const a = this.target(
      444,
      389,
      "props",
      r + 2,
      175,
      ["", "百草图鉴", "制作礼品", "委托柜台"][r],
      () => {
        if (r === 1) this.pan.bag();
        if (r === 2) this.pan.recipes();
        if (r === 3) this.pan.orders();
      },
      140,
    );
    this.tag(a, a.label, 180);
    if (r === 1) {
      const chest = this.target(918, 513, "props", 6, 138, "寄存花材", () =>
        this.pan.bag(),
      );
      this.tag(chest, "寄存", 144);
    }
    if (r === 2) this.prop(1070, 355, 8, 143);
    if(r===3)this.s.slots.forEach((id,j)=>{
      if(id<0)return
      const x=[274,640,1010][j]
      if(!id){
        const glow=this.add.circle(x,238,85,0xffb340,.23).setDepth(172)
        this.tweens.add({targets:glow,alpha:.08,duration:1100,yoyo:true,repeat:-1})
      }
      this.add.rectangle(x,238,97,116,0x642c24,.93).setStrokeStyle(3,0xe8b457).setDepth(173)
      this.add.image(x,238,id<3?"props":"items",[2,0,6,0,3,4,7][id]).setDisplaySize(96,96).setDepth(174)
    })
    if (r === 3 && this.s.level > 0) {
      this.prop(1048, 418, 8, 168);
      if (this.s.level > 1) this.prop(236, 479, 0, 215);
    }
    for (const x of [190, 1090]) {
      const l = this.prop(x, 230, 2, 144)
        .setOrigin(0.5, 0.06)
        .setPosition(x, 81);
      this.tweens.add({
        targets: l,
        angle: { from: -5, to: 5 },
        repeat: -1,
        yoyo: true,
        duration: x === 190 ? 1900 : 2500,
        ease: "Sine.easeInOut",
      });
    }
    if (r === 3 && this.s.level === 3)
      this.time.addEvent({
        delay: 300,
        loop: true,
        callback: () => petal(this),
      });
    const gate = this.target(695, 601, "props", 7, 105, "出门", () =>
      this.pan.map(),
    );
    this.tag(gate, "出门", 102);
  }
  field() {
    const r = this.r;
    if (r === 0) this.prop(364, 548, 1, 129);
    else {
      this.prop(565, 398, 1, 137);
      for (let i = 0; i < 26; i++) {
        const x = Phaser.Math.Between(70, 1050),
          y = Phaser.Math.Between(185, 560);
        const fire = this.add.star(x, y, 4, 2, 5, 0xffed88).setDepth(825);
        this.tweens.add({
          targets: fire,
          x: x + 42,
          y: y - 25,
          duration: Phaser.Math.Between(1400, 3400),
          yoyo: true,
          alpha: 0.09,
          repeat: -1,
        });
      }
    }
    const s=this.s
    if(s.sky===2)this.add.rectangle(640,360,1280,720,0x431754,.23).setDepth(790)
    if(s.sky===1)for(let i=0;i<54;i++){
      const drop=this.add.rectangle(Math.random()*1280,-12,2,17,0xd9ffff,.42).setDepth(801)
      this.tweens.add({targets:drop,y:740,x:drop.x-80,duration:900,delay:Math.random()*1300,repeat:-1})
    }
    if(!s.nextCache){
      const chest=this.target(r?565:364,r?398:548,s.sky===2?"people":"props",s.sky===2?15:6,106,s.sky===2?L("行商","Trader"):"旅匣",()=>this.pan.cache(()=>{
        chest.object.disableInteractive()
        this.targets=this.targets.filter(t=>t!==chest)
        this.burst(chest.x,chest.y, s.sky===2?15:[0,1][s.sky])
        this.tweens.killTweensOf(chest.object);this.tweens.add({targets:chest.object,y:chest.y-50,alpha:0,duration:550})
        tag.destroy()
      }))
      const tag=this.add.text(chest.x,chest.y-128,s.sky===2?L("暮 · 行商","Dusk · Trader"):tr(["晴","雨"][s.sky]+" · 旅匣"),{backgroundColor:"#572b24",color:"#ffe29a",fontSize:"20px"}).setOrigin(.5).setDepth(980)
      this.tweens.add({targets:chest.object,y:chest.y-8,yoyo:true,repeat:-1,duration:780})
    }
    const sign = this.target(
      1036,
      403,
      "props",
      7,
      128,
      r === 4 ? "返回秘境" : "东桥",
      () => {
        if (r === 4) this.travel(0);
        else if (this.s.level) this.travel(4);
        else this.flash("完成首轮三份委托，在小铺升级修桥");
      },
    );
    this.tag(
      sign,
      r === 4 ? "返回秘境" : this.s.level ? "流萤谷 ›" : "东桥 · 待修",
      132,
    );
    this.time.addEvent({
      delay: 290,
      loop: true,
      callback: () => {
        if (r === 0) petal(this);
        const y = Phaser.Math.Between(439, 700);
        const ripple = this.add.ellipse(
          Phaser.Math.Between(1100, 1145),
          y,
          28,
          4,
          0xe0ffff,
          0.7,
        );
        this.tweens.add({
          targets: ripple,
          x: ripple.x - 9,
          y: y + 21,
          alpha: 0,
          duration: 980,
          onComplete: () => ripple.destroy(),
        });
      },
    });
    const plants = beds(this.s, r);
    plants.forEach((bed, i) => {
      const [x, y] = (r === 0 ? plots : grove)[i];
      const shadow = this.add
        .ellipse(x, y - 4, 71, 18, 0x153324, 0.36)
        .setDepth(y - 2);
      const a = this.target(
        x,
        y,
        "items",
        bed.id,
        r === 0 ? 86 : 100,
        "采集" + herbs[bed.id],
        () => {
          if (bed.due) return;
          const n = gather(
            this.s,
            bed.id,
            Math.random() < (r === 0 ? 0.28 : 0.16) ? 2 : 1,
          );
          if (!n) {
            this.flash("行囊已满 · 去百草阁寄存或制作礼品");
            return;
          }
          bed.due =
            Date.now() +
            Phaser.Math.Between(13000, 27000) +
            (r === 4 ? 9000 : 0);
          a.object.setVisible(false);
          a.object.input!.enabled = false;
          shadow.setAlpha(0.14);
          this.burst(x, y - 44, bed.id);
          const pickup=this.add.image(x,y-44,"items",bed.id).setDisplaySize(58,58).setDepth(2300)
          this.tweens.add({targets:pickup,x:893,y:52,alpha:.2,angle:45,ease:"Cubic.easeIn",duration:630,onComplete:()=>pickup.destroy()})
          this.flash(herbs[bed.id] + "  +" + n + "     历练 +" + n * 2);
          this.commit();
        },
        103,
      );
      this.tweens.add({targets:a.object,angle:{from:-2.3,to:2.3},duration:1350+i*83,yoyo:true,repeat:-1,ease:"Sine.easeInOut"})
      if(r===4){
        const halo=this.add.ellipse(x,y-13,78,23,0xa6ebff,.22).setDepth(y-1)
        this.tweens.add({targets:halo,alpha:.07,scale:1.24,duration:1150,repeat:-1,yoyo:true,onUpdate:()=>halo.setVisible(a.object.visible)})
      }
      a.object.setData("plant", i).setData("shadow", shadow);
      if (bed.due) {
        a.object.setVisible(false);
        a.object.input!.enabled = false;
      }
      this.tweens.add({
        targets: a.object,
        angle: { from: -4, to: 4 },
        duration: Phaser.Math.Between(1000, 1800),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });
    this.refresh();
  }
  refresh() {
    const plants = beds(this.s, this.r);
    for (const a of this.targets) {
      const i = a.object.getData("plant");
      if (i === undefined) continue;
      if (respawn(this.s, this.r, i, Date.now())) {
        a.object.setVisible(true);
        a.object.input!.enabled = true;
        a.object.getData("shadow").setAlpha(1);
        save(this.s);
      }
      if (
        a.object.visible &&
        (a.object.getData("needed") || this.r === 4) &&
        Math.random() < 0.65
      ) {
        const star = this.add
          .star(
            a.x + Phaser.Math.Between(-28, 28),
            a.y - 69,
            4,
            3,
            11,
            0xffec8a,
          )
          .setDepth(a.y + 1);
        this.tweens.add({
          targets: star,
          y: star.y - 20,
          alpha: 0,
          duration: 820,
          onComplete: () => star.destroy(),
        });
      }
    }
  }
  flash(m: string) {
    this.notice?.destroy();
    const a = this.add.container().setDepth(5500);
    this.notice = a;
    block(a, 640, 681, Math.max(400, m.length * 23 + 63), 56);
    txt(a, 640, 681, m, 21, gold);
    this.time.delayedCall(1800, () => {
      if (a.active) a.destroy();
    });
  }
  burst(x: number, y: number, k: number) {
    sound(686);
    this.time.delayedCall(95, () => sound(940, 0.21));
    for (let i = 0; i < 10; i++) {
      const a = this.add
        .image(x, y, "items", k)
        .setDisplaySize(28, 28)
        .setDepth(4100);
      this.tweens.add({
        targets: a,
        x: x + Phaser.Math.Between(-100, 100),
        y: y - Phaser.Math.Between(50, 154),
        angle: 125,
        alpha: 0,
        duration: 780,
        onComplete: () => a.destroy(),
      });
    }
  }
  walk(to: Point, a?: Target) {
    this.goal = a;
    this.stuck = 0;
    this.route = path(
      this.tiles,
      { x: this.player.x, y: this.player.y - 10 },
      to,
    );
    const m = this.add
      .ellipse(to.x, to.y, 45, 19)
      .setStrokeStyle(3, 0xfff3bd)
      .setDepth(900);
    this.tweens.add({
      targets: m,
      scale: 1.5,
      alpha: 0,
      duration: 460,
      onComplete: () => m.destroy(),
    });
  }
  stop() {
    this.route = [];
    this.goal = undefined;
    this.player.setVelocity(0);
  }
  near() {
    return this.targets
      .filter((a) => a.object.visible && dist(a, this.player) <= a.range)
      .sort((a, b) => dist(a, this.player) - dist(b, this.player))[0];
  }
  interact() {
    const a = this.near();
    this.stop();
    if (a) a.act();
    else this.flash("靠近目标后按 E，或直接轻点目标");
  }
  update(_time: number, dt: number) {
    const p = this.player,
      k = this.keys;
    this.shade.setPosition(p.x, p.y - 4).setDepth(p.y - 1);
    p.setDepth(p.y);
    if (this.pan.mode || this.changing) {
      this.stop();
      p.anims.stop();
      p.setFrame(this.face * 4 + 1);
      return;
    }
    let x =
        Number(k.RIGHT.isDown || k.D.isDown) -
        Number(k.LEFT.isDown || k.A.isDown),
      y =
        Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    if (x || y) this.stop();
    else if (this.goal && dist(p, this.goal) < this.goal.range * 0.77) {
      const a = this.goal;
      this.stop();
      if (a.object.visible) a.act();
      return;
    } else if (this.route.length) {
      const next = this.route[0];
      x = next.x - p.x;
      y = next.y + 10 - p.y;
      if (Math.hypot(x, y) < Math.max(5, Math.min(12, dt * 0.28))) {
        this.route.shift();
        x = y = 0;
      }
      if (dist(this.old, p) < 0.2) this.stuck += dt;
      else this.stuck = 0;
      if (this.stuck > 460) {
        this.stop();
        this.flash("换个角度再靠近一点");
        x = y = 0;
      }
    } else if (this.goal) {
      const a = this.goal;
      this.stop();
      if (dist(a, p) < a.range) a.act();
    }
    this.old = { x: p.x, y: p.y };
    if (x || y) {
      this.face = Math.abs(x) > Math.abs(y) ? (x < 0 ? 1 : 2) : y < 0 ? 3 : 0;
      p.setVelocity(x, y);
      p.body!.velocity.normalize().scale(246);
      p.play("walk" + this.face, true);
      p.anims.timeScale=Math.min(1.14,Math.max(.75,Math.hypot(x,y)/225));
      this.moving = 6;
    } else {
      p.setVelocity(0);
      if (--this.moving < 1) {
        p.anims.stop();
        p.setFrame(this.face * 4 + 1);
      }
    }
    const a = this.near();
    const help = [
      sGuide(this.s),
      "点书桌查图鉴 · 点青玉箱寄存或取回",
      "点左侧织台制作 · 选图纸再动手",
      "点柜台查看订单 · 交齐三单可升级",
      "摘取稀有花材 · 右边过桥返回",
    ][this.r];
    this.guidance.setText(
      a ? "E  ·  " + a.label + "      /      " + help : help,
    );
    this.guidance.setScale(Math.min(1, 720 / this.guidance.width));
    if (this.r === 0 && p.x > 1100) {
      if (this.s.level) this.travel(4);
      else {
        this.stop();
        p.setX(1025);
        this.flash("东桥待修 · 先交三单并升级");
      }
    } else if (this.r === 4 && p.x > 1100) this.travel(0);
  }
}
new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 1280,
  height: 720,
  backgroundColor: "#18262a",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
  render: { antialias: true, roundPixels: true },
  scene: [Boot, ...rooms.map((_, i) => new World(i))],
});
