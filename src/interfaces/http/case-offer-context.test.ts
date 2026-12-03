import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSuppliedCaseOffer } from './case-offer-context.js';

test('ignores an empty pending offer instead of failing session bootstrap', () => {
  const result = parseSuppliedCaseOffer({ status: 'pending', cases: [] });
  assert.equal(result.caseOffer, undefined);
  assert.equal(result.invalidReason, 'offer contains no cases');
});

test('ignores an accepted offer whose selected case is stale', () => {
  const result = parseSuppliedCaseOffer({
    status: 'accepted',
    selectedCaseNumber: 'CASE-9999',
    cases: [{ caseId: 'case-1', caseNumber: 'CASE-1001', subject: 'Locker issue' }],
  });
  assert.equal(result.caseOffer, undefined);
  assert.equal(result.invalidReason, 'selected case is no longer offered');
});

test('keeps a consistent accepted offer', () => {
  const result = parseSuppliedCaseOffer({
    status: 'accepted',
    selectedCaseNumber: 'CASE-1001',
    cases: [{ caseId: 'case-1', caseNumber: 'CASE-1001', subject: 'Locker issue' }],
  });
  assert.deepEqual(result, {
    caseOffer: {
      status: 'accepted',
      selectedCaseNumber: 'CASE-1001',
      cases: [{ caseId: 'case-1', caseNumber: 'CASE-1001', subject: 'Locker issue' }],
    },
  });
});
