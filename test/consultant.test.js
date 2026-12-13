import assert from 'node:assert/strict';
import { test } from 'vitest';
import { selectConsultant } from '../src/consultant.js';

const consultants = [
  { name: 'A', topics: ['frontend'] },
  { name: 'B', topics: ['backend'] },
  { name: 'C', topics: ['backend', 'devops'] },
];

test('selects randomly only from consultants with the requested topic', () => {
  const selected = selectConsultant(consultants, 'backend', () => 0.75);

  assert.equal(selected.name, 'C');
  assert.ok(selected.topics.includes('backend'));
});

test('returns null when no consultant has the requested topic', () => {
  assert.equal(selectConsultant(consultants, 'astrology', () => 0), null);
});
