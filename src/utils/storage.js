import { generateId } from './id.js'
import { sortCastChronologically, sortScenesChronologically } from './sorting.js'
import { validateCastMember, validateScene } from './validation.js'

export const STORAGE_KEY = 'setcall:v1:callsheet'

/**
 * Create a clean empty call sheet structure.
 * @returns {object}
 */
export function createEmptyCallSheet() {
  return {
    shootInfo: {
      productionName: '',
      shootDate: '',
      shootingLocation: '',
      generalCallTime: '',
    },
    scenes: [],
    cast: [],
  }
}

function getDefaultStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage
  }
  return null
}

/**
 * Normalize raw stored object into a safe call sheet structure.
 * Returns null if the top-level structure is unrecognizable.
 * @param {unknown} raw
 * @returns {{ data: object, hadInvalidEntries: boolean } | null}
 */
export function normalizeStoredCallSheet(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null
  }

  const rawShoot = raw.shootInfo
  if (!rawShoot || typeof rawShoot !== 'object' || Array.isArray(rawShoot)) {
    return null
  }

  let hadInvalidEntries = false

  const shootInfo = {
    productionName:
      typeof rawShoot.productionName === 'string' ? rawShoot.productionName : '',
    shootDate: typeof rawShoot.shootDate === 'string' ? rawShoot.shootDate : '',
    shootingLocation:
      typeof rawShoot.shootingLocation === 'string' ? rawShoot.shootingLocation : '',
    generalCallTime:
      typeof rawShoot.generalCallTime === 'string' ? rawShoot.generalCallTime : '',
  }

  const rawScenes = Array.isArray(raw.scenes) ? raw.scenes : []
  if (!Array.isArray(raw.scenes)) hadInvalidEntries = true

  const scenes = []
  for (const item of rawScenes) {
    if (validateScene(item).valid) {
      scenes.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId(),
        sceneNumber: item.sceneNumber.trim(),
        description: item.description.trim(),
        scheduledTime: item.scheduledTime.trim(),
      })
    } else {
      hadInvalidEntries = true
    }
  }

  const rawCast = Array.isArray(raw.cast) ? raw.cast : []
  if (!Array.isArray(raw.cast)) hadInvalidEntries = true

  const cast = []
  for (const item of rawCast) {
    if (validateCastMember(item).valid) {
      cast.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : generateId(),
        actorName: item.actorName.trim(),
        characterName: item.characterName.trim(),
        callTime: item.callTime.trim(),
      })
    } else {
      hadInvalidEntries = true
    }
  }

  return {
    data: {
      shootInfo,
      scenes: sortScenesChronologically(scenes),
      cast: sortCastChronologically(cast),
    },
    hadInvalidEntries,
  }
}

/**
 * Load call sheet from localStorage, handling missing or invalid data gracefully.
 * @param {Storage | null} [storage]
 * @returns {{ data: object, error: string | null, corrupted: boolean }}
 */
export function loadCallSheet(storage = getDefaultStorage()) {
  if (!storage) {
    return {
      data: createEmptyCallSheet(),
      error: null,
      corrupted: false,
    }
  }

  try {
    const serialized = storage.getItem(STORAGE_KEY)
    if (!serialized) {
      return {
        data: createEmptyCallSheet(),
        error: null,
        corrupted: false,
      }
    }

    const parsed = JSON.parse(serialized)
    const normalized = normalizeStoredCallSheet(parsed)

    if (!normalized) {
      return {
        data: createEmptyCallSheet(),
        error: 'Saved call sheet data was invalid and could not be restored. Starting with a fresh sheet.',
        corrupted: true,
      }
    }

    return {
      data: normalized.data,
      error: normalized.hadInvalidEntries
        ? 'Some invalid entries in saved data were skipped during restore.'
        : null,
      corrupted: normalized.hadInvalidEntries,
    }
  } catch {
    return {
      data: createEmptyCallSheet(),
      error: 'Saved call sheet data was corrupted and could not be read. Starting with a fresh sheet.',
      corrupted: true,
    }
  }
}

/**
 * Save call sheet to localStorage.
 * @param {object} callSheet
 * @param {Storage | null} [storage]
 * @returns {{ ok: boolean, error: string | null }}
 */
export function saveCallSheet(callSheet, storage = getDefaultStorage()) {
  if (!storage) {
    return { ok: false, error: 'Browser storage is unavailable.' }
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(callSheet))
    return { ok: true, error: null }
  } catch {
    return {
      ok: false,
      error: 'Unable to save changes to localStorage (storage may be full or disabled).',
    }
  }
}

/**
 * Clear saved call sheet from localStorage.
 * @param {Storage | null} [storage]
 * @returns {{ ok: boolean, error: string | null }}
 */
export function clearSavedCallSheet(storage = getDefaultStorage()) {
  if (!storage) {
    return { ok: false, error: 'Browser storage is unavailable.' }
  }

  try {
    storage.removeItem(STORAGE_KEY)
    return { ok: true, error: null }
  } catch {
    return {
      ok: false,
      error: 'Unable to clear localStorage.',
    }
  }
}
