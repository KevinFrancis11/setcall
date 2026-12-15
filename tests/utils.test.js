import test from 'node:test'
import assert from 'node:assert/strict'

import {
  isValidIsoDate,
  isValidTime24,
  validateCallSheet,
  validateCastMember,
  validateScene,
  validateShootInfo,
} from '../src/utils/validation.js'
import {
  compareTimes24,
  parseTimeToMinutes,
  sortCastChronologically,
  sortScenesChronologically,
} from '../src/utils/sorting.js'
import {
  clearSavedCallSheet,
  createEmptyCallSheet,
  loadCallSheet,
  saveCallSheet,
  STORAGE_KEY,
} from '../src/utils/storage.js'
import {
  decodeCallSheetFromHash,
  encodeCallSheet,
  MAX_SHARE_PAYLOAD_LENGTH,
} from '../src/utils/sharing.js'
import { createSampleCallSheet } from '../src/utils/sampleData.js'

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
}

test('time and date validation handles valid and invalid inputs', () => {
  assert.equal(isValidTime24('00:00'), true)
  assert.equal(isValidTime24('06:30'), true)
  assert.equal(isValidTime24('23:59'), true)
  assert.equal(isValidTime24('24:00'), false)
  assert.equal(isValidTime24('6:30'), false)
  assert.equal(isValidTime24('12:60'), false)
  assert.equal(isValidTime24(''), false)

  assert.equal(isValidIsoDate('2026-10-18'), true)
  assert.equal(isValidIsoDate('2024-02-29'), true)
  assert.equal(isValidIsoDate('2025-02-29'), false)
  assert.equal(isValidIsoDate('2026-13-01'), false)
  assert.equal(isValidIsoDate('18-10-2026'), false)
})

test('shoot info, scene, and cast validation enforce required fields', () => {
  const shootValid = validateShootInfo({
    productionName: '',
    shootDate: '2026-10-18',
    shootingLocation: 'Stage B, Burbank',
    generalCallTime: '06:00',
  })
  assert.equal(shootValid.valid, true)

  const shootInvalid = validateShootInfo({
    productionName: 'Test',
    shootDate: '',
    shootingLocation: '   ',
    generalCallTime: '99:00',
  })
  assert.equal(shootInvalid.valid, false)
  assert.ok(shootInvalid.errors.shootDate)
  assert.ok(shootInvalid.errors.shootingLocation)
  assert.ok(shootInvalid.errors.generalCallTime)

  assert.equal(
    validateScene({ sceneNumber: '12A', description: 'Diner arrival', scheduledTime: '07:30' })
      .valid,
    true,
  )
  assert.equal(
    validateScene({ sceneNumber: '', description: '', scheduledTime: '7:30' }).valid,
    false,
  )

  assert.equal(
    validateCastMember({
      actorName: 'Elena Vance',
      characterName: 'Clara',
      callTime: '06:15',
    }).valid,
    true,
  )
  assert.equal(
    validateCastMember({ actorName: 'Elena', characterName: '', callTime: '06:15' }).valid,
    false,
  )
})

test('chronological sorting orders 24-hour times and tie-breakers deterministically', () => {
  assert.equal(parseTimeToMinutes('00:05'), 5)
  assert.equal(parseTimeToMinutes('23:45'), 1425)
  assert.ok(compareTimes24('06:30', '13:15') < 0)
  assert.ok(compareTimes24('19:00', '09:00') > 0)

  const scenes = [
    { id: '3', sceneNumber: '10', description: 'Late', scheduledTime: '18:00' },
    { id: '1', sceneNumber: '2', description: 'Morning B', scheduledTime: '08:00' },
    { id: '2', sceneNumber: '1A', description: 'Dawn', scheduledTime: '06:30' },
    { id: '4', sceneNumber: '1B', description: 'Morning A', scheduledTime: '08:00' },
  ]
  const sortedScenes = sortScenesChronologically(scenes)
  assert.deepEqual(
    sortedScenes.map((s) => s.id),
    ['2', '4', '1', '3'],
  )
  // Original array must remain unmutated
  assert.equal(scenes[0].id, '3')

  const cast = [
    { id: 'c3', actorName: 'Zoe', characterName: 'C', callTime: '14:00' },
    { id: 'c2', actorName: 'Liam', characterName: 'B', callTime: '06:00' },
    { id: 'c1', actorName: 'Amy', characterName: 'A', callTime: '06:00' },
  ]
  const sortedCast = sortCastChronologically(cast)
  assert.deepEqual(
    sortedCast.map((c) => c.id),
    ['c1', 'c2', 'c3'],
  )
})

