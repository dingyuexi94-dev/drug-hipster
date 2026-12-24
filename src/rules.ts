export const herbs = [
  "绯灯花",
  "听雨铃",
  "金扇芽",
  "绮水莲",
  "紫云鸢",
  "橙露果",
  "雪绒星",
  "青节竹",
  "流萤蕨",
  "星砂莓",
  "日曜牡丹",
  "凤羽绡",
];
export const lore = [
  "灯市点亮前，花芯先红了。",
  "雨滴落下时会叮咚作响。",
  "小扇面上印着秋风的纹路。",
  "每片花瓣都盛过一场水梦。",
  "紫色的翅膀藏着一朵云。",
  "剔透如琥珀，压在纸上像夕阳。",
  "细小的星芒在花瓣间跳跃。",
  "风过竹节，会听见一声短哨。",
  "蓝萤在卷叶间写下夜色。",
  "一颗浆果，一小片星河。",
  "清晨第一缕阳光化成的花。",
  "传说凤凰在此留下了一根尾羽。",
];
export const rooms = ["百草秘境", "百草阁", "灵感工坊", "灯市小铺", "流萤谷"];
export const folks = ["松伯", "书遥", "阿砚", "小满"];
export const lines = [
  "慢些走。花丛旁的金光，是你这趟要找的东西。",
  "我把每一株花都写进了册子。来看看你的收藏吧。",
  "手慢不要紧。针脚错了就再来，布料我替你留着！",
  "我来照看柜台。你挑一位客人，咱们开张吧！",
];
export const gifts = [
  "听雨香囊",
  "金莲花笺",
  "云果风铃",
  "萤雪香囊",
  "星竹书签",
  "朝凤悬铃",
];
export const formulas = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 8],
  [7, 9],
  [10, 11],
];
export const technique = ["织锦缝香", "拓印花笺", "调律悬铃"];
export const ranks = ["路边小摊", "临溪小铺", "绣灯名店", "百草老字号"];
export const upgrades = [120, 230, 320];
export const chapters = ["初逢花市", "桥畔来信", "灯会前夕", "百草盛宴"];
export const prices = [45, 52, 58, 76, 84, 98];
const schedule = [
  [0, 1, 2],
  [3, 4, 0],
  [5, 1, 3],
  [4, 2, 5],
];
export const asks = [
  [
    "我想把山雨的声音，带给远行的老友。",
    "给我留一枚夹在旧书里，别折了花瓣。",
    "新窑开工，想听窗边多一点风声。",
  ],
  [
    "穿过溪桥去吧，山谷里的萤光最衬白花。",
    "竹叶与星光，我想把它们夹在同一页。",
    "今晚轮到我摆摊，想挂一枚小香囊。",
  ],
  [
    "我想把日出的颜色，挂在画室门口。",
    "再添两枚花笺，送给一对爱读书的姐妹。",
    "夜色渐深，两只萤雪香囊能点亮摊头。",
  ],
  [
    "今年的灯会，我想给孩子们留两张书签。",
    "竹棚两角各挂一只，一起听风吧。",
    "最后一对朝凤铃，留给灯会的长街。",
  ],
];
export type Order = { who: number; gift: number; qty: number; paid: boolean };
export function batch(w: number): Order[] {
  return Array.from({ length: 3 }, (_, j) => ({
    who: (w + j) % 4,
    gift: schedule[w]?.[j] ?? Math.floor(Math.random() * 6),
    qty: w >= 3 || (w === 2 && j > 0) ? 2 : 1,
    paid: false,
  }));
}
export function initial() {
  return {
    version:2, quick:false, sky:Math.floor(Math.random()*3), picked:0, nextCache:0, silk:0,
    relic:[0,0,0,0], fine:[0,0,0,0], bond:[0,0,0,0], known:[false,false,false,false],
    slots:[-1,-1,-1], owned:Array<boolean>(7).fill(false),
    bag: Array<number>(12).fill(0),
    vault: Array<number>(12).fill(0),
    seen: Array<boolean>(12).fill(false),
    stock: Array<number>(6).fill(0),
    orders: batch(0),
    focus: 0,
    wave: 0,
    coins: 0,
    xp: 0,
    level: 0,
    sold: 0,
    points: 0,
    coupon: false,
    quiet: false,
    room: 0,
    beds: {} as Record<string, { id: number; due: number }[]>,
    cleared: false,
  };
}
export type State = ReturnType<typeof initial>;
export const capacity = (s: State) => 24 + s.level * 6;
export const count = (a: number[]) => a.reduce((x, y) => x + y, 0);
export function gather(s: State, id: number, n: number) {
  const amount = Math.min(n, capacity(s) - count(s.bag));
  if (amount <= 0) return 0;
  s.bag[id] += amount;
  s.picked++;
  s.seen[id] = true;
  s.xp += amount * 2;
  return amount;
}
export function move(s: State, id: number, back: boolean) {
  const [from, to] = back ? [s.vault, s.bag] : [s.bag, s.vault];
  if (from[id] < 1 || (back && count(s.bag) >= capacity(s))) return false;
  from[id]--;
  to[id]++;
  return true;
}
export const canMake = (s: State, g: number) =>
  formulas[g].every((k) => s.bag[k] > 0);
