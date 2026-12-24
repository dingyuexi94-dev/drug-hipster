import {story,festival,bloom,fxButton,recap} from "./ritual"
import {L,tr,english} from "./locale"
import {lab,decorate,cache,names} from "./extras"
import {exchange} from "./season"
import Phaser from "phaser";
import {
  block,
  button,
  txt,
  pic,
  paper,
  ink,
  gold,
  dark,
  jade,
  sound,
  mute,
  type Group,
} from "./art";
import {
  type State,
  rooms,
  folks,
  lines,
  herbs,
  lore,
  formulas,
  gifts,
  technique,
  ranks,
  upgrades,
  chapters,
  prices,
  asks,
  capacity,
  count,
  move,
  canMake,
  finish,
  sell,
  upgrade,
  voucher,
  initial,
  beats,
  inTime,
  balanced,
  shuffle,
} from "./rules";
export interface Host extends Phaser.Scene {
  s: State;
  r: number;
  travel: (r: number) => void;
  commit: () => void;
  flash: (m: string) => void;
  burst: (x: number, y: number, k: number) => void;
}
export class Panels {
  host: Host;
  layer: Group;
  actions: { obj: Group; fn: () => void }[] = [];
  index = -1;
  mode = "";
  timer?: Phaser.Tweens.Tween;
  tick?: Phaser.Time.TimerEvent;
  constructor(host: Host) {
    this.host = host;
    this.layer = host.add.container().setDepth(3000);
  }
  get s() {
    return this.host.s;
  }
  clear() {
    this.timer?.stop();
    this.tick?.remove();
    this.timer = undefined;
    this.layer.removeAll(true);
    this.index = -1;
    this.actions = [];
    this.mode = "";
  }
  close() {
    this.clear();
    this.host.commit();
  }
  key(k: string) {
    if (k === "Escape") {
      this.close();
      return;
    }
    const n = this.actions.length;
    if (!n) return;
    if (
      ["ArrowRight", "ArrowDown", "ArrowUp", "ArrowLeft", "Tab"].includes(k)
    ) {
      this.actions[this.index]?.obj.setScale(1).setAlpha(1);
      this.index =
        (this.index + (k === "ArrowLeft" || k === "ArrowUp" ? -1 : 1) + n) % n;
      if (this.index < 0) this.index = n - 1;
      this.actions.forEach((a, i) =>
        a.obj.setAlpha(i === this.index ? 1 : 0.68),
      );
      this.actions[this.index].obj.setScale(1.06);
      return;
    }
    const ix = /^[1-9]$/.test(k)
      ? Number(k) - 1
      : [" ", "Enter", "e", "E"].includes(k)
        ? Math.max(0, this.index)
        : -1;
    if (this.actions[ix]) {
      sound(410, 0.05);
      this.actions[ix].fn();
    }
  }
  btn(
    x: number,
    y: number,
    w: number,
    name: string,
    fn: () => void,
    fill = jade,
    h = 54,
    size = 22,
  ) {
    const obj = button(this.layer, x, y, w, name, fn, fill, h, size);
    this.actions.push({ obj, fn });
    return obj;
  }
  open(mode: string, title: string, sub: string) {
    this.clear();
    this.mode = mode;
    const c = this.layer;
    c.add(
      this.host.add
        .rectangle(640, 360, 1280, 720, 0x16101e, 0.58)
        .setInteractive(),
    );
    block(c, 640, 358, 1020, 620, 0x34202a, 22);
    txt(c, 640, 103, title, 36, gold);
    txt(c, 640, 156, sub, 21);
    button(c, 1082, 103, 84, "关闭", () => this.close(), 0x774236, 46, 19);
    return c;
  }
  map() {
    const c = this.open(
      "map",
      "山行手帖",
      "轻点地点出发   ·   数字 1 – 4 快速前往   ·   秘境东桥通往流萤谷",
    );
    for (let j = 0; j < 4; j++) {
      const x = 409 + (j % 2) * 460,
        y = 291 + Math.floor(j / 2) * 212;
      block(c, x, y, 424, 191);
      pic(c, x, y, "places", j, 418, 184);
      this.btn(
        x,
        y + 54,
        218,
        j + 1 + "   " + rooms[j],
        () => this.host.travel(j),
        this.host.r === j ? 0x994c33 : jade,
      );
    }
    txt(
      c,
      640,
      630,
      this.s.level
        ? "溪桥已开 · 在秘境走到右侧木桥即可过溪"
        : "完成第一轮三单并升级小铺，修复东桥",
      19,
      gold,
    );
  }
  lab(){lab(this)}
  decorate(){decorate(this)}
  cache(done:()=>void){cache(this,done)}
  talk(i: number) {
    const c = this.open(
      "npc",
      folks[i] + "  ·  " + ["守林人", "典籍师", "手艺人", "掌柜"][i],
      "灯会将至  ·  柳溪镇",
    );
    const portrait=pic(c,383,362,"people",i*4+3,277)
    if(this.s.bond[i])this.host.tweens.add({targets:portrait,y:349,angle:3,duration:360,yoyo:true})
    const n=this.s.bond[i]
    const msg=story(i,n)
    txt(c,812,244,n===2?L("灯会知己","Festival friend"):L("心愿 · ","Wish · ")+names[i]+"   "+herbs[i<2?i:i+2]+" + "+herbs[i<2?i+2:i+4],20,gold)
    this.btn(813,410,470,n===2?L("知己 · 专属挂饰已解锁","Friends · Shop emblem unlocked"):n+"/2 · "+L("赠","Give ")+names[i]+(n?L(" · 再制一份换挂饰"," · One more for emblem"):""),()=>{
      if(exchange(this.s,i,true)){this.host.commit();this.talk(i);bloom(this.layer,383,310,true);sound(850)}
      else this.host.flash(L("工坊 X 试作专属礼物","Workshop X · Make the matching gift"))
    },0x844531,48,18)
    txt(
      c,
      815,
      331,
      english?msg:msg.substring(0, 14) + "\n" + msg.substring(14),
      25,
      gold,
    ).setLineSpacing(15).setScale(english?.76:1);
    this.btn(
      807,
      488,
      285,
      ["查看委托", "翻开图鉴", "挑选礼品", "开门迎客"][i],
      () => {
        if (i === 0 || i === 3) this.orders();
        if (i === 1) this.bag();
        if (i === 2) this.recipes();
      },
    );
    this.btn(640, 590, 216, "继续走走", () => this.close(), 0x734334);
  }
  bag(tab = 0, selected = 0) {
    const s = this.s,
      c = this.open(
        "bag",
        "百草图鉴   " + s.seen.filter(Boolean).length + " / 12",
        "背包 " +
          count(s.bag) +
          " / " +
          capacity(s) +
          "    ·    阁中寄存 " +
          count(s.vault) +
          "    ·    选中花材查看详情",
      );
    const archive = this.host.r === 1;
    const tabs = ["全部", "花朵", "枝叶", "果实"];
    const groups = [1, 1, 2, 1, 1, 3, 1, 2, 2, 3, 1, 1];
    tabs.forEach((v, j) =>
      this.btn(
        263 + 141 * j,
        212,
        130,
        v,
        () => this.bag(j, j === 0 ? 0 : groups.indexOf(j)),
        tab === j ? 0xa15236 : jade,
        47,
      ),
    );
    let idx = 0;
    herbs.forEach((h, j) => {
      if (tab && groups[j] !== tab) return;
      const x = 263 + (idx % 4) * 141,
        y = 303 + Math.floor(idx / 4) * 110;
      idx++;
      const a = this.btn(
        x,
        y,
        128,
        "",
        () => this.bag(tab, j),
        selected === j ? 0x97633e : 0x54333a,
        101,
      );
      const im = pic(a, 0, -14, "items", j, 62);
      if (!s.seen[j]) im.setTint(0x211824);
      txt(a, 0, 30, (s.seen[j] ? h : "未见") + " ×" + s.bag[j], 17);
    });
    pic(c, 932, 296, "items", selected, 125).setAlpha(
      s.seen[selected] ? 1 : 0.35,
    );
    txt(
      c,
      932,
      386,
      herbs[selected] +
        "  ·  " +
        (selected >= 10 ? "珍奇" : selected >= 8 ? "稀有" : "常见"),
      22,
      gold,
    );
    txt(c, 932, 424, selected >= 8 ? "流萤谷 · 过东桥" : "百草秘境 · 草地", 19);
    txt(
      c,
      932,
      462,
      s.seen[selected] ? lore[selected] : "采集后解锁这页手记",
      17,
    );
    if (archive) {
      txt(c, 932, 508, "寄存数量  " + s.vault[selected], 19, gold);
      [false, true].forEach((back, j) =>
        this.btn(841 + j * 177, 558, 162, back ? "取回 1" : "寄存 1", () => {
          if (move(s, selected, back)) {
            this.host.commit();
            this.bag(tab, selected);
          } else
            this.host.flash(back ? "没有存货或背包已满" : "背包里没有这种花材");
        }),
      );
    } else this.btn(931, 546, 266, "前往百草阁寄存", () => this.host.travel(1));
    txt(
      c,
      640,
      621,
      "成品库存    " + gifts.map((g, j) => g + " " + s.stock[j]).join("   "),
      17,
      gold,
    );
  }
  recipes() {
    const s = this.s,
      c = this.open(
        "recipes",
        "灵感工坊",
        "选一张图纸  ·  成功才会扣除各一份花材  ·  点击缺料图纸查看产地",
      );
    gifts.forEach((g, j) => {
      const x = 341 + (j % 3) * 300,
        y = 296 + Math.floor(j / 3) * 211;
      const a = this.btn(
        x,
        y,
        282,
        "",
        () => {
          if (!canMake(s, j)) {
            const k = formulas[j].find((n) => !s.bag[n])!;
            this.host.flash(
              herbs[k] +
                " · " +
                (s.vault[k]
                  ? "百草阁有寄存"
                  : k >= 8
                    ? "升级后过东桥采集"
                    : "秘境草地采集"),
            );
            return;
          }
          this.craft(j);
        },
        canMake(s, j) ? jade : 0x58363a,
        193,
      );
      pic(a, -80, -37, "items", 12 + (j % 3), 78);
      txt(a, 33, -58, g, 24, gold);
      txt(a, 33, -22, technique[j % 3], 17);
      formulas[j].forEach((k, i) => {
        pic(a, -105 + i * 133, 42, "items", k, 42);
        txt(
          a,
          -47 + i * 133,
          42,
          herbs[k] + " " + s.bag[k],
          16,
          s.bag[k] ? snowColor : "#ffae90",
        );
      });
    });
    txt(
      c,
      640,
      630,
      "背包材料不足时，可以回秘境采集或在百草阁取回寄存。",
      18,
      gold,
    );
  }
  craft(g: number) {
    const kind = g % 3,
      c = this.open(
        "craft",
        gifts[g] + "  ·  " + technique[kind],
        [
          "指针进入金色区时落针，依次缝合。失误后金色区变宽。",
          "记住印花从左到右的次序。图案盖住后，按原顺序盖印。",
          "调整两枚铃的挂点，直到两边的重量 × 格数相等。",
        ][kind],
      );
    pic(c, 640, 254, "items", 12 + kind, 126);
    const status = txt(c, 640, 572, "", 22, gold);
    let ended = false;
    const win = () => {
      if (ended) return;
      ended = true;
      if (!finish(this.s, g)) {
        this.recipes();
        return;
      }
      this.host.commit();
      this.open("success", "匠心初成", "历练 +12   ·   成品已放入库存");
      const ob = pic(c, 640, 337, "items", 12 + kind, 224);
      this.host.tweens.add({
        targets: ob,
        scaleX: ob.scaleX * 1.1,
        scaleY: ob.scaleY * 1.1,
        duration: 650,
        yoyo: true,
        repeat: 1,
      });
      txt(c, 640, 487, gifts[g] + " ×" + this.s.stock[g], 28, gold);
      this.host.burst(640, 333, 15);
      bloom(c,640,337,true)
      this.btn(489, 568, 255, "去小铺交货", () => this.host.travel(3));
      this.btn(790, 568, 255, "再做一件", () => this.recipes(), 0x844531);
    };
    if (kind === 0) {
      let step = 0,
        assist = 0;
      const targets = g === 3 ? shuffle([0.19, 0.79, 0.51, 0.32]) : beats;
      block(c, 640, 385, 686, 45, 0x654139);
      const zone = this.host.add.rectangle(0, 385, 140, 36, 0xe5aa45);
      c.add(zone);
      const needle = this.host.add.rectangle(310, 385, 8, 80, 0xfff3d2);
      c.add(needle);
      const refresh = () => {
        zone.x = 310 + 660 * targets[step];
        zone.width = 1320 * Math.min(0.25, 0.105 + assist * 0.035);
      };
      refresh();
      this.timer = this.host.tweens.add({
        targets: needle,
        x: 970,
        duration: 1450,
        repeat: -1,
        yoyo: true,
        ease: "Linear",
      });
      status.setText("第 1 针 / " + targets.length);
      this.btn(640, 487, 295, "落针  ·  空格", () => {
        if (inTime((needle.x - 310) / 660, step, assist, targets)) {
          sound(740 + step * 90);
          step++;
          if (step === targets.length) {
            win();
            return;
          }
          assist = 0;
          status.setText(
            "针脚齐整！ 第 " + (step + 1) + " 针 / " + targets.length,
          );
        } else {
          assist++;
          status.setText("偏了一点 · 跟着指针再试，保留已缝针脚");
        }
        refresh();
      });
    }
    if (kind === 1) {
      const motif = shuffle([0, 2, 4, 7]).slice(0, g === 4 ? 4 : 3);
      let step = 0,
        hidden = false;
      const stamps = motif.map((j, i) =>
        pic(c, 640 + (i - (motif.length - 1) / 2) * 135, 361, "items", j, 76),
      );
      const hide = () => {
        hidden = true;
        stamps.forEach((ob, i) => ob.setTint(i < step ? 0xffffff : 0x201924));
        status.setText("第 " + (step + 1) + " 枚 · 选择印花");
      };
      const reveal = () => {
        hidden = false;
        step = 0;
        status.setText("看清顺序，稍后自动遮住");
        stamps.forEach((o) => o.clearTint());
        this.tick?.remove();
        this.tick = this.host.time.delayedCall(2900, hide);
      };
      [0, 2, 4, 7].forEach((j, i) => {
        const ob = this.btn(
          396 + i * 163,
          473,
          145,
          "",
          () => {
            if (!hidden) {
              hide();
              return;
            }
            if (j !== motif[step]) {
              reveal();
              status.setText("印错了 · 再看一次顺序，材料保留");
              return;
            }
            stamps[step++].clearTint();
            if (step === motif.length) win();
            else hide();
          },
          jade,
          103,
        );
        pic(ob, 0, 0, "items", j, 76);
        txt(ob, -54, -31, String(i + 1), 17, gold);
      });
      this.btn(640, 619, 180, "再看一遍", reveal, 0x754233, 43, 18);
      reveal();
    }
    if (kind === 2) {
      let left = 1,
        right = 3;
      const lw = g === 5 ? 4 : 2,
        rw = g === 5 ? 3 : 3;
      const beam = this.host.add.container(640, 375);
      c.add(beam);
      block(beam, 0, 0, 590, 14, 0xce9349, 5);
      for (let i = -4; i <= 4; i++)
        txt(beam, i * 65, -21, i ? String(Math.abs(i)) : "◆", 18, gold);
      const a = pic(beam, 0, 41, "items", 14, 63),
        b = pic(beam, 0, 48, "items", 14, 82);
      const adjust = () => {
        a.x = -65 * left;
        b.x = 65 * right;
        beam.angle = Phaser.Math.Clamp((right * rw - left * lw) * 1.6, -9, 9);
        status.setText(
          "左  " +
            lw +
            " × " +
            left +
            " = " +
            lw * left +
            "       " +
            (balanced(left, right, lw, rw) ? "已平衡" : "调节挂点") +
            "       右  " +
            rw +
            " × " +
            right +
            " = " +
            rw * right,
        );
      };
      adjust();
      this.btn(361, 509, 192, "左铃移一格", () => {
        left = (left % 4) + 1;
        adjust();
      });
      this.btn(919, 509, 192, "右铃移一格", () => {
        right = (right % 4) + 1;
        adjust();
      });
      this.btn(
        640,
        509,
        206,
        "系紧绳结",
        () => {
          if (balanced(left, right, lw, rw)) win();
          else status.setText("还没平衡 · 把两侧相乘的结果调成一样");
        },
        0x93482f,
      );
      txt(c, 640, 616, "移到第 4 格后会回到第 1 格", 18);
    }
  }
  orders() {
    const s = this.s,
      shop = this.host.r === 3;
    const c = this.open(
      "orders",
      chapters[s.wave] ?? "灯市续篇 · " + (s.wave - 3),
      "第 " +
        (s.wave + 1) +
        " 批委托   ·   " +
        ranks[s.level] +
        "   ·   已交付 " +
        s.sold +
        " 单",
    );
    s.orders.forEach((o, i) => {
      const y = 249 + i * 127,
        need = formulas[o.gift];
      block(c, 640, y, 932, 115, i === s.focus ? jade : 0x513338);
      pic(c, 235, y, "people", o.who * 4 + 3, 101);
      txt(
        c,
        300,
        y - 24,
        folks[o.who] + "  ·  " + (asks[s.wave]?.[i] ?? lines[o.who]),
        18,
        gold,
        0,
      );
      pic(c, 325, y + 23, "items", 12 + (o.gift % 3), 48);
      txt(
        c,
        364,
        y + 24,
        gifts[o.gift] +
          "  " +
          s.stock[o.gift] +
          "/" +
          o.qty +
          "    " +
          need.map((j) => herbs[j]).join(" + ") +
          "    " +
          prices[o.gift] * o.qty +
          " 金",
        19,
        snowColor,
        0,
      );
      if (o.paid) {
        txt(c, 996, y, "已交付", 20, gold);
        return;
      }
      this.btn(
        987,
        y,
        171,
        shop && s.stock[o.gift] >= o.qty
          ? "交货"
          : i === s.focus
            ? "查看路线"
            : "追踪此单",
        () => {
          if (shop && s.stock[o.gift] >= o.qty) {
            const amount = sell(s, i);
            this.host.commit();
            this.host.burst(1000, y, 15);
            this.orders();
            this.host.flash("成交 +" + amount + " 金 · +25 经验 · +10 积分");
            if (s.sold === 12) this.finale();
            return;
          }
          s.focus = i;
          this.host.commit();
          this.close();
          this.host.flash("已追踪 " + gifts[o.gift] + " · 看左上角行动提示");
        },
        0x8a492c,
        51,
        19,
      );
    });
    if (s.focus < 0)
      this.btn(
        640,
        611,
        450,
        shop
          ? "升级 · " +
              upgrades[s.level] +
              " 金  /  " +
              ["修复东桥", "桃树入店", "灯会飘花"][s.level]
          : "前往小铺升级",
        () => {
          if (!shop) {
            this.host.travel(3);
            return;
          }
          if (upgrade(s)) {
            this.host.registry.set("shopNote",ranks[s.level]+"   −"+upgrades[s.level-1]+L(" 金"," gold"))
            this.host.commit();
            this.close();
            this.host.travel(3);
          } else this.host.flash("金币不足");
        },
      );
    else {
      this.btn(464, 611, 275, "前往灵感工坊", () => this.host.travel(2));
      this.btn(819, 611, 275, shop ? "返回小铺" : "去小铺交货", () =>
        shop ? this.close() : this.host.travel(3),
      );
    }
  }
  finale(){festival(this)}
  settings() {
    const s = this.s,
      c = this.open(
        "settings",
        "行囊小记",
        "离开时自动保存已完成的操作  ·  进度只留在本浏览器",
      );
    txt(
      c,
      640,
      221,
      "移动  WASD / 方向键 / 点地面     互动  E / 空格 / 点目标",
      22,
    );
    txt(
      c,
      640,
      268,
      "M 地图    B 图鉴    Q 订单    Esc 返回    菜单内用方向键与回车",
      21,
    );
    txt(
      c,
      640,
      323,
      "采集花材 → 工坊制礼 → 小铺交货 → 升级解锁桥与摆件",
      21,
      gold,
    );
    fxButton(c,640,410)
    this.btn(357, 410, 248, s.quiet ? "开启音效" : "关闭音效", () => {
      s.quiet = !s.quiet;
      mute(s.quiet);
      this.host.commit();
      this.settings();
    });
    this.btn(923, 410, 248, "切换全屏", () => {
      if (this.host.scale.isFullscreen) this.host.scale.stopFullscreen();
      else this.host.scale.startFullscreen();
    });
    this.btn(
      640,
      493,
      670,
      s.coupon
        ? "已收藏 · BioLink 纪念券 ¥50"
        : "可选 · " + s.points + " 积分 / 100   兑换虚拟纪念券",
      () => {
        if (voucher(s)) {
          this.host.commit();
          this.settings();
        } else
          this.host.flash(
            s.coupon ? "纪念券已收藏" : "每完成一笔委托可得 10 积分",
          );
      },
      0x715038,
    );
    txt(c, 640, 546, "虚构礼品与纪念券 · 无实际疗效或现金价值", 17);
    if(s.quick){this.btn(640,606,320,L("试玩成果与退出","Visit / Retry / Exit"),()=>recap(this));return}
    this.btn(
      640,
      606,
      230,
      "重置游戏",
      () => {
        const layer = this.open(
          "reset",
          "重新开张？",
          "将永久清除本机这份存档。",
        );
        pic(layer, 640, 320, "props", 6, 189);
        this.btn(457, 527, 250, "保留进度", () => this.close());
        this.btn(
          820,
          527,
          250,
          "确认重置",
          () => {
            this.host.s = {...initial(),quick:this.s.quick,sky:this.s.quick?1:Math.floor(Math.random()*3)};
            mute(false);
            this.host.commit();
            this.host.travel(0);
          },
          0x993c2c,
        );
      },
      0x794339,
      44,
      19,
    );
  }
}
const snowColor = "#fff0d3";
