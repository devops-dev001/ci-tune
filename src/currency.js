const SYMBOLS = { GBP: '£', EUR: '€' };
const CURRENCY_FOR_REGION = { GB: 'GBP', IE: 'EUR', FR: 'EUR', DE: 'EUR' };

function currencyFor(region) {
  return CURRENCY_FOR_REGION[region];
}

// Formats whole pence, for example 1299 in GBP gives "£12.99".
function formatPence(pence, currency) {
  const sign = pence < 0 ? '-' : '';
  const abs = Math.abs(pence);
  const pounds = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}${SYMBOLS[currency]}${pounds}.${rest}`;
}

// Reads "£12.99", "12.5" or "-£1.05" into whole pence.
function parsePence(text) {
  const match = /^(-?)[£€]?(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) {
    throw new Error(`bad amount: ${text}`);
  }
  const pence = Number(match[2]) * 100 + Number((match[3] || '0').padEnd(2, '0'));
  return match[1] ? -pence : pence;
}

module.exports = { SYMBOLS, currencyFor, formatPence, parsePence };
