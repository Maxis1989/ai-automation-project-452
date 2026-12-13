const escapeText = (value) => value
  .replace(/\\/g, '\\\\')
  .replace(/\r\n|\r|\n/g, '\\n')
  .replace(/,/g, '\\,')
  .replace(/;/g, '\\;');

const escapeParameter = (value) => {
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r\n|\r|\n/g, ' ');

  return /[,:;]/.test(escaped)
    ? `"${escaped.replace(/([,;])/g, '\\$1')}"`
    : escaped;
};

const formatCalendarTime = (date) => new Date(date)
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\.\d{3}Z$/, 'Z');

export const buildCalendarEvent = ({
  booking,
  consultant,
  start,
  end,
  caldavUser,
  uid,
  createdAt,
}) => {
  const description = [
    `Тема: ${booking.topic}.`,
    `Консультант: ${consultant.name}.`,
    `Почта клиента: ${booking.email}`,
  ].join(' ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hexlet//Booking//RU',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatCalendarTime(createdAt)}`,
    `DTSTART:${formatCalendarTime(start)}`,
    `DTEND:${formatCalendarTime(end)}`,
    `SUMMARY:${escapeText(`Консультация: ${booking.name}`)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `ORGANIZER:mailto:${caldavUser}`,
    `ATTENDEE;CN=${escapeParameter(consultant.name)}:mailto:${consultant.email}`,
    `ATTENDEE;CN=${escapeParameter(booking.name)}:mailto:${booking.email}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
};
