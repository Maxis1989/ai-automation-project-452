import { randomUUID } from 'node:crypto';
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { selectConsultant } from './src/consultant.js';
import { parseBookingRequest } from './src/booking.js';
import { getConsultationEndTime, validateConsultationTime } from './src/time.js';
import { buildCalendarEvent } from './src/calendar.js';

const consultantsPath = join(import.meta.dirname, 'consultants.json');
const consultants = JSON.parse(readFileSync(consultantsPath, 'utf8'));

export const handler = async (event) => {
  const allowedOrigin = process.env.ALLOWED_ORIGIN ?? '';
  const jsonResponse = (statusCode, body, additionalHeaders = {}) => ({
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': allowedOrigin,
      ...additionalHeaders,
    },
    body: body === undefined ? '' : JSON.stringify(body),
  });

  if (event?.httpMethod === 'OPTIONS') {
    return jsonResponse(204, undefined, {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
  }

  if (event?.httpMethod !== 'POST') {
    return jsonResponse(405, { errors: ['method: используйте POST'] });
  }

  const result = parseBookingRequest(event);

  if (result.errors.length > 0) {
    return jsonResponse(400, { errors: result.errors });
  }

  const start = new Date(result.data.time);
  const timeError = validateConsultationTime(start, new Date());

  if (timeError) {
    return jsonResponse(422, { errors: [timeError] });
  }

  const consultant = selectConsultant(consultants, result.data.topic);

  if (!consultant) {
    return jsonResponse(422, {
      errors: [`topic: по теме "${result.data.topic}" нет консультанта`],
    });
  }

  const caldavUrl = process.env.CALDAV_URL;
  const caldavUser = process.env.CALDAV_USER;
  const caldavPassword = process.env.CALDAV_PASSWORD;

  if (!caldavUrl || !caldavUser || !caldavPassword) {
    const error = new Error('Missing required CalDAV environment variables');
    console.error('Failed to create CalDAV calendar event', error);
    return jsonResponse(502, {
      errors: ['Не удалось создать событие в календаре'],
    });
  }

  const uid = randomUUID();
  const end = getConsultationEndTime(start);
  const calendarEvent = buildCalendarEvent({
    booking: result.data,
    consultant,
    start,
    end,
    caldavUser,
    uid,
    createdAt: new Date(),
  });

  try {
    const baseUrl = caldavUrl.endsWith('/') ? caldavUrl : `${caldavUrl}/`;
    const response = await fetch(new URL(`${uid}.ics`, baseUrl), {
      method: 'PUT',
      headers: {
        Authorization: `Basic ${Buffer.from(`${caldavUser}:${caldavPassword}`).toString('base64')}`,
        'Content-Type': 'text/calendar; charset=utf-8',
        'If-None-Match': '*',
      },
      body: calendarEvent,
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      throw new Error(`CalDAV returned HTTP ${response.status}`);
    }
  } catch (error) {
    console.error('Failed to create CalDAV calendar event', error);
    return jsonResponse(502, {
      errors: ['Не удалось создать событие в календаре'],
    });
  }

  return jsonResponse(201, {
    consultant: consultant.name,
    start: start.toISOString(),
    end: end.toISOString(),
  });
};
