import { useState } from 'react'
import { Pencil, Trash2, Users } from 'lucide-react'
import { formatTime12Hour } from '../utils/format.js'
import { CastForm } from './CastForm.jsx'
import { ConfirmDialog } from './ConfirmDialog.jsx'

export function CastManager({ cast, onAddCastMember, onUpdateCastMember, onDeleteCastMember }) {
  const [editingMemberId, setEditingMemberId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const editingMember = cast.find((member) => member.id === editingMemberId) || null

  const handleEditSubmit = (updatedFields) => {
    if (!editingMember) return
    onUpdateCastMember(editingMember.id, updatedFields)
    setEditingMemberId(null)
  }

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    if (editingMemberId === pendingDelete.id) {
      setEditingMemberId(null)
    }
    onDeleteCastMember(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <section
      aria-labelledby="cast-management-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 id="cast-management-heading" className="text-base font-semibold text-slate-900">
            Cast Call Times
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Cast members are automatically sorted chronologically by individual call time.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-700">
          {cast.length} {cast.length === 1 ? 'cast member' : 'cast members'}
        </span>
      </div>

      <CastForm
        initialMember={editingMember}
        onSubmit={editingMember ? handleEditSubmit : onAddCastMember}
        onCancel={editingMember ? () => setEditingMemberId(null) : undefined}
      />

      {cast.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-stone-50/50 px-6 py-10 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">No cast members added yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add actors, their character names, and individual 24-hour call times above.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-5 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th scope="col" className="py-2.5 pr-4">
                    Call Time
                  </th>
                  <th scope="col" className="py-2.5 px-4">
                    Actor
                  </th>
                  <th scope="col" className="py-2.5 px-4">
                    Character
                  </th>
                  <th scope="col" className="py-2.5 pl-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cast.map((member) => {
                  const isBeingEdited = member.id === editingMemberId
                  return (
                    <tr
                      key={member.id}
                      className={isBeingEdited ? 'bg-amber-50/50' : 'hover:bg-stone-50/80'}
                    >
                      <td className="whitespace-nowrap py-3 pr-4 align-top">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          {member.callTime}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          {formatTime12Hour(member.callTime)}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-medium text-slate-900">
                        {member.actorName}
                      </td>
                      <td className="py-3 px-4 align-top text-slate-600">
                        {member.characterName}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-4 text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingMemberId(member.id)}
                            aria-label={`Edit ${member.actorName}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(member)}
                            aria-label={`Delete ${member.actorName}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card layout */}
          <ul className="mt-4 space-y-3 md:hidden" aria-label="Cast call list">
            {cast.map((member) => {
              const isBeingEdited = member.id === editingMemberId
              return (
                <li
                  key={member.id}
                  className={`rounded-xl border p-4 ${
                    isBeingEdited
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{member.actorName}</p>
                      <p className="text-sm text-slate-500">as {member.characterName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-stone-100 px-2 py-1 font-mono text-xs font-semibold text-slate-900">
                        {member.callTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(member.id)}
                        aria-label={`Edit ${member.actorName}`}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(member)}
                        aria-label={`Delete ${member.actorName}`}
                        className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Remove ${pendingDelete?.actorName ?? 'cast member'}?`}
        description={
          pendingDelete
            ? `Remove ${pendingDelete.actorName} (${pendingDelete.characterName}, call ${pendingDelete.callTime}) from this call sheet?`
            : ''
        }
        confirmLabel="Remove Cast"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}
