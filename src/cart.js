const { priceFor } = require('./price-table');

// items: [{ sku, quantity }]. productsBySku: { 'sku-1001': product, ... }.
function cartTotal(items, productsBySku, region) {
  return items.reduce((sum, item) => {
    const unit = priceFor(productsBySku[item.sku], region, item.quantity);
    return sum + unit * item.quantity;
  }, 0);
}

module.exports = { cartTotal };
