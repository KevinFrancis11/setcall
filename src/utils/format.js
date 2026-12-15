import { isValidIsoDate, isValidTime24 } from './validation.js'

/**
 * Format an ISO YYYY-MM-DD date string into a readable editorial date.
 * @param {string} isoDate
 * @returns {string}
 */
export function formatShootDate(isoDate) {
  if (!isValidIsoDate(isoDate)) return isoDate || 'TBD'
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/**
 * Convert a 24-hour HH:mm string to a 12-hour secondary label (e.g., "6:30 AM").
 * @param {string} time24
 * @returns {string}
 */
export function formatTime12Hour(time24) {
  if (!isValidTime24(time24)) return ''
  const [hoursStr, minutesStr] = time24.split(':')
  const hours = Number(hoursStr)
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  return `${hour12}:${minutesStr} ${period}`
}
