export const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function generateMonthDates(length) {
  return Array.from({ length }, (_, i) => i + 1)
}

