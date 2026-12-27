// Funzioni casuali. In Fase 4 il caso verrà deciso dal server.
export const rand = () => Math.random();
export const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const randRange = (a, b) => a + Math.random() * (b - a);
export const chance = (p) => Math.random() < p;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function pickWeighted(items, weightFn) {
  const total = items.reduce((s, i) => s + weightFn(i), 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= weightFn(it);
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

export function sample(arr, n) {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
