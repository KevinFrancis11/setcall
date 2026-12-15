const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const DATE_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/

export const FIELD_LIMITS = {
  productionName: 120,
  shootingLocation: 160,
  sceneNumber: 20,
  sceneDescription: 240,
  actorName: 100,
  characterName: 100,
}

/**
 * Validate a 24-hour HH:mm time string.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidTime24(value) {
  return typeof value === 'string' && TIME_24H_REGEX.test(value.trim())
}

/**
 * Validate a calendar YYYY-MM-DD date string.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !DATE_ISO_REGEX.test(value.trim())) {
    return false
  }
  const [yearStr, monthStr, dayStr] = value.trim().split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false
  }

  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

/**
 * Validate shoot information fields.
 * @param {object} shootInfo
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateShootInfo(shootInfo) {
  const errors = {}
  const data = shootInfo && typeof shootInfo === 'object' ? shootInfo : {}

  const productionName = typeof data.productionName === 'string' ? data.productionName.trim() : ''
  if (productionName.length > FIELD_LIMITS.productionName) {
    errors.productionName = `Production name must be ${FIELD_LIMITS.productionName} characters or fewer.`
  }

  if (!isValidIsoDate(data.shootDate)) {
    errors.shootDate = 'Enter a valid shoot date (YYYY-MM-DD).'
  }

  const location = typeof data.shootingLocation === 'string' ? data.shootingLocation.trim() : ''
  if (!location) {
    errors.shootingLocation = 'Shooting location is required.'
  } else if (location.length > FIELD_LIMITS.shootingLocation) {
    errors.shootingLocation = `Shooting location must be ${FIELD_LIMITS.shootingLocation} characters or fewer.`
  }

  if (!isValidTime24(data.generalCallTime)) {
    errors.generalCallTime = 'Enter a valid 24-hour crew call time (HH:mm).'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Validate a single scene entry.
 * @param {object} scene
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateScene(scene) {
  const errors = {}
  const data = scene && typeof scene === 'object' ? scene : {}

  const sceneNumber = typeof data.sceneNumber === 'string' ? data.sceneNumber.trim() : ''
  if (!sceneNumber) {
    errors.sceneNumber = 'Scene number is required.'
  } else if (sceneNumber.length > FIELD_LIMITS.sceneNumber) {
    errors.sceneNumber = `Scene number must be ${FIELD_LIMITS.sceneNumber} characters or fewer.`
  }

  const description = typeof data.description === 'string' ? data.description.trim() : ''
  if (!description) {
    errors.description = 'Scene description is required.'
  } else if (description.length > FIELD_LIMITS.sceneDescription) {
    errors.description = `Description must be ${FIELD_LIMITS.sceneDescription} characters or fewer.`
  }

  if (!isValidTime24(data.scheduledTime)) {
    errors.scheduledTime = 'Enter a valid 24-hour shooting time (HH:mm).'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Validate a single cast member entry.
 * @param {object} member
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateCastMember(member) {
  const errors = {}
  const data = member && typeof member === 'object' ? member : {}

  const actorName = typeof data.actorName === 'string' ? data.actorName.trim() : ''
  if (!actorName) {
    errors.actorName = "Actor's name is required."
  } else if (actorName.length > FIELD_LIMITS.actorName) {
    errors.actorName = `Actor's name must be ${FIELD_LIMITS.actorName} characters or fewer.`
  }

  const characterName = typeof data.characterName === 'string' ? data.characterName.trim() : ''
  if (!characterName) {
    errors.characterName = 'Character name is required.'
  } else if (characterName.length > FIELD_LIMITS.characterName) {
    errors.characterName = `Character name must be ${FIELD_LIMITS.characterName} characters or fewer.`
  }

  if (!isValidTime24(data.callTime)) {
    errors.callTime = 'Enter a valid 24-hour call time (HH:mm).'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Validate a full call sheet object before previewing, sharing, or rendering a public link.
 * @param {object} callSheet
 * @returns {{ valid: boolean, shootErrors: Record<string, string>, summaryErrors: string[] }}
 */
export function validateCallSheet(callSheet) {
  const summaryErrors = []
  if (!callSheet || typeof callSheet !== 'object') {
    return {
      valid: false,
      shootErrors: {},
      summaryErrors: ['Call sheet data is missing or malformed.'],
    }
  }

  const shootCheck = validateShootInfo(callSheet.shootInfo)
  if (!shootCheck.valid) {
    Object.values(shootCheck.errors).forEach((msg) => summaryErrors.push(msg))
  }

  if (!Array.isArray(callSheet.scenes)) {
    summaryErrors.push('Scenes list must be an array.')
  } else {
    callSheet.scenes.forEach((scene, index) => {
      const check = validateScene(scene)
      if (!check.valid) {
        summaryErrors.push(`Scene #${index + 1}: ${Object.values(check.errors)[0]}`)
      }
    })
  }

  if (!Array.isArray(callSheet.cast)) {
    summaryErrors.push('Cast list must be an array.')
  } else {
    callSheet.cast.forEach((member, index) => {
      const check = validateCastMember(member)
      if (!check.valid) {
        summaryErrors.push(`Cast #${index + 1}: ${Object.values(check.errors)[0]}`)
      }
    })
  }

  return {
    valid: summaryErrors.length === 0,
    shootErrors: shootCheck.errors,
    summaryErrors,
  }
}
