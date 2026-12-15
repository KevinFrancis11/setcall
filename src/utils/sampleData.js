import { generateId } from './id.js'
import { sortCastChronologically, sortScenesChronologically } from './sorting.js'

/**
 * Create a realistic sample film production call sheet for exploring SetCall.
 * @returns {object}
 */
export function createSampleCallSheet() {
  const scenes = [
    {
      id: generateId(),
      sceneNumber: '14A',
      description: 'INT. HARBOR DINER - DAWN — Clara reviews the faded ledger over coffee.',
      scheduledTime: '07:15',
    },
    {
      id: generateId(),
      sceneNumber: '15',
      description: 'EXT. PIER 4 - MORNING — Marcus arrives with the boat keys; tense exchange.',
      scheduledTime: '09:30',
    },
    {
      id: generateId(),
      sceneNumber: '18B',
      description: 'INT. BOATHOUSE OFFICE - DAY — Discovery of the missing manifest.',
      scheduledTime: '13:45',
    },
    {
      id: generateId(),
      sceneNumber: '21',
      description: 'EXT. BREAKWATER - DUSK — Final walk-and-talk along the seawall.',
      scheduledTime: '17:20',
    },
  ]

  const cast = [
    {
      id: generateId(),
      actorName: 'Elena Vance',
      characterName: 'Clara Mercer',
      callTime: '06:00',
    },
    {
      id: generateId(),
      actorName: 'Devon Brooks',
      characterName: 'Marcus Reid',
      callTime: '08:15',
    },
    {
      id: generateId(),
      actorName: 'Sora Takahashi',
      characterName: 'Harbormaster Lin',
      callTime: '12:30',
    },
  ]

  return {
    shootInfo: {
      productionName: 'The Saltwater Ledger — Day 04',
      shootDate: '2026-10-18',
      shootingLocation: 'Pier 4 & Harbor Diner, Astoria, OR',
      generalCallTime: '06:00',
    },
    scenes: sortScenesChronologically(scenes),
    cast: sortCastChronologically(cast),
  }
}
