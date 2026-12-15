import { useState } from 'react'
import { Clapperboard, Pencil, Trash2 } from 'lucide-react'
import { formatTime12Hour } from '../utils/format.js'
import { ConfirmDialog } from './ConfirmDialog.jsx'
import { SceneForm } from './SceneForm.jsx'

export function SceneManager({ scenes, onAddScene, onUpdateScene, onDeleteScene }) {
  const [editingSceneId, setEditingSceneId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const editingScene = scenes.find((scene) => scene.id === editingSceneId) || null

  const handleEditSubmit = (updatedFields) => {
    if (!editingScene) return
    onUpdateScene(editingScene.id, updatedFields)
    setEditingSceneId(null)
  }

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    if (editingSceneId === pendingDelete.id) {
      setEditingSceneId(null)
    }
    onDeleteScene(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <section
      aria-labelledby="scene-management-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 id="scene-management-heading" className="text-base font-semibold text-slate-900">
            Scene Schedule
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Scenes are automatically ordered chronologically by scheduled shooting time.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-700">
          {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
        </span>
      </div>

      <SceneForm
        initialScene={editingScene}
        onSubmit={editingScene ? handleEditSubmit : onAddScene}
        onCancel={editingScene ? () => setEditingSceneId(null) : undefined}
      />

      {scenes.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-stone-50/50 px-6 py-10 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Clapperboard className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">No scenes scheduled yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add your first scene above with a scene number, 24-hour shooting time, and brief slugline.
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
                    Time
                  </th>
                  <th scope="col" className="py-2.5 px-4">
                    Scene #
                  </th>
                  <th scope="col" className="py-2.5 px-4">
                    Description
                  </th>
                  <th scope="col" className="py-2.5 pl-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scenes.map((scene) => {
                  const isBeingEdited = scene.id === editingSceneId
                  return (
                    <tr
                      key={scene.id}
                      className={isBeingEdited ? 'bg-amber-50/50' : 'hover:bg-stone-50/80'}
                    >
                      <td className="whitespace-nowrap py-3 pr-4 align-top">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          {scene.scheduledTime}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          {formatTime12Hour(scene.scheduledTime)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3 px-4 align-top">
                        <span className="inline-flex rounded-md border border-slate-200 bg-stone-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                          {scene.sceneNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top text-slate-700">{scene.description}</td>
                      <td className="whitespace-nowrap py-3 pl-4 text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingSceneId(scene.id)}
                            aria-label={`Edit scene ${scene.sceneNumber}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(scene)}
                            aria-label={`Delete scene ${scene.sceneNumber}`}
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
          <ul className="mt-4 space-y-3 md:hidden" aria-label="Scheduled scenes">
            {scenes.map((scene) => {
              const isBeingEdited = scene.id === editingSceneId
              return (
                <li
                  key={scene.id}
                  className={`rounded-xl border p-4 ${
                    isBeingEdited
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-slate-900">
                        {scene.scheduledTime}
                      </span>
                      <span className="inline-flex rounded-md border border-slate-200 bg-stone-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                        Sc. {scene.sceneNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingSceneId(scene.id)}
                        aria-label={`Edit scene ${scene.sceneNumber}`}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(scene)}
                        aria-label={`Delete scene ${scene.sceneNumber}`}
                        className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{scene.description}</p>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete Scene ${pendingDelete?.sceneNumber ?? ''}?`}
        description={
          pendingDelete
            ? `Remove scene ${pendingDelete.sceneNumber} (${pendingDelete.scheduledTime}) from this call sheet? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Scene"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}
