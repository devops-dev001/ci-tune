const { divideRoundHalfUp, percentOf } = require('../src/rounding');
const { CARTS_PER_TEST } = require('./helpers/sample-size');

test('5 divided by 2 rounds 2.5 up to 3', () => {
  expect(divideRoundHalfUp(5, 2)).toBe(3);
});

test('4 divided by 2 is 2', () => {
  expect(divideRoundHalfUp(4, 2)).toBe(2);
});

test('1 divided by 2 rounds 0.5 up to 1', () => {
  expect(divideRoundHalfUp(1, 2)).toBe(1);
});

test('0 divided by 7 is 0', () => {
  expect(divideRoundHalfUp(0, 7)).toBe(0);
});

test('7 divided by 7 is 1', () => {
  expect(divideRoundHalfUp(7, 7)).toBe(1);
});

test('10 divided by 4 rounds 2.5 up to 3', () => {
  expect(divideRoundHalfUp(10, 4)).toBe(3);
});

test('9 divided by 4 rounds 2.25 down to 2', () => {
  expect(divideRoundHalfUp(9, 4)).toBe(2);
});

test('11 divided by 4 rounds 2.75 up to 3', () => {
  expect(divideRoundHalfUp(11, 4)).toBe(3);
});

test('10 percent of 1000 pence is 100 pence', () => {
  expect(percentOf(1000, 10)).toBe(100);
});

test('10 percent of 999 pence rounds 99.9 up to 100', () => {
  expect(percentOf(999, 10)).toBe(100);
});

test('50 percent of 1 penny rounds 0.5 up to 1', () => {
  expect(percentOf(1, 50)).toBe(1);
});

test('0 percent of anything is 0', () => {
  expect(percentOf(12345, 0)).toBe(0);
});

test('100 percent of an amount is the amount', () => {
  expect(percentOf(200, 100)).toBe(200);
});

test('divideRoundHalfUp matches Math.round for every sample amount', () => {
  const mismatches = [];
  for (const divisor of [2, 4, 8, 10]) {
    for (let amount = 0; amount <= CARTS_PER_TEST; amount++) {
      if (divideRoundHalfUp(amount, divisor) !== Math.round(amount / divisor)) {
        mismatches.push(`${amount}/${divisor}`);
      }
    }
  }
  expect(mismatches).toEqual([]);
});
