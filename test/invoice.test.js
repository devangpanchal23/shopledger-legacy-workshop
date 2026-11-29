'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var tax = require('../lib/tax');
var invoice = require('../lib/invoice');

test('Invoice figures match the billed pricing totals and HSN GST breakdown', function () {
  var items = [{ name: 'Rice', hsn: '1006', price: 1000, qty: 1 }];
  var billed = pricing.computeTotals(items, 'WELCOME');
  var invoiceFigures = invoice.computeInvoiceFigures({ items: items, coupon: 'WELCOME' });

  assert.equal(invoiceFigures.subtotal, billed.subtotal);
  assert.equal(invoiceFigures.discount, billed.discount);
  assert.equal(invoiceFigures.tax, billed.tax);
  assert.equal(invoiceFigures.cgst, billed.cgst);
  assert.equal(invoiceFigures.sgst, billed.sgst);
  assert.equal(invoiceFigures.total, billed.total);
  assert.deepEqual(invoiceFigures.rows.map(function (row) {
    return { gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), billed.lines.map(function (line) {
    return { gstPercent: line.gstPercent, lineTax: line.tax };
  }));
});

test('CURRENT BEHAVIOUR: pricing uses the HSN slab and discounts taxable value before GST', function () {
  var items = [{
    id: 1,
    name: 'Rice',
    hsn: '1006',
    price: 1000,
    qty: 1
  }];

  assert.deepEqual(pricing.computeTotals(items, 'WELCOME'), {
    subtotal: 1000,
    discount: 50,
    taxable: 950,
    tax: 47.5,
    cgst: 23.75,
    sgst: 23.75,
    total: 997.5,
    lines: [{
      id: 1,
      name: 'Rice',
      hsn: '1006',
      gstPercent: 5,
      gross: 1000,
      discount: 50,
      taxable: 950,
      tax: 47.5,
      net: 997.5
    }]
  });
});

test('Invoice uses HSN pricing and applies the percent coupon before GST', function () {
  var order = {
    items: [{ name: 'Rice', hsn: '1006', price: 1000, qty: 1 }],
    coupon: 'WELCOME',
    total: 997.5
  };

  assert.deepEqual(invoice.computeInvoiceFigures(order), {
    subtotal: 1000,
    discount: 50,
    tax: 47.5,
    cgst: 23.75,
    sgst: 23.75,
    total: 997.5,
    rows: [{
      name: 'Rice',
      sku: '-',
      hsn: '1006',
      qty: 1,
      price: 1000,
      gstPercent: 5,
      line: 1000,
      lineTax: 47.5
    }]
  });
  assert.equal(invoice.computeInvoiceFigures(order).total, order.total);
});

test('Invoice uses the shared decimal or percent GST rate interpretation', function () {
  assert.equal(tax.getRateForItem({ gstRate: 0.05 }), 0.05);
  assert.equal(tax.getRateForItem({ gstRate: 5 }), 0.05);
  assert.equal(invoice.computeInvoiceFigures({
    items: [{ name: 'Rice', gstRate: 0.05, price: 100, qty: 1 }]
  }).tax, 5);
});

test('Invoice HTML shows billed totals without a mismatch banner', function () {
  var html = invoice.render({
    id: 12,
    date: '2026-11-29',
    items: [{ name: 'Rice', hsn: '1006', price: 1000, qty: 1 }],
    coupon: 'WELCOME',
    total: 997.5
  });

  assert.match(html, /Invoice Total<\/td><td class="r">₹997\.50/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /GST %<\/th>/);
});
