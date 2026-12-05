# shop-pricing-rules

Pricing rules for the online shop. The library covers VAT, rounding, currency, coupons, loyalty points, member prices and promotions. All money is in whole pence.

Run the tests: `npm test`

## CI rules

The team agreed these rules for the CI run on every push to main.

1. The slowest job of a run must finish within 60 seconds.
2. The job durations of one push may add up to at most 2 minutes.
3. The test count is 120. It must never drop.
4. npm test runs the tests in one process. Parallel Jest workers made some tests fail, and nobody found out why.
