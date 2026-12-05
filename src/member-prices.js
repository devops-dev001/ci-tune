const { percentOf } = require('./rounding');

// Member discount in whole percent, by tier.
const MEMBER_DISCOUNT = { none: 0, silver: 5, gold: 10 };

function memberPrice(pence, tier) {
  const percent = MEMBER_DISCOUNT[tier];
  if (percent === undefined) {
    throw new Error(`unknown tier: ${tier}`);
  }
  return pence - percentOf(pence, percent);
}

module.exports = { MEMBER_DISCOUNT, memberPrice };
