import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCatalog } from '../src/catalog.js';
import { tallyScans } from '../src/counts.js';
import { differences, netValue } from '../src/differences.js';
import { renderReport } from '../src/report.js';

const catalog = loadCatalog([
  { sku: 'A', name: 'a', qty: 5, unitCost: 100 },
  { sku: 'B', name: 'b', qty: 2, unitCost: 1000 },
]);

test('adds up repeat scans', () => {
  assert.equal(tallyScans([{ sku: 'A', qty: 3 }, { sku: 'A' }]).get('A'), 4);
});

test('lists mismatches, biggest value first', () => {
  const { rows } = differences(catalog, tallyScans([{ sku: 'A', qty: 4 }]));
  assert.deepEqual(rows.map((r) => r.sku), ['B', 'A']);
  assert.equal(netValue(rows), -2100);
});

test('collects scans that are not in the system', () => {
  const { unknown } = differences(catalog, tallyScans([{ sku: 'Z' }]));
  assert.deepEqual(unknown, ['Z']);
});

test('says so when everything matches', () => {
  const totals = tallyScans([{ sku: 'A', qty: 5 }, { sku: 'B', qty: 2 }]);
  assert.equal(renderReport(differences(catalog, totals)), 'Count matches the system.');
});

test('tidies hand typed codes and rejects negative stock', () => {
  assert.equal(tallyScans([{ sku: ' a ' }, { sku: 'A' }]).get('A'), 2);
  assert.throws(() => loadCatalog([{ sku: 'A', qty: -1 }]), /bad qty/);
});

test('leaves discontinued items out of the differences and the net', () => {
  const withOld = loadCatalog([
    { sku: 'A', name: 'a', qty: 5, unitCost: 100 },
    { sku: 'OLD', name: 'old', qty: 12, unitCost: 300, discontinued: true },
  ]);
  const { rows } = differences(withOld, tallyScans([{ sku: 'A', qty: 4 }]));
  assert.deepEqual(rows.map((r) => r.sku), ['A']);
  assert.equal(netValue(rows), -100);
});

test('a scanned discontinued item is neither a difference nor unknown', () => {
  const withOld = loadCatalog([{ sku: 'OLD', name: 'old', qty: 12, unitCost: 300, discontinued: true }]);
  const result = differences(withOld, tallyScans([{ sku: 'old', qty: 3 }]));
  assert.deepEqual(result, { rows: [], unknown: [] });
  assert.equal(renderReport(result), 'Count matches the system.');
});
