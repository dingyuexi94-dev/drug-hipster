export const W = 40,
  H = 23,
  T = 32;
export const plots = [
  [194, 323],
  [325, 264],
  [493, 277],
  [739, 241],
  [890, 296],
  [254, 475],
  [434, 426],
  [620, 365],
  [819, 433],
  [548, 574],
  [723, 522],
  [922, 527],
];
export const grove = [
  [271, 286],
  [445, 304],
  [709, 279],
  [847, 361],
  [292, 473],
  [511, 509],
  [687, 440],
  [893, 520],
];
export const stations = [
  [309, 386],
  [408, 365],
  [448, 365],
  [453, 376],
  [315, 380],
];
export const npcs = [
  [593, 270],
  [809, 355],
  [815, 344],
  [832, 371],
  [602, 273],
];
export function grid(r: number) {
  return Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      let solid = x < 4 || x > 35 || y < 8 || y > 19;
      if (r === 0 || r === 4) {
        solid = x < 4 || y < 6 || y > 18 || x > 31;
        if (
          (y === 6 && (x < 9 || x > 26)) ||
          (y === 18 && (x < 10 || x > 25)) ||
          (x < 6 && y > 15)
        )
          solid = true;
        if (r === 0 && y === 11 && x >= 32 && x <= 37) solid = false;
        if (r === 4 && y === 11 && x >= 32 && x <= 37) solid = false;
        if (
          (r === 0 && x >= 10 && x <= 12 && y >= 15 && y <= 16) ||
          (r === 4 && x >= 16 && x <= 18 && y >= 10 && y <= 11)
        )
          solid = true;
      } else {
        if (y < 9) solid = true;
        if (x >= 11 && x <= 16 && y >= 10 && y <= 11) solid = true;
        if (r === 1 && x >= 27 && x <= 30 && y >= 14 && y <= 15) solid = true;
      }
      return solid ? 0 : -1;
    }),
  );
}
export type Point = { x: number; y: number };
export const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
export function path(data: number[][], from: Point, to: Point) {
  const index = (p: Point) => Math.floor(p.y / T) * W + Math.floor(p.x / T);
  const center = (n: number) => ({
    x: (n % W) * T + 16,
    y: Math.floor(n / W) * T + 16,
  });
  const first = index(from),
    q = [first],
    prev = new Map<number, number>([[first, -1]]);
  let best = first;
  for (let i = 0; i < q.length; i++) {
    const n = q[i];
    if (dist(center(n), to) < dist(center(best), to)) best = n;
    if (best === index(to)) break;
    for (const d of [1, -1, W, -W]) {
      const k = n + d;
      if (!prev.has(k) && data[Math.floor(k / W)]?.[k % W] === -1) {
        q.push(k);
        prev.set(k, n);
      }
    }
  }
  const route: Point[] = [];
  while (best !== first) {
    route.unshift(center(best));
    best = prev.get(best)!;
  }
  if (route.length) route.unshift(center(first));
  return route;
}
