import assert from 'node:assert/strict';
import { test } from 'vitest';
import { getConsultationEndTime, validateConsultationTime } from '../src/time.js';

const now = new Date('2030-11-04T00:00:00.000Z');

test('accepts a weekday appointment within Moscow business hours in any timezone', () => {
  assert.equal(
    validateConsultationTime(new Date('2030-11-05T12:15:00+03:00'), now),
    null,
  );
  assert.equal(
    validateConsultationTime(new Date('2030-11-05T09:15:00Z'), now),
    null,
  );
});

test('accepts exactly 18:00 Moscow time as the last start time', () => {
  assert.equal(validateConsultationTime(new Date('2030-11-05T15:00:00Z'), now), null);
});

test('accepts exactly 10:00 Moscow time as the first start time', () => {
  assert.equal(validateConsultationTime(new Date('2030-11-05T07:00:00Z'), now), null);
});

test('rejects times outside business hours', () => {
  assert.match(
    validateConsultationTime(new Date('2030-11-05T06:59:00Z'), now),
    /^time:/,
  );
  assert.match(
    validateConsultationTime(new Date('2030-11-05T15:01:00Z'), now),
    /^time:/,
  );
  assert.match(
    validateConsultationTime(new Date('2030-11-05T15:30:00Z'), now),
    /^time:/,
  );
});

test('rejects appointments on weekends and in the past', () => {
  assert.match(
    validateConsultationTime(new Date('2030-11-09T09:00:00Z'), now),
    /^time:/,
  );
  assert.match(
    validateConsultationTime(new Date('2030-11-01T09:00:00Z'), now),
    /^time:/,
  );
});

test('computes the end one hour after the start', () => {
  const end = getConsultationEndTime(new Date('2030-11-05T09:00:00Z'));

  assert.equal(end.toISOString(), '2030-11-05T10:00:00.000Z');
});
