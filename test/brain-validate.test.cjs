// The engine never trusts the model: every order must be one of the options the game offered.
// These tests pin that contract. Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDecision } = require('../brain-service.cjs');

const kingdom = {
  controller: 'kingdom',
  availableOrders: [
    { village: 1, action: 'priority', value: 'food' },
    { village: 1, action: 'priority', value: 'build' },
    { village: 2, action: 'build', value: 'mill' },
  ],
};

const god = {
  controller: 'god',
  availableOrders: [
    { village: 0, action: 'land', value: 'prairie' },
    { village: 3, action: 'meteor', value: 'small' },
    { village: 4, action: 'kill', value: 'one' },
  ],
};

const decision = (orders) => ({ reason: 'test', lesson: 'test', orders });

test('accepts orders copied from availableOrders', () => {
  const d = validateDecision(decision([{ village: 2, action: 'build', value: 'mill' }]), kingdom);
  assert.equal(d.orders.length, 1);
});

test('accepts doing nothing', () => {
  assert.deepEqual(validateDecision(decision([]), kingdom).orders, []);
});

test('rejects an order the game did not offer', () => {
  assert.throws(() => validateDecision(decision([{ village: 9, action: 'build', value: 'castle' }]), kingdom));
});

test('rejects two priorities for the same village', () => {
  assert.throws(() => validateDecision(decision([
    { village: 1, action: 'priority', value: 'food' },
    { village: 1, action: 'priority', value: 'build' },
  ]), kingdom));
});

test('rejects more than three orders', () => {
  const o = { village: 2, action: 'build', value: 'mill' };
  assert.throws(() => validateDecision(decision([o, o, o, o]), kingdom));
});

test('god mode allows only one destructive action per turn', () => {
  assert.throws(() => validateDecision(decision([
    { village: 3, action: 'meteor', value: 'small' },
    { village: 4, action: 'kill', value: 'one' },
  ]), god));
  assert.equal(validateDecision(decision([
    { village: 0, action: 'land', value: 'prairie' },
    { village: 3, action: 'meteor', value: 'small' },
  ]), god).orders.length, 2);
});

test('rejects malformed answers', () => {
  assert.throws(() => validateDecision({ orders: [] }, kingdom));
  assert.throws(() => validateDecision(null, kingdom));
});
