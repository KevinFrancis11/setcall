import { useEffect, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { FIELD_LIMITS, validateCastMember } from '../utils/validation.js'

const EMPTY_CAST = {
  actorName: '',
  characterName: '',
  callTime: '',
}

export function CastForm({ initialMember = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialMember)
  const [formData, setFormData] = useState(() =>
    initialMember
      ? {
          actorName: initialMember.actorName,
          characterName: initialMember.characterName,
          callTime: initialMember.callTime,
        }
      : EMPTY_CAST,
  )
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initialMember) {
      setFormData({
        actorName: initialMember.actorName,
        characterName: initialMember.characterName,
        callTime: initialMember.callTime,
      })
      setErrors({})
    } else {
      setFormData(EMPTY_CAST)
      setErrors({})
    }
  }, [initialMember])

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
    const check = validateCastMember(formData)
    if (!check.valid) {
      setErrors(check.errors)
      return
    }

    onSubmit({
      actorName: formData.actorName.trim(),
      characterName: formData.characterName.trim(),
      callTime: formData.callTime.trim(),
    })

    if (!isEditing) {
      setFormData(EMPTY_CAST)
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
          {isEditing ? `Edit Cast — ${initialMember.actorName}` : 'Add Cast Member'}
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
        <div className="sm:col-span-4">
          <label
            htmlFor={isEditing ? 'edit-actor-name' : 'add-actor-name'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Actor&apos;s Name <span className="text-rose-600">*</span>
          </label>
          <input
            id={isEditing ? 'edit-actor-name' : 'add-actor-name'}
            type="text"
            required
            maxLength={FIELD_LIMITS.actorName}
            value={formData.actorName}
            onChange={handleChange('actorName')}
            placeholder="e.g., Elena Vance"
            aria-invalid={Boolean(errors.actorName)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.actorName
                ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {errors.actorName && <p className="mt-1 text-xs text-rose-600">{errors.actorName}</p>}
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor={isEditing ? 'edit-character-name' : 'add-character-name'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Character Name <span className="text-rose-600">*</span>
          </label>
          <input
            id={isEditing ? 'edit-character-name' : 'add-character-name'}
            type="text"
            required
            maxLength={FIELD_LIMITS.characterName}
            value={formData.characterName}
            onChange={handleChange('characterName')}
            placeholder="e.g., Clara Mercer"
            aria-invalid={Boolean(errors.characterName)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.characterName
                ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {errors.characterName && (
            <p className="mt-1 text-xs text-rose-600">{errors.characterName}</p>
          )}
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor={isEditing ? 'edit-cast-time' : 'add-cast-time'}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Individual Call Time <span className="text-rose-600">*</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <input
                id={isEditing ? 'edit-cast-time' : 'add-cast-time'}
                type="time"
                required
                value={formData.callTime}
                onChange={handleChange('callTime')}
                aria-invalid={Boolean(errors.callTime)}
                className={`w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.callTime
                    ? 'border-rose-400 bg-white focus:border-rose-600 focus:ring-rose-600/15'
                    : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              {errors.callTime && <p className="mt-1 text-xs text-rose-600">{errors.callTime}</p>}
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
                  <span>Add Cast</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
