/**
 * Generate a stable unique identifier for scenes and cast members.
 * @returns {string}
 */
export function generateId() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).slice(2, 10)
  return `${timestamp}-${randomPart}`
}
