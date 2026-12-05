// "Buy N, get one free": every (N + 1)th unit is free.
function freeUnits(quantity, n) {
  return Math.floor(quantity / (n + 1));
}

// Pence to pay for `quantity` units at `unitPence` under "buy N, get one free".
function payForUnits(quantity, unitPence, n) {
  return (quantity - freeUnits(quantity, n)) * unitPence;
}

module.exports = { freeUnits, payForUnits };
