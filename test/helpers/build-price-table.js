// Builds the price table that some tests read.
// It writes test/.generated/price-table.json.
const fs = require('fs');
const path = require('path');
const products = require('../../data/products.json');
const { priceFor } = require('../../src/price-table');

const REGIONS = ['GB', 'IE', 'FR', 'DE'];
const MAX_QUANTITY = 1500;
const TABLE_FILE = path.join(__dirname, '..', '.generated', 'price-table.json');

module.exports = async function buildPriceTable() {
  const started = Date.now();
  const rows = [];
  for (const product of products) {
    for (const region of REGIONS) {
      for (let quantity = 1; quantity <= MAX_QUANTITY; quantity++) {
        rows.push({ sku: product.sku, region, quantity, pence: priceFor(product, region, quantity) });
      }
    }
  }
  fs.mkdirSync(path.dirname(TABLE_FILE), { recursive: true });
  fs.writeFileSync(TABLE_FILE, JSON.stringify(rows));
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`price table: ${rows.length} rows built in ${seconds} s`);
};
