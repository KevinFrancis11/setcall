import { generateId } from './id.js'
import { sortCastChronologically, sortScenesChronologically } from './sorting.js'
import { validateCallSheet } from './validation.js'

export const SHARE_HASH_PREFIX = '#sheet='
export const MAX_SHARE_PAYLOAD_LENGTH = 8000
export const MAX_DECODE_PAYLOAD_LENGTH = 24000
export const MAX_DECOMPRESSED_BYTES = 65536

const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/

function bytesToBase64Url(bytes) {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(base64Url) {
  if (typeof base64Url !== 'string' || !base64Url || !BASE64URL_REGEX.test(base64Url)) {
    throw new Error('Invalid base64url string.')
  }
  const paddedLength = (4 - (base64Url.length % 4)) % 4
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(paddedLength)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function deflateRaw(bytes) {
  if (typeof CompressionStream === 'undefined') {
    return null
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  const buffer = await new Response(stream).arrayBuffer()
  return new Uint8Array(buffer)
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser cannot decompress shared call sheet links.')
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const reader = stream.getReader()
  const chunks = []
  let totalBytes = 0

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    if (value) {
      totalBytes += value.byteLength
      if (totalBytes > MAX_DECOMPRESSED_BYTES) {
        await reader.cancel()
        throw new Error('Shared link payload exceeds maximum allowed size.')
      }
      chunks.push(value)
    }
  }

  const output = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    output.set(chunk, offset)
    offset += chunk.byteLength
  }
  return output
}

function toCompactPayload(callSheet) {
  const sortedScenes = sortScenesChronologically(callSheet.scenes)
  const sortedCast = sortCastChronologically(callSheet.cast)
  const productionName = (callSheet.shootInfo.productionName || '').trim()

  const payload = {
    v: 1,
    d: callSheet.shootInfo.shootDate.trim(),
    l: callSheet.shootInfo.shootingLocation.trim(),
    c: callSheet.shootInfo.generalCallTime.trim(),
    s: sortedScenes.map((scene) => [
      scene.sceneNumber.trim(),
      scene.description.trim(),
      scene.scheduledTime.trim(),
    ]),
    a: sortedCast.map((member) => [
      member.actorName.trim(),
      member.characterName.trim(),
      member.callTime.trim(),
    ]),
  }

  if (productionName) {
    payload.p = productionName
  }

  return payload
}

function fromCompactPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Shared call sheet payload has an invalid format.')
  }

  if (payload.v !== 1) {
    throw new Error('Unsupported shared call sheet link version.')
  }

  if (
    typeof payload.d !== 'string' ||
    typeof payload.l !== 'string' ||
    typeof payload.c !== 'string' ||
    (payload.p !== undefined && typeof payload.p !== 'string')
  ) {
    throw new Error('Shared shoot information is incomplete or malformed.')
  }

  if (!Array.isArray(payload.s) || !Array.isArray(payload.a)) {
    throw new Error('Shared scenes or cast data is malformed.')
  }

  const scenes = payload.s.map((tuple) => {
    if (
      !Array.isArray(tuple) ||
      tuple.length !== 3 ||
      typeof tuple[0] !== 'string' ||
      typeof tuple[1] !== 'string' ||
      typeof tuple[2] !== 'string'
    ) {
      throw new Error('One or more scenes in the shared link are malformed.')
    }
    return {
      id: generateId(),
      sceneNumber: tuple[0].trim(),
      description: tuple[1].trim(),
      scheduledTime: tuple[2].trim(),
    }
  })

  const cast = payload.a.map((tuple) => {
    if (
      !Array.isArray(tuple) ||
      tuple.length !== 3 ||
      typeof tuple[0] !== 'string' ||
      typeof tuple[1] !== 'string' ||
      typeof tuple[2] !== 'string'
    ) {
      throw new Error('One or more cast entries in the shared link are malformed.')
    }
    return {
      id: generateId(),
      actorName: tuple[0].trim(),
      characterName: tuple[1].trim(),
      callTime: tuple[2].trim(),
    }
  })

  const callSheet = {
    shootInfo: {
      productionName: (payload.p || '').trim(),
      shootDate: payload.d.trim(),
      shootingLocation: payload.l.trim(),
      generalCallTime: payload.c.trim(),
    },
    scenes: sortScenesChronologically(scenes),
    cast: sortCastChronologically(cast),
  }

  const validation = validateCallSheet(callSheet)
  if (!validation.valid) {
    throw new Error(validation.summaryErrors[0] || 'Shared call sheet failed validation.')
  }

  return callSheet
}

