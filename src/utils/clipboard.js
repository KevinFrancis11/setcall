/**
 * Copy text to the user's clipboard using the Clipboard API with an execCommand fallback.
 * @param {string} text
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function copyToClipboard(text) {
  if (!text) {
    return { ok: false, error: 'Nothing to copy.' }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return { ok: true }
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()

    try {
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (copied) {
        return { ok: true }
      }
    } catch {
      document.body.removeChild(textarea)
    }
  }

  return {
    ok: false,
    error: 'Clipboard access was blocked. Select the link field and copy manually.',
  }
}
