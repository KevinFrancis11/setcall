import { useEffect, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { FIELD_LIMITS, validateScene } from '../utils/validation.js'

const EMPTY_SCENE = {
  sceneNumber: '',
  description: '',
  scheduledTime: '',
}

export function SceneForm({ initialScene = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialScene)
  const [formData, setFormData] = useState(() =>
    initialScene
      ? {
          sceneNumber: initialScene.sceneNumber,
          description: initialScene.description,
          scheduledTime: initialScene.scheduledTime,
        }
      : EMPTY_SCENE,
  )
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialScene) {
      setFormData({
        sceneNumber: initialScene.sceneNumber,
        description: initialScene.description,
        scheduledTime: initialScene.scheduledTime,
      })
      setErrors({})
    } else {
      setFormData(EMPTY_SCENE)
      setErrors({})
    }
  }, [initialScene])

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value
    setFormData((prev) => ({ ...prev, [field]: nextValue }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const check = validateScene(formData)
    if (!check.valid) {
      setErrors(check.errors)
      return
    }

    onSubmit({
      sceneNumber: formData.sceneNumber.trim(),
      description: formData.description.trim(),
      scheduledTime: formData.scheduledTime.trim(),
    })

    if (!isEditing) {
      setFormData(EMPTY_SCENE)
      setErrors({})
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`rounded-xl border p-4 ${
        isEditing ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-stone-50/70'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {isEditing ? `Edit Scene ${initialScene.sceneNumber}` : 'Add Scene'}
        </h3>
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <label
            htmlFor={isEditing ? 'edit-scene-number' : 'add-scene-number'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Scene # <span className="text-rose-600">*</span>
          </label>
          <input
            id={isEditing ? 'edit-scene-number' : 'add-scene-number'}
            type="text"
            required
            maxLength={FIELD_LIMITS.sceneNumber}
            value={formData.sceneNumber}
            onChange={handleChange('sceneNumber')}
            placeholder="e.g., 14A"
            aria-invalid={Boolean(errors.sceneNumber)}
            className={`w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.sceneNumber
                ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {errors.sceneNumber && <p className="mt-1 text-xs text-rose-600">{errors.sceneNumber}</p>}
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor={isEditing ? 'edit-scene-time' : 'add-scene-time'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Shoot Time <span className="text-rose-600">*</span>
          </label>
          <input
            id={isEditing ? 'edit-scene-time' : 'add-scene-time'}
            type="time"
            required
            value={formData.scheduledTime}
            onChange={handleChange('scheduledTime')}
            aria-invalid={Boolean(errors.scheduledTime)}
            className={`w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.scheduledTime
                ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {errors.scheduledTime && (
            <p className="mt-1 text-xs text-rose-600">{errors.scheduledTime}</p>
          )}
        </div>

        <div className="sm:col-span-6">
          <label
            htmlFor={isEditing ? 'edit-scene-desc' : 'add-scene-desc'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Short Scene Description <span className="text-rose-600">*</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <input
                id={isEditing ? 'edit-scene-desc' : 'add-scene-desc'}
                type="text"
                required
                maxLength={FIELD_LIMITS.sceneDescription}
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="INT. DINER - DAWN — Clara reviews the ledger"
                aria-invalid={Boolean(errors.description)}
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.description
                    ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                    : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
            >
              {isEditing ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Save</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Scene</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
