import test from 'node:test';
import assert from 'node:assert/strict';
import { recordRevOf, staleRefusal, stampRecordRev } from '../shared/orderRev.js';

const order = () => ({ id: 'o1', status: 'LOGGED', items: [{ id: 'l1', quantity: 2 }], logs: [{ timestamp: 't1', message: 'Order created', status: 'LOGGED', user: 'made-user' }] });

test('same content, same value; key order and recordRev do not count', () => {
  const o = order();
  assert.equal(recordRevOf({ recordRev: 'x', logs: o.logs, items: o.items, status: o.status, id: o.id }), recordRevOf(order()));
});

test('a user change makes the old copy stale', () => {
  const rev = recordRevOf(order());
  const o = order(); o.items[0].quantity = 3;
  assert.equal(staleRefusal(o, rev).code, 'STALE_COPY');
  const p = order(); p.logs.push({ timestamp: 't2', message: 'Note added', status: 'LOGGED', user: 'other-user' });
  assert.equal(staleRefusal(p, rev).code, 'STALE_COPY');
  assert.equal(staleRefusal(order(), rev), null);
  assert.equal(staleRefusal(o, ''), null);
});

test('replies are stamped with the stored revision', () => {
  const o = order();
  assert.equal(stampRecordRev({ id: 'o1' }, [o]).recordRev, recordRevOf(o));
  assert.equal(stampRecordRev({ order: { id: 'o1' } }, [o]).order.recordRev, recordRevOf(o));
});
