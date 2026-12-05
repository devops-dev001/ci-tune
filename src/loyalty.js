// Points per whole pound spent, by tier.
const POINTS_PER_POUND = { bronze: 1, silver: 2, gold: 3 };

// Points earned on a spend in pence. Pence under a pound earn nothing.
function pointsFor(pence, tier) {
  const multiplier = POINTS_PER_POUND[tier];
  if (multiplier === undefined) {
    throw new Error(`unknown tier: ${tier}`);
  }
  return Math.floor(pence / 100) * multiplier;
}

// Each full 100 points is worth 500 pence off the next order.
function pointsValuePence(points) {
  return Math.floor(points / 100) * 500;
}

module.exports = { POINTS_PER_POUND, pointsFor, pointsValuePence };
