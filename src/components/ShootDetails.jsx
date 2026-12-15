import { Calendar, Clock, Film, MapPin } from 'lucide-react'
import { FIELD_LIMITS } from '../utils/validation.js'

export function ShootDetails({ shootInfo, errors, showValidation, onChange }) {
  const handleField = (field) => (event) => {
    onChange({
      ...shootInfo,
      [field]: event.target.value,
    })
  }

  return (
    <section
      aria-labelledby="shoot-info-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 id="shoot-info-heading" className="text-base font-semibold text-slate-900">
            Shoot Information
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Core production header and general crew call time for this shoot day.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">* Required for sharing</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="production-name"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
          >
            <Film className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Production Name</span>
            <span className="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="production-name"
            type="text"
            maxLength={FIELD_LIMITS.productionName}
            value={shootInfo.productionName}
            onChange={handleField('productionName')}
            placeholder="e.g., The Saltwater Ledger — Day 04"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
          {showValidation && errors.productionName && (
            <p className="mt-1 text-xs text-rose-600">{errors.productionName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="shoot-date"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
          >
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>
              Shoot Date <span className="text-rose-600">*</span>
            </span>
          </label>
          <input
            id="shoot-date"
            type="date"
            required
            value={shootInfo.shootDate}
            onChange={handleField('shootDate')}
            aria-invalid={Boolean(showValidation && errors.shootDate)}
            className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              showValidation && errors.shootDate
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {showValidation && errors.shootDate && (
            <p className="mt-1 text-xs text-rose-600">{errors.shootDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="general-call-time"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
          >
            <Clock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>
              General Crew Call Time <span className="text-rose-600">*</span>
            </span>
          </label>
          <input
            id="general-call-time"
            type="time"
            required
            value={shootInfo.generalCallTime}
            onChange={handleField('generalCallTime')}
            aria-invalid={Boolean(showValidation && errors.generalCallTime)}
            className={`w-full rounded-lg border px-3.5 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              showValidation && errors.generalCallTime
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {showValidation && errors.generalCallTime ? (
            <p className="mt-1 text-xs text-rose-600">{errors.generalCallTime}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-400">Stored in 24-hour HH:mm format.</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="shooting-location"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
          >
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>
              Shooting Location <span className="text-rose-600">*</span>
            </span>
          </label>
          <input
            id="shooting-location"
            type="text"
            required
            maxLength={FIELD_LIMITS.shootingLocation}
            value={shootInfo.shootingLocation}
            onChange={handleField('shootingLocation')}
            placeholder="e.g., Pier 4 & Harbor Diner, Astoria, OR"
            aria-invalid={Boolean(showValidation && errors.shootingLocation)}
            className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              showValidation && errors.shootingLocation
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600 focus:ring-rose-600/15'
                : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
            }`}
          />
          {showValidation && errors.shootingLocation && (
            <p className="mt-1 text-xs text-rose-600">{errors.shootingLocation}</p>
          )}
        </div>
      </div>
    </section>
  )
}
