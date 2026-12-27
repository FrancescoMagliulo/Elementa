// Mini sistema di eventi (publish / subscribe)
const listeners = new Map();

export function on(event, fn) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(fn);
  return () => listeners.get(event).delete(fn);
}

export function emit(event, data) {
  (listeners.get(event) || []).forEach((fn) => {
    try { fn(data); } catch (e) { console.error('[events]', event, e); }
  });
}
