const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;
const CONSULTATION_DURATION_MS = 60 * 60 * 1000;
const WORK_START_MINUTES = 10 * 60;
const LAST_START_MINUTES = 18 * 60;

export const validateConsultationTime = (start, now) => {
  const startDate = new Date(start);
  const currentDate = new Date(now);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(currentDate.getTime())) {
    return 'time: укажите корректное время';
  }

  if (startDate.getTime() < currentDate.getTime()) {
    return 'time: время не должно быть в прошлом';
  }

  const moscowDate = new Date(startDate.getTime() + MOSCOW_OFFSET_MS);
  const day = moscowDate.getUTCDay();

  if (day === 0 || day === 6) {
    return 'time: выберите будний день';
  }

  const minutes = moscowDate.getUTCHours() * 60 + moscowDate.getUTCMinutes();

  if (minutes < WORK_START_MINUTES || minutes > LAST_START_MINUTES) {
    return 'time: выберите время с 10:00 до 18:00 по Москве';
  }

  return null;
};

export const getConsultationEndTime = (start) => (
  new Date(new Date(start).getTime() + CONSULTATION_DURATION_MS)
);
