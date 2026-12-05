const fs = require('fs');
const path = require('path');

const TABLE_FILE = path.join(__dirname, '.generated', 'price-table.json');
let table;

beforeAll(() => {
  table = JSON.parse(fs.readFileSync(TABLE_FILE, 'utf8'));
});

const { freeUnits, payForUnits } = require('../src/promotions');

// Promotion rule used here: "buy N, get one free". Every (N + 1)th unit is free.
// The table has one price per product, region and quantity from 1 to 1500.
// These tests take real prices from the table, so a missing table fails every test below.
// The totals must stay whole pence and must never go below zero or above the full price.

test('the table has 2400000 rows', () => {
  expect(table.length).toBe(2400000);
});

test('buy 2 get 1 free gives 1 free unit for 3 and 0 for 2', () => {
  expect([table.length > 0, freeUnits(3, 2), freeUnits(2, 2)]).toEqual([true, 1, 0]);
});

test('buy 2 get 1 free over the table row count frees 800000 units', () => {
  expect(freeUnits(table.length, 2)).toBe(800000);
});

test('3 units at a table price pay for 2', () => {
  expect(payForUnits(3, table[0].pence, 2)).toBe(2 * table[0].pence);
});

test('2 units at a table price pay for both', () => {
  expect(payForUnits(2, table[0].pence, 2)).toBe(2 * table[0].pence);
});

test('no promotion total is above the full price, for the first 2000 rows', () => {
  expect(table.slice(0, 2000).filter((row) => payForUnits(row.quantity, row.pence, 2) > row.quantity * row.pence)).toEqual([]);
});

test('buy 1 get 1 free charges for the odd unit only', () => {
  const bad = table.slice(0, 500).filter((row) => payForUnits(row.quantity, row.pence, 1) !== Math.ceil(row.quantity / 2) * row.pence);
  expect(bad).toEqual([]);
});

test('no promotion total is negative', () => {
  expect(table.filter((row) => payForUnits(row.quantity, row.pence, 3) < 0)).toEqual([]);
});

test('every promotion total is a whole number of pence', () => {
  expect(table.filter((row) => !Number.isInteger(payForUnits(row.quantity, row.pence, 2)))).toEqual([]);
});

test('more units never cost less for the first table price', () => {
  const unit = table[0].pence;
  const totals = table.slice(0, 60).map((row) => payForUnits(row.quantity, unit, 2));
  expect(totals.filter((total, i) => i > 0 && total < totals[i - 1])).toEqual([]);
});

test('buy 1 get 1 free over the table row count frees 1200000 units', () => {
  expect(freeUnits(table.length, 1)).toBe(1200000);
});

test('free units are never more than the units bought, for every table row', () => {
  expect(table.filter((row) => freeUnits(row.quantity, 2) > row.quantity)).toEqual([]);
});

test('quantity 6 with buy 2 get 1 free gives 2 free units on the table', () => {
  expect([freeUnits(6, 2), table[0].quantity]).toEqual([2, 1]);
});

test('a 60 unit order with buy 3 get 1 free gets 15 free units', () => {
  expect([freeUnits(60, 3), table.filter((row) => row.quantity === 60).length]).toEqual([15, 1600]);
});
