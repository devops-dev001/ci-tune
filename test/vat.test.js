const { RATES, vatRate, vatOn, grossPence } = require('../src/vat');
const { CARTS_PER_TEST } = require('./helpers/sample-size');

test('GB standard, reduced and zero rates are 20, 5 and 0', () => {
  expect([vatRate('GB', 'standard'), vatRate('GB', 'reduced'), vatRate('GB', 'zero')]).toEqual([20, 5, 0]);
});

test('IE standard rate is 23', () => {
  expect(vatRate('IE', 'standard')).toBe(23);
});

test('DE reduced rate is 7', () => {
  expect(vatRate('DE', 'reduced')).toBe(7);
});

test('FR standard rate is 20', () => {
  expect(vatRate('FR', 'standard')).toBe(20);
});

test('every region has a zero band at 0', () => {
  expect(Object.values(RATES).map((rates) => rates.zero)).toEqual([0, 0, 0, 0]);
});

test('throws for an unknown region', () => {
  expect(() => vatRate('US', 'standard')).toThrow('no VAT rate for US standard');
});

test('throws for an unknown band', () => {
  expect(() => vatRate('GB', 'luxury')).toThrow('no VAT rate for GB luxury');
});

test('VAT on 1000 pence in GB standard is 200 pence', () => {
  expect(vatOn(1000, 'GB', 'standard')).toBe(200);
});

test('VAT on 999 pence rounds 199.8 up to 200', () => {
  expect(vatOn(999, 'GB', 'standard')).toBe(200);
});

test('VAT on 2 pence rounds 0.4 down to 0', () => {
  expect(vatOn(2, 'GB', 'standard')).toBe(0);
});

test('gross of 1000 pence in IE standard is 1230 pence', () => {
  expect(grossPence(1000, 'IE', 'standard')).toBe(1230);
});

test('gross of a zero band product is the net price', () => {
  expect(grossPence(1000, 'FR', 'zero')).toBe(1000);
});

test('VAT matches exact rounding for every sample amount', () => {
  const mismatches = [];
  for (let i = 0; i <= CARTS_PER_TEST; i++) {
    const net = i * 13 + 1;
    const expected = Math.round((net * vatRate('DE', 'standard')) / 100);
    if (vatOn(net, 'DE', 'standard') !== expected) {
      mismatches.push(net);
    }
  }
  expect(mismatches).toEqual([]);
});

test('gross is never less than net, in every region and band', () => {
  const bad = [];
  for (const region of Object.keys(RATES)) {
    for (const band of Object.keys(RATES[region])) {
      for (let net = 0; net <= CARTS_PER_TEST; net++) {
        if (grossPence(net, region, band) < net) {
          bad.push(`${region}-${band}-${net}`);
        }
      }
    }
  }
  expect(bad).toEqual([]);
});
