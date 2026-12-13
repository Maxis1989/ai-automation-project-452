export const selectConsultant = (consultants, topic, random = Math.random) => {
  const matchingConsultants = consultants.filter((consultant) => consultant.topics.includes(topic));

  if (matchingConsultants.length === 0) {
    return null;
  }

  const index = Math.floor(random() * matchingConsultants.length);

  return matchingConsultants[index];
};
