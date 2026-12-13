import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { test } from 'vitest';
import { buildCalendarEvent } from '../src/calendar.js';
import { handler } from '../index.js';

const booking = {
  name: 'Мария Иванова',
  email: 'maria@example.com',
  topic: 'frontend',
  time: '2030-11-05T12:00:00+03:00',
};

const postEvent = (body) => ({
  httpMethod: 'POST',
  body: JSON.stringify(body),
});

const withCalendarEnvironment = async (action) => {
  const variableNames = ['CALDAV_URL', 'CALDAV_USER', 'CALDAV_PASSWORD', 'ALLOWED_ORIGIN'];
  const previousEnvironment = Object.fromEntries(
    variableNames.map((name) => [name, process.env[name]]),
  );
  const previousFetch = globalThis.fetch;

  process.env.CALDAV_URL = 'https://caldav.example/calendars/school/events-1/';
  process.env.CALDAV_USER = 'school@yandex.ru';
  process.env.CALDAV_PASSWORD = 'test-password';
  process.env.ALLOWED_ORIGIN = 'https://hexlet-components.github.io';

  try {
    return await action();
  } finally {
    for (const name of variableNames) {
      if (previousEnvironment[name] === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = previousEnvironment[name];
      }
    }

    globalThis.fetch = previousFetch;
  }
};

test('builds a CRLF-separated iCalendar event with UTC times and attendees', () => {
  const event = buildCalendarEvent({
    booking,
    consultant: { name: 'Анна Смирнова', email: 'anna.smirnova@example.com' },
    start: new Date('2030-11-05T09:00:00Z'),
    end: new Date('2030-11-05T10:00:00Z'),
    caldavUser: 'school@yandex.ru',
    uid: 'event-uid',
    createdAt: new Date('2030-11-04T10:00:00Z'),
  });

  assert.ok(event.includes('DTSTAMP:20301104T100000Z'));
  assert.ok(event.includes('DTSTART:20301105T090000Z'));
  assert.ok(event.includes('DTEND:20301105T100000Z'));
  assert.ok(event.includes('SUMMARY:Консультация: Мария Иванова'));
  assert.ok(event.includes('ORGANIZER:mailto:school@yandex.ru'));
  assert.ok(event.includes('ATTENDEE;CN=Анна Смирнова:mailto:anna.smirnova@example.com'));
  assert.ok(event.includes('ATTENDEE;CN=Мария Иванова:mailto:maria@example.com'));
  assert.equal(event.endsWith('\r\n'), true);
  assert.equal(event.replace(/\r\n/g, '').includes('\n'), false);
});

test('PUTs the calendar event and returns 201 after success', async () => {
  await withCalendarEnvironment(async () => {
    let requestUrl;
    let requestOptions;
    globalThis.fetch = async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return { ok: true, status: 201 };
    };

    const response = await handler(postEvent(booking));
    const body = JSON.parse(response.body);

    assert.equal(response.statusCode, 201);
    assert.equal(
      response.headers['Access-Control-Allow-Origin'],
      'https://hexlet-components.github.io',
    );
    assert.match(String(requestUrl), /\/[0-9a-f-]+\.ics$/);
    assert.equal(requestOptions.method, 'PUT');
    assert.equal(
      requestOptions.headers.Authorization,
      `Basic ${Buffer.from('school@yandex.ru:test-password').toString('base64')}`,
    );
    assert.equal(requestOptions.headers['Content-Type'], 'text/calendar; charset=utf-8');
    assert.equal(requestOptions.headers['If-None-Match'], '*');
    const uid = String(requestUrl).split('/').pop().replace('.ics', '');
    assert.ok(requestOptions.body.includes(`UID:${uid}`));
    assert.ok(requestOptions.body.includes('DTSTART:20301105T090000Z'));
    assert.ok(requestOptions.body.includes(`SUMMARY:Консультация: ${booking.name}`));
    assert.ok(requestOptions.body.includes(`ATTENDEE;CN=${booking.name}:mailto:${booking.email}`));
    assert.equal(body.start, '2030-11-05T09:00:00.000Z');
    assert.equal(body.end, '2030-11-05T10:00:00.000Z');
  });
});

test('returns 502 when CalDAV environment variables are missing', async () => {
  const variableNames = ['CALDAV_URL', 'CALDAV_USER', 'CALDAV_PASSWORD', 'ALLOWED_ORIGIN'];
  const previousEnvironment = Object.fromEntries(
    variableNames.map((name) => [name, process.env[name]]),
  );
  const originalConsoleError = console.error;
  console.error = () => {};

  for (const name of variableNames) {
    delete process.env[name];
  }

  try {
    const response = await handler(postEvent(booking));

    assert.equal(response.statusCode, 502);
    assert.ok(JSON.parse(response.body).errors.length > 0);
  } finally {
    for (const name of variableNames) {
      if (previousEnvironment[name] === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = previousEnvironment[name];
      }
    }

    console.error = originalConsoleError;
  }
});

test('returns 502 and logs when CalDAV rejects the event', async () => {
  await withCalendarEnvironment(async () => {
    globalThis.fetch = async () => ({ ok: false, status: 500 });
    const originalConsoleError = console.error;
    const loggedErrors = [];
    console.error = (...args) => loggedErrors.push(args);

    try {
      const response = await handler(postEvent(booking));

      assert.equal(response.statusCode, 502);
      assert.deepEqual(JSON.parse(response.body).errors, [
        'Не удалось создать событие в календаре',
      ]);
      assert.equal(loggedErrors.length, 1);
      assert.ok(loggedErrors[0][1] instanceof Error);
    } finally {
      console.error = originalConsoleError;
    }
  });
});

test('returns 502 when the CalDAV request cannot connect', async () => {
  await withCalendarEnvironment(async () => {
    globalThis.fetch = async () => {
      throw new Error('Connection refused');
    };
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
      const response = await handler(postEvent(booking));

      assert.equal(response.statusCode, 502);
      assert.ok(JSON.parse(response.body).errors.length > 0);
    } finally {
      console.error = originalConsoleError;
    }
  });
});