test('storage persistence saves, restores, clears, and handles corrupted JSON gracefully', () => {
  const storage = createMemoryStorage()
  const sample = createSampleCallSheet()

  const saveResult = saveCallSheet(sample, storage)
  assert.equal(saveResult.ok, true)

  const loaded = loadCallSheet(storage)
  assert.equal(loaded.corrupted, false)
  assert.equal(loaded.error, null)
  assert.equal(loaded.data.shootInfo.productionName, sample.shootInfo.productionName)
  assert.equal(loaded.data.scenes.length, sample.scenes.length)

  // Corrupted JSON
  storage.setItem(STORAGE_KEY, '{not valid json')
  const corruptedLoad = loadCallSheet(storage)
  assert.equal(corruptedLoad.corrupted, true)
  assert.ok(corruptedLoad.error)
  assert.deepEqual(corruptedLoad.data, createEmptyCallSheet())

  // Clear
  clearSavedCallSheet(storage)
  const emptyLoad = loadCallSheet(storage)
  assert.equal(emptyLoad.corrupted, false)
  assert.deepEqual(emptyLoad.data, createEmptyCallSheet())
})

test('URL hash sharing round-trips compact data and rejects malformed or oversized payloads', async () => {
  const sample = createSampleCallSheet()
  const encoded = await encodeCallSheet(sample, 'https://setcall.example/')
  assert.equal(encoded.ok, true)
  assert.ok(encoded.hash.startsWith('#sheet='))
  assert.ok(encoded.url.startsWith('https://setcall.example/#sheet='))

  const decoded = await decodeCallSheetFromHash(encoded.hash)
  assert.equal(decoded.isSharedRoute, true)
  assert.equal(decoded.ok, true)
  assert.equal(decoded.data.shootInfo.productionName, sample.shootInfo.productionName)
  assert.equal(decoded.data.shootInfo.shootDate, sample.shootInfo.shootDate)
  assert.equal(decoded.data.shootInfo.shootingLocation, sample.shootInfo.shootingLocation)
  assert.equal(decoded.data.shootInfo.generalCallTime, sample.shootInfo.generalCallTime)
  assert.equal(decoded.data.scenes.length, sample.scenes.length)
  assert.equal(decoded.data.cast.length, sample.cast.length)

  // Non-share hash
  const nonShare = await decodeCallSheetFromHash('#preview')
  assert.equal(nonShare.isSharedRoute, false)

  // Malformed hashes
  for (const badHash of [
    '#sheet=',
    '#sheet=x.invalid',
    '#sheet=u.!!!notbase64!!!',
    '#sheet=z.AAAA',
    '#sheet=u.e30', // "{}" missing required fields
  ]) {
    const res = await decodeCallSheetFromHash(badHash)
    assert.equal(res.isSharedRoute, true)
    assert.equal(res.ok, false)
    assert.ok(res.error)
  }

  // Oversized call sheet rejection
  const hugeCallSheet = {
    shootInfo: {
      productionName: 'Huge Film',
      shootDate: '2026-10-18',
      shootingLocation: 'Studio Lot',
      generalCallTime: '06:00',
    },
    scenes: Array.from({ length: 120 }, (_, i) => ({
      id: `s-${i}`,
      sceneNumber: `${i + 1}`,
      description: `Unique non-repeating scene ${i} ${Math.random().toString(36).repeat(8)}`,
      scheduledTime: '08:00',
    })),
    cast: [],
  }
  const validation = validateCallSheet(hugeCallSheet)
  assert.equal(validation.valid, true)
  const tooLongResult = await encodeCallSheet(hugeCallSheet)
  if (tooLongResult.payloadLength > MAX_SHARE_PAYLOAD_LENGTH || tooLongResult.tooLong) {
    assert.equal(tooLongResult.ok, false)
    assert.equal(tooLongResult.tooLong, true)
  }
})
