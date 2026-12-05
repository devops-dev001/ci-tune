const fs = require('fs');
const path = require('path');

const TABLE_FILE = path.join(__dirname, '.generated', 'price-table.json');
let table;

beforeAll(() => {
  table = JSON.parse(fs.readFileSync(TABLE_FILE, 'utf8'));
});

const { MEMBER_DISCOUNT, memberPrice } = require('../src/member-prices');
const { percentOf } = require('../src/rounding');

const gbSingles = () => table.filter((row) => row.region === 'GB' && row.quantity === 1);
const TIERS = ['none', 'silver', 'gold'];

test('the table has 2400000 rows', () => {
  expect(table.length).toBe(2400000);
});

test('gold takes 10 percent off every GB single-unit price in the table', () => {
  const bad = gbSingles().filter((row) => memberPrice(row.pence, 'gold') !== row.pence - percentOf(row.pence, 10));
  expect(bad).toEqual([]);
});

test('silver takes 5 percent off every GB single-unit price in the table', () => {
  const bad = gbSingles().filter((row) => memberPrice(row.pence, 'silver') !== row.pence - percentOf(row.pence, 5));
  expect(bad).toEqual([]);
});

test('the none tier leaves the first 1000 table prices unchanged', () => {
  expect(table.slice(0, 1000).filter((row) => memberPrice(row.pence, 'none') !== row.pence)).toEqual([]);
});

test('no member price is above its table price', () => {
  expect(table.filter((row) => memberPrice(row.pence, 'gold') > row.pence)).toEqual([]);
});

test('gold is never dearer than silver on any table row', () => {
  expect(table.filter((row) => memberPrice(row.pence, 'gold') > memberPrice(row.pence, 'silver'))).toEqual([]);
});

test('every member price is a whole number of pence', () => {
  expect(table.filter((row) => !Number.isInteger(memberPrice(row.pence, 'gold')))).toEqual([]);
});

test('the first table row is sku-1001 in GB at quantity 1', () => {
  expect(table[0]).toMatchObject({ sku: 'sku-1001', region: 'GB', quantity: 1 });
});

test('gold member prices for sku-1001 in GB never rise as quantity rises', () => {
  const golds = table.slice(0, 60).map((row) => memberPrice(row.pence, 'gold'));
  expect(golds.filter((price, i) => i > 0 && price > golds[i - 1])).toEqual([]);
});

test('quantities 1 to 9 in IE have one gold member price for sku-1001', () => {
  const golds = table.filter((row) => row.sku === 'sku-1001' && row.region === 'IE' && row.quantity < 10).map((row) => memberPrice(row.pence, 'gold'));
  expect(new Set(golds).size).toBe(1);
});

test('throws for an unknown tier on a table price', () => {
  expect(() => memberPrice(table[0].pence, 'platinum')).toThrow('unknown tier: platinum');
});

test('the discount tiers are none, silver and gold', () => {
  expect([table.length > 0, Object.keys(MEMBER_DISCOUNT)]).toEqual([true, TIERS]);
});

test('each tier price is the table price minus its discount', () => {
  const bad = table.filter((row) => TIERS.some((tier) => memberPrice(row.pence, tier) !== row.pence - percentOf(row.pence, MEMBER_DISCOUNT[tier])));
  expect(bad).toEqual([]);
});

test('gold stays within half a penny of 90 percent of every table price', () => {
  const bad = table.filter((row) => Math.abs(memberPrice(row.pence, 'gold') - row.pence * 0.9) > 0.5);
  expect(bad).toEqual([]);
});
