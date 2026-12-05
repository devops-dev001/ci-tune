const { applyCoupon, couponSaving } = require('../src/coupons');
const { sampleCarts } = require('./helpers/sample-carts');
const { CARTS_PER_COUPON_TEST } = require('./helpers/sample-size');

const cartTotals = (seed, unit) => sampleCarts(CARTS_PER_COUPON_TEST, seed).map((cart) => cart.items.reduce((sum, item) => sum + item.quantity * unit, 0));

test('10 percent off 1000 pence leaves 900 pence', () => {
  expect(applyCoupon(1000, { type: 'percent', value: 10 })).toBe(900);
});

test('a percent coupon rounds the saving half up', () => {
  expect(couponSaving(999, { type: 'percent', value: 10 })).toBe(100);
});

test('a fixed coupon takes off its value', () => {
  expect(applyCoupon(1500, { type: 'fixed', value: 500 })).toBe(1000);
});

test('a fixed coupon never makes the price negative', () => {
  expect(applyCoupon(300, { type: 'fixed', value: 500 })).toBe(0);
});

test('a 0 percent coupon changes nothing', () => {
  expect(applyCoupon(777, { type: 'percent', value: 0 })).toBe(777);
});

test('a 100 percent coupon makes the price 0', () => {
  expect(applyCoupon(777, { type: 'percent', value: 100 })).toBe(0);
});

test('a coupon saving is the price minus the discounted price', () => {
  expect(couponSaving(1500, { type: 'fixed', value: 500 })).toBe(500);
});

test('a fixed coupon saving is capped at the price', () => {
  expect(couponSaving(300, { type: 'fixed', value: 500 })).toBe(300);
});

test('throws for an unknown coupon type', () => {
  expect(() => applyCoupon(100, { type: 'bogus', value: 1 })).toThrow('unknown coupon type: bogus');
});

test('a discounted cart is never above the cart price', () => {
  const bad = cartTotals(101, 250).filter((total) => applyCoupon(total, { type: 'percent', value: 15 }) > total);
  expect(bad).toEqual([]);
});

test('a fixed coupon never makes a sample cart negative', () => {
  const bad = cartTotals(102, 199).filter((total) => applyCoupon(total, { type: 'fixed', value: 2000 }) < 0);
  expect(bad).toEqual([]);
});

test('a 20 percent coupon never costs more than a 10 percent coupon', () => {
  const bad = cartTotals(103, 320).filter((total) => applyCoupon(total, { type: 'percent', value: 20 }) > applyCoupon(total, { type: 'percent', value: 10 }));
  expect(bad).toEqual([]);
});

test('the coupon saving and the discounted price add up to the cart price', () => {
  const coupon = { type: 'percent', value: 25 };
  const bad = cartTotals(104, 410).filter((total) => couponSaving(total, coupon) + applyCoupon(total, coupon) !== total);
  expect(bad).toEqual([]);
});

test('a percent coupon never gives back more than the price', () => {
  const bad = [];
  for (let pence = 0; pence <= CARTS_PER_COUPON_TEST; pence++) {
    if (couponSaving(pence, { type: 'percent', value: 60 }) > pence) {
      bad.push(pence);
    }
  }
  expect(bad).toEqual([]);
});