/**
 * Encode a validated call sheet into a compact URL hash string (#sheet=...).
 * @param {object} callSheet
 * @param {string} [originWithPath]
 * @returns {Promise<{ ok: boolean, hash?: string, url?: string, payloadLength?: number, error?: string, tooLong?: boolean }>}
 */
export async function encodeCallSheet(callSheet, originWithPath = '') {
  const validation = validateCallSheet(callSheet)
  if (!validation.valid) {
    return {
      ok: false,
      error: validation.summaryErrors[0] || 'Complete required shoot fields before sharing.',
      tooLong: false,
    }
  }

  try {
    const compact = toCompactPayload(callSheet)
    const json = JSON.stringify(compact)
    const rawBytes = new TextEncoder().encode(json)

    const uncompressedToken = `u.${bytesToBase64Url(rawBytes)}`
    let bestToken = uncompressedToken

    try {
      const compressedBytes = await deflateRaw(rawBytes)
      if (compressedBytes) {
        const compressedToken = `z.${bytesToBase64Url(compressedBytes)}`
        if (compressedToken.length < uncompressedToken.length) {
          bestToken = compressedToken
        }
      }
    } catch {
      // Keep uncompressed token if deflate-raw is unavailable or fails
    }

    if (bestToken.length > MAX_SHARE_PAYLOAD_LENGTH) {
      return {
        ok: false,
        error: `Call sheet link is too long (${bestToken.length} chars; max ${MAX_SHARE_PAYLOAD_LENGTH}). Shorten scene descriptions or reduce entries to share via URL.`,
        tooLong: true,
        payloadLength: bestToken.length,
      }
    }

    const hash = `${SHARE_HASH_PREFIX}${bestToken}`
    const url = originWithPath ? `${originWithPath}${hash}` : hash

    return {
      ok: true,
      hash,
      url,
      payloadLength: bestToken.length,
    }
  } catch {
    return {
      ok: false,
      error: 'Unable to encode call sheet into a shareable URL.',
      tooLong: false,
    }
  }
}

/**
 * Inspect window.location.hash and decode a shared call sheet if present.
 * @param {string} hash
 * @returns {Promise<{ isSharedRoute: boolean, ok?: boolean, data?: object, error?: string }>}
 */
export async function decodeCallSheetFromHash(hash) {
  if (typeof hash !== 'string' || !hash.startsWith(SHARE_HASH_PREFIX)) {
    return { isSharedRoute: false }
  }

  const token = hash.slice(SHARE_HASH_PREFIX.length).trim()
  if (!token) {
    return {
      isSharedRoute: true,
      ok: false,
      error: 'The shared call sheet link is incomplete (missing data after #sheet=).',
    }
  }

  if (token.length > MAX_DECODE_PAYLOAD_LENGTH) {
    return {
      isSharedRoute: true,
      ok: false,
      error: 'The shared call sheet link exceeds the maximum supported URL length.',
    }
  }

  try {
    let jsonText
    if (token.startsWith('z.')) {
      const compressed = base64UrlToBytes(token.slice(2))
      const rawBytes = await inflateRaw(compressed)
      jsonText = new TextDecoder('utf-8', { fatal: true }).decode(rawBytes)
    } else if (token.startsWith('u.')) {
      const rawBytes = base64UrlToBytes(token.slice(2))
      if (rawBytes.byteLength > MAX_DECOMPRESSED_BYTES) {
        throw new Error('Shared link payload exceeds maximum allowed size.')
      }
      jsonText = new TextDecoder('utf-8', { fatal: true }).decode(rawBytes)
    } else {
      throw new Error('Unrecognized shared link format.')
    }

    const parsed = JSON.parse(jsonText)
    const data = fromCompactPayload(parsed)

    return {
      isSharedRoute: true,
      ok: true,
      data,
    }
  } catch (err) {
    return {
      isSharedRoute: true,
      ok: false,
      error:
        err instanceof Error && err.message
          ? `Invalid or corrupted call sheet link: ${err.message}`
          : 'This shared call sheet link is invalid or corrupted.',
    }
  }
}
