// Seeded cart generator. The same seed always gives the same carts.
const REGIONS = ['GB', 'IE', 'FR', 'DE'];

function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Returns `count` carts: { region, items: [{ sku, quantity }] }.
function sampleCarts(count, seed) {
  const random = mulberry32(seed);
  const carts = [];
  for (let i = 0; i < count; i++) {
    const lineCount = 1 + Math.floor(random() * 4);
    const items = [];
    for (let line = 0; line < lineCount; line++) {
      const sku = `sku-${1001 + Math.floor(random() * 400)}`;
      const quantity = 1 + Math.floor(random() * 60);
      items.push({ sku, quantity });
    }
    carts.push({ region: REGIONS[Math.floor(random() * REGIONS.length)], items });
  }
  return carts;
}

module.exports = { mulberry32, sampleCarts, REGIONS };
