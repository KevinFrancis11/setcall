import { isValidTime24 } from './validation.js'

/**
 * Convert a 24-hour HH:mm string to total minutes since midnight.
 * Invalid times sort to the end safely.
 * @param {string} timeStr
 * @returns {number}
 */
export function parseTimeToMinutes(timeStr) {
  if (!isValidTime24(timeStr)) {
    return Number.MAX_SAFE_INTEGER
  }
  const [hoursStr, minutesStr] = timeStr.trim().split(':')
  return Number(hoursStr) * 60 + Number(minutesStr)
}

/**
 * Compare two 24-hour HH:mm strings chronologically.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareTimes24(a, b) {
  return parseTimeToMinutes(a) - parseTimeToMinutes(b)
}

/**
 * Return a new array of scenes sorted chronologically by scheduledTime,
 * with natural sceneNumber and id tie-breakers.
 * @param {Array<object>} scenes
 * @returns {Array<object>}
 */
export function sortScenesChronologically(scenes) {
  if (!Array.isArray(scenes)) return []
  return [...scenes].sort((a, b) => {
    const timeDiff = compareTimes24(a?.scheduledTime, b?.scheduledTime)
    if (timeDiff !== 0) return timeDiff

    const numDiff = String(a?.sceneNumber ?? '').localeCompare(
      String(b?.sceneNumber ?? ''),
      undefined,
      { numeric: true, sensitivity: 'base' },
    )
    if (numDiff !== 0) return numDiff

    return String(a?.id ?? '').localeCompare(String(b?.id ?? ''))
  })
}

/**
 * Return a new array of cast members sorted chronologically by callTime,
 * with actorName, characterName, and id tie-breakers.
 * @param {Array<object>} cast
 * @returns {Array<object>}
 */
export function sortCastChronologically(cast) {
  if (!Array.isArray(cast)) return []
  return [...cast].sort((a, b) => {
    const timeDiff = compareTimes24(a?.callTime, b?.callTime)
    if (timeDiff !== 0) return timeDiff

    const actorDiff = String(a?.actorName ?? '').localeCompare(
      String(b?.actorName ?? ''),
      undefined,
      { sensitivity: 'base' },
    )
    if (actorDiff !== 0) return actorDiff

    const charDiff = String(a?.characterName ?? '').localeCompare(
      String(b?.characterName ?? ''),
      undefined,
      { sensitivity: 'base' },
    )
    if (charDiff !== 0) return charDiff

    return String(a?.id ?? '').localeCompare(String(b?.id ?? ''))
  })
}
