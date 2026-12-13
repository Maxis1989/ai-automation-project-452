import { Buffer } from 'node:buffer';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

const parseBody = (event) => {
  if (event.body === undefined || event.body === null) {
    return { data: {} };
  }

  if (typeof event.body !== 'string') {
    return { errors: ['body: тело должно быть строкой'] };
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  if (body.trim() === '') {
    return { data: {} };
  }

  try {
    return { data: JSON.parse(body) };
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    return { errors: ['body: тело должно быть в формате JSON'] };
  }
};

const isValidTime = (value) => {
  const match = ISO_TIME_PATTERN.exec(value);

  if (!match || Number.isNaN(Date.parse(value))) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
};

export const parseBookingRequest = (event) => {
  const parsed = parseBody(event);

  if (parsed.errors) {
    return { errors: parsed.errors };
  }

  const booking = parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)
    ? parsed.data
    : {};
  const errors = [];
  const name = typeof booking.name === 'string' ? booking.name.trim() : '';
  const email = typeof booking.email === 'string' ? booking.email.trim() : '';
  const topic = typeof booking.topic === 'string' ? booking.topic.trim() : '';
  const time = typeof booking.time === 'string' ? booking.time.trim() : '';

  if (!name) {
    errors.push('name: укажите имя');
  }

  if (!email) {
    errors.push('email: укажите адрес почты');
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push('email: укажите корректный адрес почты');
  }

  if (!topic) {
    errors.push('topic: укажите тему');
  }

  if (!time || !isValidTime(time)) {
    errors.push('time: укажите время в формате YYYY-MM-DDTHH:MM:SS+03:00');
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    data: {
      name,
      email,
      topic,
      time,
    },
    errors: [],
  };
};
