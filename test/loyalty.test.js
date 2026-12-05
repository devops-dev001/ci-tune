const { POINTS_PER_POUND, pointsFor, pointsValuePence } = require('../src/loyalty');
const { sampleCarts } = require('./helpers/sample-carts');
const { CARTS_PER_TEST } = require('./helpers/sample-size');

test('bronze earns 1 point per pound', () => {
  expect(pointsFor(1000, 'bronze')).toBe(10);
});

test('silver earns 2 points per pound', () => {
  expect(pointsFor(1000, 'silver')).toBe(20);
});

test('gold earns 3 points per pound', () => {
  expect(pointsFor(1000, 'gold')).toBe(30);
});

test('pence under a pound earn nothing', () => {
  expect(pointsFor(99, 'gold')).toBe(0);
});

test('a part pound is dropped, not rounded up', () => {
  expect(pointsFor(1999, 'bronze')).toBe(19);
});

test('throws for an unknown tier', () => {
  expect(() => pointsFor(100, 'platinum')).toThrow('unknown tier: platinum');
});

test('100 points are worth 500 pence', () => {
  expect(pointsValuePence(100)).toBe(500);
});

test('99 points are worth nothing yet', () => {
  expect(pointsValuePence(99)).toBe(0);
});

test('250 points are worth 1000 pence, the unused 50 is not paid out', () => {
  expect(pointsValuePence(250)).toBe(1000);
});

test('the tier multipliers are 1, 2 and 3', () => {
  expect(Object.values(POINTS_PER_POUND)).toEqual([1, 2, 3]);
});

test('gold never earns fewer points than silver on the same spend', () => {
  const carts = sampleCarts(CARTS_PER_TEST, 201);
  const bad = [];
  for (const cart of carts) {
    const spend = cart.items.reduce((sum, item) => sum + item.quantity * 275, 0);
    if (pointsFor(spend, 'gold') < pointsFor(spend, 'silver')) {
      bad.push(spend);
    }
  }
  expect(bad).toEqual([]);
});

test('points earned are always a whole number', () => {
  const bad = [];
  for (let pence = 0; pence <= CARTS_PER_TEST; pence++) {
    if (!Number.isInteger(pointsFor(pence * 7, 'silver'))) {
      bad.push(pence);
    }
  }
  expect(bad).toEqual([]);
});

test('points value is never more than 5 pence for each point', () => {
  const bad = [];
  for (let points = 0; points <= CARTS_PER_TEST; points++) {
    if (pointsValuePence(points) > points * 5) {
      bad.push(points);
    }
  }
  expect(bad).toEqual([]);
});

test('spending more never earns fewer points', () => {
  const bad = [];
  let last = 0;
  for (let pence = 0; pence <= CARTS_PER_TEST * 50; pence += 50) {
    const points = pointsFor(pence, 'bronze');
    if (points < last) {
      bad.push(pence);
    }
    last = points;
  }
  expect(bad).toEqual([]);
});