export function finish(s: State, g: number) {
  if (!canMake(s, g)) return false;
  formulas[g].forEach((k) => s.bag[k]--);
  s.stock[g]++;
  s.xp += 12;
  return true;
}
export function sell(s: State, i: number) {
  const o = s.orders[i];
  if (!o || o.paid || s.stock[o.gift] < o.qty) return 0;
  const amount = prices[o.gift] * o.qty;
  s.stock[o.gift] -= o.qty;
  o.paid = true;
  s.coins += amount;
  s.sold++;
  s.xp += 25;
  s.points += 10;
  s.focus = s.orders.findIndex((x) => !x.paid);
  if (s.focus === -1 && s.level === 3) {
    s.cleared = true;
    advance(s);
  }
  return amount;
}
function advance(s: State) {
  s.orders = batch(++s.wave);
  s.focus = 0;
}
export function upgrade(s: State) {
  if (s.focus !== -1 || s.level >= 3 || s.coins < upgrades[s.level])
    return false;
  s.coins -= upgrades[s.level++];
  advance(s);
  return true;
}
export function voucher(s: State) {
  if (s.coupon || s.points < 100) return false;
  s.points -= 100;
  s.coupon = true;
  return true;
}
export const key = "atelier.save.v1";
export function read(): State {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "null");
    if (
      a &&
      a.bag?.length === 12 &&
      a.vault?.length === 12 &&
      a.seen?.length === 12 &&
      a.stock?.length === 6 &&
      a.orders?.length === 3 &&
      a.focus >= -1 &&
      a.focus <= 2 &&
      rooms[a.room] &&
      a.beds &&
      ranks[a.level] &&
      [...a.bag, ...a.vault, ...a.stock].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) &&
      a.orders.every((o: Order) => gifts[o.gift] && o.qty >= 1)
    )
    {
      const s=initial()
      const valid=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0
      for(const k of ['known','owned','fine','relic','slots','bond'] as const){
        const arr=a[k]
        if(!Array.isArray(arr)||arr.length!==s[k].length||!arr.every((n:unknown)=>
          k==='known'||k==='owned'?typeof n==='boolean':k==='slots'?Number.isInteger(n)&&Number(n)>=-1&&Number(n)<=6:
          valid(n)&&(k!=='bond'||Number(n)<=2)))delete a[k]
      }
      for(const k of ['silk','picked','nextCache','sky'])if(!valid(a[k])||(k==='sky'&&a[k]>2))delete a[k]
      return {...s,...a,version:2,quick:false}
    }
  } catch {}
  return initial();
}
export function save(s: State) {
  if(s.quick)return true;
  try {
    localStorage.setItem(key, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function beds(s: State, r: number) {
  return (s.beds[r] ??= shuffle(
    (r === 0
      ? [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3]
      : [8, 9, 10, 11, 8, 9, 10, 11]
    ).map((id) => ({ id, due: 0 })),
  ));
}
export function respawn(s: State, r: number, i: number, now: number) {
  const plants = beds(s, r),
    b = plants[i];
  if (!b.due || b.due > now) return false;
  b.due = 0;
  return true;
}
export function nextGoal(s: State) {
  if (s.focus < 0) return "本轮已交齐 · 去小铺升级";
  const { gift: g, qty } = s.orders[s.focus];
  const left = qty - s.stock[g];
  if (left <= 0) return "前往小铺 · 交付" + gifts[g] + " ×" + qty;
  const miss = formulas[g].filter((k) => s.bag[k] < left);
  if (canMake(s, g)) return "去工坊 · 制作" + gifts[g] + " ×" + left;
  if (miss.some((k) => s.vault[k] && s.bag[k] === 0))
    return "去百草阁 · 取回寄存的花材";
  if (count(s.bag) >= capacity(s)) return "背包满了 · 去百草阁寄存";
  return (
    "采集 " + miss.map((k) => herbs[k] + " ×" + (left - s.bag[k])).join("、")
  );
}
export const beats = [0.26, 0.68, 0.43];
export const inTime = (
  v: number,
  step: number,
  assist: number,
  targets = beats,
) => Math.abs(v - targets[step]) <= Math.min(0.25, 0.105 + assist * 0.035);
export const balanced = (l: number, r: number, lw = 2, rw = 3) =>
  l * lw === r * rw;
