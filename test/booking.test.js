import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { test } from 'vitest';
import { handler } from '../index.js';
import { parseBookingRequest } from '../src/booking.js';

const validBooking = {
  name: 'Мария Иванова',
  email: 'maria@example.com',
  topic: 'frontend',
  time: '2030-11-05T12:00:00+03:00',
};

const postEvent = (body, isBase64Encoded = false) => ({
  httpMethod: 'POST',
  body,
  isBase64Encoded,
});

test('rejects methods other than POST', async () => {
  const response = await handler({ httpMethod: 'GET' });

  assert.equal(response.statusCode, 405);
  assert.deepEqual(JSON.parse(response.body).errors, ['method: используйте POST']);
});

test('returns four field errors when the request body is missing', async () => {
  const response = await handler({ httpMethod: 'POST' });
  const { errors } = JSON.parse(response.body);

  assert.equal(response.statusCode, 400);
  assert.equal(errors.length, 4);
  assert.ok(errors.some((error) => error.startsWith('name:')));
  assert.ok(errors.some((error) => error.startsWith('email:')));
  assert.ok(errors.some((error) => error.startsWith('topic:')));
  assert.ok(errors.some((error) => error.startsWith('time:')));
});

test('reports invalid JSON as a bad request', async () => {
  const response = await handler(postEvent('{'));

  assert.equal(response.statusCode, 400);
  assert.ok(JSON.parse(response.body).errors[0].startsWith('body:'));
});

test('validates email and timezone-aware calendar time', async () => {
  const response = await handler(postEvent(JSON.stringify({
    ...validBooking,
    email: 'maria@example',
    time: '2030-02-30T12:00:00',
  })));
  const { errors } = JSON.parse(response.body);

  assert.equal(response.statusCode, 400);
  assert.ok(errors.some((error) => error.startsWith('email:')));
  assert.ok(errors.some((error) => error.startsWith('time:')));
});

test('accepts a valid base64-encoded booking', async () => {
  const body = Buffer.from(JSON.stringify(validBooking)).toString('base64');
  const result = parseBookingRequest(postEvent(body, true));

  assert.deepEqual(result, {
    data: validBooking,
    errors: [],
  });
});

test('returns 422 when no consultant matches the topic', async () => {
  const response = await handler(postEvent(JSON.stringify({
    ...validBooking,
    topic: 'astrology',
  })));
  const { errors } = JSON.parse(response.body);

  assert.equal(response.statusCode, 422);
  assert.ok(errors[0].startsWith('topic:'));
});

test('returns 422 when the requested time is outside working hours', async () => {
  const response = await handler(postEvent(JSON.stringify({
    ...validBooking,
    time: '2030-11-05T09:00:00+03:00',
  })));
  const { errors } = JSON.parse(response.body);

  assert.equal(response.statusCode, 422);
  assert.ok(errors[0].startsWith('time:'));
});
