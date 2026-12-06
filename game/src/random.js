// random.js — seeded randomness for VESPER DRIFT. One job: a deterministic
// mulberry32 stream so staged shots and starfields are identical every run.
window.VD = window.VD || {};

VD.makeRandom = function makeRandom(seed) {
  let state = seed >>> 0;
  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function nextRange(min, max) {
    return min + (max - min) * nextFloat();
  }
  function nextInt(min, max) {
    return Math.floor(nextRange(min, max + 1));
  }
  function pick(list) {
    return list[Math.floor(nextFloat() * list.length)];
  }
  return { nextFloat, nextRange, nextInt, pick };
};

VD.seedFromQuery = function seedFromQuery(search) {
  const params = new URLSearchParams(search || "");
  const raw = parseInt(params.get("seed") || "1", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
};
