var test = require('node:test');
var assert = require('node:assert/strict');

var inventory = require('../lib/inventory');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

test('order workflow allows selling exactly the available sellable stock', function () {
  var products = [{ id: 1, name: 'Rice', stock: 5, reserved: 0 }];

  assert.deepEqual(
    inventory.check(products, [{ id: 1, qty: 5 }]),
    { ok: true }
  );
});

test('order cancellation restores deducted physical stock', function () {
  var db = {
    products: [{ id: 2, name: 'Dal', stock: 3, reserved: 0 }],
    orders: [{ id: 1001, items: [{ id: 2, qty: 2 }], status: 'completed', paymentMode: 'cash' }]
  };

  var result = orders.cancel(db, 1001, 'Customer changed mind');

  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 5);
});

test('khata settlement stores a numeric total when the browser submits a string amount', function () {
  var db = {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 3,
      name: 'Test Customer',
      openingBalance: 0,
      totalBilled: 500,
      totalSettled: 100,
      creditLimit: 1000
    }]
  };

  var result = ledger.recordSettlement(db, 3, '50.25', 'upi', 'Partial payment');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 150.25);
  assert.equal(typeof db.customers[0].totalSettled, 'number');
  assert.equal(db.customers[0].balance, 349.75);
});
