import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectConsultant } from './src/consultant.js';
import { parseBookingRequest } from './src/booking.js';
import { getConsultationEndTime, validateConsultationTime } from './src/time.js';

const consultantsPath = join(import.meta.dirname, 'consultants.json');
const consultants = JSON.parse(readFileSync(consultantsPath, 'utf8'));

const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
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

  return jsonResponse(201, {
    consultant: consultant.name,
    start: start.toISOString(),
    end: getConsultationEndTime(start).toISOString(),
  });
};
