const { grossPence } = require('./vat');
const { divideRoundHalfUp } = require('./rounding');

// From this quantity on, the net unit price drops by the percent.
const QUANTITY_BREAKS = [
  { from: 25, percent: 10 },
  { from: 10, percent: 5 },
];

function breakPercent(quantity) {
  const found = QUANTITY_BREAKS.find((step) => quantity >= step.from);
  return found ? found.percent : 0;
}

// Unit price in whole pence, VAT included, for one product in one region.
function priceFor(product, region, quantity) {
  const percent = breakPercent(quantity);
  const net = divideRoundHalfUp(product.basePence * (100 - percent), 100);
  return grossPence(net, region, product.vatBand);
}

module.exports = { QUANTITY_BREAKS, breakPercent, priceFor };
