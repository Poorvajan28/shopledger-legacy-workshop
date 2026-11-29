var test = require('node:test');
var assert = require('node:assert/strict');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function billedOrder(items, coupon) {
  var totals = pricing.computeTotals(items, coupon);
  return {
    id: 9999,
    customer: 'Characterization Customer',
    paymentMode: 'cash',
    status: 'completed',
    items: items,
    coupon: coupon || '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('invoice uses the HSN GST slab for an HSN-only billed item', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 2 }];
  var order = billedOrder(items);
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { tax: order.tax, total: order.total },
    { tax: 10, total: 210 }
  );
  assert.deepEqual(
    { tax: invoiceFigures.tax, cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total },
    { tax: 10, cgst: 5, sgst: 5, total: 210 }
  );
});

test('invoice applies SAVE10 before tax and honors its ₹150 cap', function () {
  var items = [{ id: 2, name: 'Dal', hsn: '0713', price: 2000, qty: 1 }];
  var order = billedOrder(items, 'SAVE10');
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { discount: order.discount, tax: order.tax, total: order.total },
    { discount: 150, tax: 92.5, total: 1942.5 }
  );
  assert.deepEqual(
    { discount: invoiceFigures.discount, tax: invoiceFigures.tax, total: invoiceFigures.total },
    { discount: 150, tax: 92.5, total: 1942.5 }
  );
});

test('rendered invoice omits the reconciliation notice when its figures match the billed order total', function () {
  var order = billedOrder([{ id: 3, name: 'Poha', hsn: '1104', price: 100, qty: 2 }]);
  var html = invoice.render(order);

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

test('CURRENT BEHAVIOUR: invoice honors an explicit gstRate even when the HSN slab differs', function () {
  var order = billedOrder([{ id: 4, name: 'Rice', hsn: '1006', gstRate: 5, price: 100, qty: 2 }]);
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { tax: invoiceFigures.tax, cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total },
    { tax: 10, cgst: 5, sgst: 5, total: 210 }
  );
});

test('invoice matches the billed GST breakdown and total for an HSN-only item', function () {
  var items = [{ id: 5, name: 'Rice', hsn: '1006', price: 100, qty: 2 }];
  var order = billedOrder(items);
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    {
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    },
    {
      tax: order.tax,
      cgst: order.tax / 2,
      sgst: order.tax / 2,
      total: order.total
    }
  );
});

test('invoice keeps a historical billed total when its coupon is no longer active', function () {
  var order = {
    items: [{ id: 6, name: 'Rice', hsn: '1006', price: 1000, qty: 1 }],
    coupon: 'DIWALI20',
    subtotal: 1000,
    discount: 200,
    tax: 40,
    total: 840
  };
  var invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    },
    { subtotal: 1000, discount: 200, tax: 40, cgst: 20, sgst: 20, total: 840 }
  );
});

test('invoice GST rows reconcile to the historical billed GST when a coupon is no longer active', function () {
  var order = {
    items: [
      { id: 7, name: 'Rice', hsn: '1006', price: 600, qty: 1 },
      { id: 8, name: 'Dal', hsn: '0713', price: 400, qty: 1 }
    ],
    coupon: 'DIWALI20',
    subtotal: 1000,
    discount: 200,
    tax: 40,
    total: 840
  };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var rowTax = invoiceFigures.rows.reduce(function (sum, row) {
    return sum + row.lineTax;
  }, 0);

  assert.equal(rowTax, invoiceFigures.tax);
});
