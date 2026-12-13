import { parseBookingRequest } from './src/booking.js';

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

  return jsonResponse(200, result.data);
};
