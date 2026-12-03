import assert from 'node:assert/strict';
import test from 'node:test';
import { hasRuntimeConfigGenerationChanged } from './cache.js';

test('detects a new published runtime generation', () => {
  assert.equal(hasRuntimeConfigGenerationChanged('100', '101'), true);
  assert.equal(hasRuntimeConfigGenerationChanged('101', '101'), false);
  assert.equal(hasRuntimeConfigGenerationChanged(undefined, '101'), false);
});
