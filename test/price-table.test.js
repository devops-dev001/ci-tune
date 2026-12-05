const fs = require('fs');
const path = require('path');
const buildPriceTable = require('./helpers/build-price-table');

const TABLE_FILE = path.join(__dirname, '.generated', 'price-table.json');
let table;

beforeAll(async () => {
  await buildPriceTable();
  table = JSON.parse(fs.readFileSync(TABLE_FILE, 'utf8'));
});

const products = require('../data/products.json');
const { QUANTITY_BREAKS, breakPercent, priceFor } = require('../src/price-table');
const { cartTotal } = require('../src/cart');
const { divideRoundHalfUp } = require('../src/rounding');
const { grossPence } = require('../src/vat');
const { sampleCarts } = require('./helpers/sample-carts');
const { CARTS_PER_TEST, CARTS_PER_TABLE_TEST } = require('./helpers/sample-size');

const REGIONS = ['GB', 'IE', 'FR', 'DE'];
const productsBySku = Object.fromEntries(products.map((product) => [product.sku, product]));
let priceIndex;
// Built on first use, after beforeAll has filled the table.
const priceOf = (sku, region, quantity) => {
  priceIndex = priceIndex || new Map(table.map((row) => [`${row.sku}|${row.region}|${row.quantity}`, row.pence]));
  return priceIndex.get(`${sku}|${region}|${quantity}`);
};

test('table has one row for every product, region and quantity', () => {
  expect(table.length).toBe(400 * 4 * 1500);
});

test('every row has sku, region, quantity and pence', () => {
  const bad = table.filter((row) => !row.sku || !row.region || !row.quantity || row.pence === undefined);
  expect(bad).toEqual([]);
});

test('the table covers sku-1001 to sku-1400', () => {
  const skus = new Set(table.map((row) => row.sku));
  expect([skus.size, skus.has('sku-1001'), skus.has('sku-1400')]).toEqual([400, true, true]);
});

test('regions are GB, IE, FR and DE', () => {
  expect([...new Set(table.map((row) => row.region))]).toEqual(REGIONS);
});

test('quantities run from 1 to 1500 and are whole numbers', () => {
  const bad = table.filter((row) => !Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 1500);
  expect(bad).toEqual([]);
});

test('every price is a whole number of pence', () => {
  expect(table.filter((row) => !Number.isInteger(row.pence))).toEqual([]);
});

test('every price is above 0 pence', () => {
  expect(table.filter((row) => row.pence <= 0)).toEqual([]);
});

test('zero band products cost the same as their net price at quantity 1', () => {
  const zero = products.filter((product) => product.vatBand === 'zero');
  const bad = zero.filter((product) => REGIONS.some((region) => priceOf(product.sku, region, 1) !== product.basePence));
  expect([zero.length > 0, bad]).toEqual([true, []]);
});

test('quantity 1 price is the net price plus VAT, for every product and region', () => {
  const bad = [];
  for (const product of products) {
    for (const region of REGIONS) {
      if (priceOf(product.sku, region, 1) !== grossPence(product.basePence, region, product.vatBand)) {
        bad.push(`${product.sku}-${region}`);
      }
    }
  }
  expect(bad).toEqual([]);
});

test('quantity 10 takes 5 percent off the net price before VAT', () => {
  const bad = [];
  for (const product of products) {
    const net = divideRoundHalfUp(product.basePence * 95, 100);
    if (priceOf(product.sku, 'GB', 10) !== grossPence(net, 'GB', product.vatBand)) {
      bad.push(product.sku);
    }
  }
  expect(bad).toEqual([]);
});

test('quantity 25 takes 10 percent off the net price before VAT', () => {
  const bad = [];
  for (const product of products) {
    const net = divideRoundHalfUp(product.basePence * 90, 100);
    if (priceOf(product.sku, 'IE', 25) !== grossPence(net, 'IE', product.vatBand)) {
      bad.push(product.sku);
    }
  }
  expect(bad).toEqual([]);
});

test('quantity 9 has the same unit price as quantity 1', () => {
  const bad = products.filter((product) => REGIONS.some((region) => priceOf(product.sku, region, 9) !== priceOf(product.sku, region, 1)));
  expect(bad).toEqual([]);
});

test('quantity breaks never raise the unit price', () => {
  const bad = [];
  for (const product of products) {
    for (const region of REGIONS) {
      for (let quantity = 2; quantity <= 60; quantity++) {
        if (priceOf(product.sku, region, quantity) > priceOf(product.sku, region, quantity - 1)) {
          bad.push(`${product.sku}-${region}-${quantity}`);
        }
      }
    }
  }
  expect(bad).toEqual([]);
});

test('the quantity breaks start at 10 and at 25', () => {
  expect(QUANTITY_BREAKS.map((step) => step.from)).toEqual([25, 10]);
});

test('breakPercent is 0 below 10, 5 from 10, and 10 from 25', () => {
  expect([breakPercent(9), breakPercent(10), breakPercent(24), breakPercent(25)]).toEqual([0, 5, 5, 10]);
});

test('priceFor agrees with the table for every line of the sample carts', () => {
  const bad = [];
  for (const cart of sampleCarts(CARTS_PER_TEST, 301)) {
    for (const item of cart.items) {
      const product = productsBySku[item.sku];
      if (priceFor(product, cart.region, item.quantity) !== priceOf(item.sku, cart.region, item.quantity)) {
        bad.push(`${item.sku}-${item.quantity}`);
      }
    }
  }
  expect(bad).toEqual([]);
});

test('a cart with no lines totals 0', () => {
  expect(cartTotal([], productsBySku, 'GB')).toBe(0);
});

test('a cart line totals the unit price times the quantity', () => {
  const unit = priceOf('sku-1001', 'GB', 3);
  expect(cartTotal([{ sku: 'sku-1001', quantity: 3 }], productsBySku, 'GB')).toBe(unit * 3);
});

test('a cart with two lines adds both lines', () => {
  const items = [{ sku: 'sku-1002', quantity: 2 }, { sku: 'sku-1003', quantity: 12 }];
  const expected = priceOf('sku-1002', 'FR', 2) * 2 + priceOf('sku-1003', 'FR', 12) * 12;
  expect(cartTotal(items, productsBySku, 'FR')).toBe(expected);
});

test('every sample cart totals the same as the table says', () => {
  const bad = [];
  for (const cart of sampleCarts(CARTS_PER_TABLE_TEST, 302)) {
    const expected = cart.items.reduce((sum, item) => sum + priceOf(item.sku, cart.region, item.quantity) * item.quantity, 0);
    if (cartTotal(cart.items, productsBySku, cart.region) !== expected) {
      bad.push(cart.items.length);
    }
  }
  expect(bad).toEqual([]);
});

test('a unit price at quantity 60 is never above the price at quantity 1', () => {
  const bad = products.filter((product) => REGIONS.some((region) => priceOf(product.sku, region, 60) > priceOf(product.sku, region, 1)));
  expect(bad).toEqual([]);
});

test('the product list has 400 different skus', () => {
  expect(new Set(products.map((product) => product.sku)).size).toBe(400);
});
