const { percentOf } = require('./rounding');

// VAT rates in whole percent, by region and band.
const RATES = {
  GB: { standard: 20, reduced: 5, zero: 0 },
  IE: { standard: 23, reduced: 13, zero: 0 },
  FR: { standard: 20, reduced: 5, zero: 0 },
  DE: { standard: 19, reduced: 7, zero: 0 },
};

function vatRate(region, band) {
  const rates = RATES[region];
  if (!rates || rates[band] === undefined) {
    throw new Error(`no VAT rate for ${region} ${band}`);
  }
  return rates[band];
}

// VAT on a net amount, in whole pence.
function vatOn(netPence, region, band) {
  return percentOf(netPence, vatRate(region, band));
}

function grossPence(netPence, region, band) {
  return netPence + vatOn(netPence, region, band);
}

module.exports = { RATES, vatRate, vatOn, grossPence };
