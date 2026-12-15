import { Calendar, Clock, MapPin } from 'lucide-react'
import { formatShootDate, formatTime12Hour } from '../utils/format.js'
import { sortCastChronologically, sortScenesChronologically } from '../utils/sorting.js'

export function CallSheetPreview({ callSheet }) {
  const { shootInfo } = callSheet
  const scenes = sortScenesChronologically(callSheet.scenes)
  const cast = sortCastChronologically(callSheet.cast)

  const productionTitle = shootInfo.productionName?.trim() || 'Daily Production Call Sheet'
  const callTime24 = shootInfo.generalCallTime || 'TBD'
  const callTime12 = formatTime12Hour(shootInfo.generalCallTime)

  return (
    <article
      aria-label="Production Call Sheet Document"
      className="print-sheet mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      {/* Document Masthead */}
      <header className="print-avoid-break border-b-2 border-slate-900 pb-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Official Call Sheet
            </p>
            <h1 className="mt-1.5 font-serif text-3xl leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {productionTitle}
            </h1>

            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2 text-slate-700">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Shoot Date
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {formatShootDate(shootInfo.shootDate)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2 text-slate-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Shooting Location
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {shootInfo.shootingLocation?.trim() || 'TBD'}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Visually Prominent General Crew Call Box */}
          <div className="shrink-0 rounded-xl border-2 border-slate-900 bg-amber-50/70 px-5 py-4 text-left sm:min-w-[190px] sm:text-right">
            <div className="flex items-center gap-1.5 sm:justify-end">
              <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-900">
                General Crew Call
              </span>
            </div>
            <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-slate-950">
              {callTime24}
            </p>
            {callTime12 && (
              <p className="mt-0.5 font-mono text-xs font-medium text-slate-600">{callTime12}</p>
            )}
          </div>
        </div>
      </header>

      {/* Scene Schedule Section */}
      <section aria-labelledby="doc-scenes-heading" className="mt-8">
        <div className="mb-3 flex items-baseline justify-between border-b border-slate-200 pb-2">
          <h2
            id="doc-scenes-heading"
            className="text-xs font-bold uppercase tracking-[0.16em] text-slate-900"
          >
            Scene Schedule
          </h2>
          <span className="font-mono text-xs text-slate-500">
            {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
          </span>
        </div>

        {scenes.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-stone-50/60 px-4 py-5 text-sm text-slate-500">
            No scenes scheduled for this call sheet.
          </p>
        ) : (
          <>
            {/* Desktop & Print Table */}
            <div className="hidden overflow-x-auto md:block print:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th scope="col" className="w-28 py-2.5 pr-4">
                      Time
                    </th>
                    <th scope="col" className="w-24 py-2.5 px-4">
                      Scene
                    </th>
                    <th scope="col" className="py-2.5 pl-4">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scenes.map((scene) => (
                    <tr key={scene.id} className="print-avoid-break">
                      <td className="whitespace-nowrap py-3 pr-4 align-top font-mono font-semibold text-slate-900">
                        {scene.scheduledTime}
                      </td>
                      <td className="whitespace-nowrap py-3 px-4 align-top">
                        <span className="inline-flex rounded border border-slate-300 bg-stone-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                          {scene.sceneNumber}
                        </span>
                      </td>
                      <td className="py-3 pl-4 align-top text-slate-700">{scene.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <ul className="space-y-2.5 md:hidden print:hidden" aria-label="Scene schedule">
              {scenes.map((scene) => (
                <li
                  key={scene.id}
                  className="rounded-lg border border-slate-200 bg-stone-50/50 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                      Scene {scene.sceneNumber}
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {scene.scheduledTime}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{scene.description}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* Cast List Section */}
      <section aria-labelledby="doc-cast-heading" className="mt-9">
        <div className="mb-3 flex items-baseline justify-between border-b border-slate-200 pb-2">
          <h2
            id="doc-cast-heading"
            className="text-xs font-bold uppercase tracking-[0.16em] text-slate-900"
          >
            Cast Call Times
          </h2>
          <span className="font-mono text-xs text-slate-500">
            {cast.length} {cast.length === 1 ? 'cast member' : 'cast members'}
          </span>
        </div>

        {cast.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-stone-50/60 px-4 py-5 text-sm text-slate-500">
            No cast calls listed for this shoot day.
          </p>
        ) : (
          <>
            {/* Desktop & Print Table */}
            <div className="hidden overflow-x-auto md:block print:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th scope="col" className="w-28 py-2.5 pr-4">
                      Call Time
                    </th>
                    <th scope="col" className="py-2.5 px-4">
                      Actor
                    </th>
                    <th scope="col" className="py-2.5 pl-4">
                      Character
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cast.map((member) => (
                    <tr key={member.id} className="print-avoid-break">
                      <td className="whitespace-nowrap py-3 pr-4 align-top font-mono font-semibold text-slate-900">
                        {member.callTime}
                      </td>
                      <td className="py-3 px-4 align-top font-medium text-slate-900">
                        {member.actorName}
                      </td>
                      <td className="py-3 pl-4 align-top text-slate-600">{member.characterName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <ul className="space-y-2.5 md:hidden print:hidden" aria-label="Cast call times">
              {cast.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-stone-50/50 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{member.actorName}</p>
                    <p className="truncate text-xs text-slate-500">as {member.characterName}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-white px-2.5 py-1 font-mono text-sm font-bold text-slate-900 ring-1 ring-slate-200">
                    {member.callTime}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-400">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Generated by SetCall</span>
          <span>All call times listed in 24-hour local set time</span>
        </div>
      </footer>
    </article>
  )
}
