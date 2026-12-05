const { percentOf } = require('./rounding');

// A coupon is { type: 'percent', value: 10 } or { type: 'fixed', value: 500 }.
// A fixed value is in pence. The price never goes below zero.
function applyCoupon(pence, coupon) {
  if (coupon.type === 'percent') {
    return pence - percentOf(pence, coupon.value);
  }
  if (coupon.type === 'fixed') {
    return Math.max(0, pence - coupon.value);
  }
  throw new Error(`unknown coupon type: ${coupon.type}`);
}

function couponSaving(pence, coupon) {
  return pence - applyCoupon(pence, coupon);
}

module.exports = { applyCoupon, couponSaving };
