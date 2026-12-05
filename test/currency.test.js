const { currencyFor, formatPence, parsePence } = require('../src/currency');
const { CARTS_PER_TEST } = require('./helpers/sample-size');

test('GB uses GBP', () => {
  expect(currencyFor('GB')).toBe('GBP');
});

test('IE, FR and DE use EUR', () => {
  expect(['IE', 'FR', 'DE'].map(currencyFor)).toEqual(['EUR', 'EUR', 'EUR']);
});

test('formats 1299 pence in GBP as £12.99', () => {
  expect(formatPence(1299, 'GBP')).toBe('£12.99');
});

test('pads pence to two digits', () => {
  expect(formatPence(5, 'GBP')).toBe('£0.05');
});

test('formats EUR with the euro sign', () => {
  expect(formatPence(100000, 'EUR')).toBe('€1000.00');
});

test('formats a negative amount with the sign first', () => {
  expect(formatPence(-250, 'GBP')).toBe('-£2.50');
});

test('parses £12.99 into 1299 pence', () => {
  expect(parsePence('£12.99')).toBe(1299);
});

test('parses 12.5 as 1250 pence', () => {
  expect(parsePence('12.5')).toBe(1250);
});

test('parses a whole number of pounds', () => {
  expect(parsePence('7')).toBe(700);
});

test('parses a negative amount', () => {
  expect(parsePence('-£1.05')).toBe(-105);
});

test('rejects text that is not an amount', () => {
  expect(() => parsePence('twelve pounds')).toThrow('bad amount');
});

test('format and parse give back the same pence for every sample value', () => {
  const mismatches = [];
  for (let i = 0; i <= CARTS_PER_TEST; i++) {
    const pence = i * 197;
    if (parsePence(formatPence(pence, 'GBP')) !== pence) {
      mismatches.push(pence);
    }
  }
  expect(mismatches).toEqual([]);
});

test('every formatted amount has exactly two decimal digits', () => {
  const bad = [];
  for (let i = 0; i <= CARTS_PER_TEST; i++) {
    if (!/\.\d{2}$/.test(formatPence(i * 31, 'EUR'))) {
      bad.push(i);
    }
  }
  expect(bad).toEqual([]);
});

test('every formatted amount starts with the currency symbol', () => {
  const bad = [];
  for (let i = 0; i <= CARTS_PER_TEST; i++) {
    if (!formatPence(i * 31, 'GBP').startsWith('£')) {
      bad.push(i);
    }
  }
  expect(bad).toEqual([]);
});
