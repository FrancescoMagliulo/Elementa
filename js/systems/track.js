// Contatori per imprese e obiettivi giornalieri
export function track(state, key, n = 1) {
  const c = state.track.counters; c[key] = (c[key] || 0) + n;
}
export const trackMax = (state, key, v) => { const c = state.track.counters; if (v > (c[key] || 0)) c[key] = v; };
export const counter = (state, key) => state.track.counters[key] || 0;
