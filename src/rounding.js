// Whole-number rounding for pence. Halves round up.
// Inputs are non-negative integers.
function divideRoundHalfUp(amount, divisor) {
  return Math.floor((2 * amount + divisor) / (2 * divisor));
}

// Percent of a whole pence amount, rounded half up.
function percentOf(pence, percent) {
  return divideRoundHalfUp(pence * percent, 100);
}

module.exports = { divideRoundHalfUp, percentOf };
