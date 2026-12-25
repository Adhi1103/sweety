const { test } = require('node:test');
const assert = require('node:assert');
const { validate } = require('../src/readings');
const { getRanges } = require('../src/ranges');

const good = { date: '2026-01-15', slot: 'fasting', value: 100 };

test('accepts a correct reading, including the limits', () => {
  for (const value of [40, 100, 600]) {
    assert.strictEqual(validate({ ...good, value }), null);
  }
});

test('asks for a value when it is empty', () => {
  assert.strictEqual(validate({ ...good, value: '' }), 'Please enter a glucose value.');
});

test('rejects values outside 40-600 and decimals', () => {
  for (const value of [39, 601, 100.5, 'abc']) {
    assert.strictEqual(validate({ ...good, value }), 'Value must be between 40 and 600 mg/dl.');
  }
});

test('rejects a future date', () => {
  assert.strictEqual(validate({ ...good, date: '2999-01-01' }), 'Date cannot be in the future.');
});

test('report ranges match the assignment example', () => {
  assert.deepStrictEqual(getRanges('2026-10-15'), {
    daily: { from: '2026-10-15', to: '2026-10-15' },
    monthToDate: { from: '2026-10-01', to: '2026-10-15' },
    monthly: { from: '2026-09-01', to: '2026-09-30' },
  });
});

test('previous month works in January and after February', () => {
  assert.deepStrictEqual(getRanges('2026-01-10').monthly, { from: '2025-12-01', to: '2025-12-31' });
  assert.deepStrictEqual(getRanges('2026-03-31').monthly, { from: '2026-02-01', to: '2026-02-28' });
});
