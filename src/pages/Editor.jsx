import { AlertTriangle, CheckCircle2, Eye, Printer, Share2 } from 'lucide-react'
import { CallSheetPreview } from '../components/CallSheetPreview.jsx'
import { CastManager } from '../components/CastManager.jsx'
import { SceneManager } from '../components/SceneManager.jsx'
import { ShootDetails } from '../components/ShootDetails.jsx'

export function Editor({
  callSheet,
  shootErrors,
  showShootValidation,
  storageWarning,
  isPreviewMode,
  onTogglePreview,
  onOpenShare,
  onUpdateShootInfo,
  onAddScene,
  onUpdateScene,
  onDeleteScene,
  onAddCastMember,
  onUpdateCastMember,
  onDeleteCastMember,
  onDismissStorageWarning,
}) {
  if (isPreviewMode) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Document Preview</p>
            <p className="text-xs text-slate-500">
              Review how cast and crew will see this call sheet before sharing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share Public URL</span>
            </button>
          </div>
        </div>

        <CallSheetPreview callSheet={callSheet} />
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl tracking-tight text-slate-900">
            Call Sheet Editor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Build today&apos;s shooting schedule and cast call times. Changes save automatically in
            this browser.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>Auto-saved locally</span>
        </div>
      </div>

      {storageWarning && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <p>{storageWarning}</p>
          </div>
          <button
            type="button"
            onClick={onDismissStorageWarning}
            className="shrink-0 text-xs font-medium text-amber-800 underline underline-offset-2 hover:text-amber-950"
          >
            Dismiss
          </button>
        </div>
      )}

      {showShootValidation && Object.keys(shootErrors).length > 0 && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p>
            Please complete all required Shoot Information fields (date, location, and general crew
            call time) before previewing or sharing.
          </p>
        </div>
      )}

      <div className="space-y-6">
        <ShootDetails
          shootInfo={callSheet.shootInfo}
          errors={shootErrors}
          showValidation={showShootValidation}
          onChange={onUpdateShootInfo}
        />

        <SceneManager
          scenes={callSheet.scenes}
          onAddScene={onAddScene}
          onUpdateScene={onUpdateScene}
          onDeleteScene={onDeleteScene}
        />

        <CastManager
          cast={callSheet.cast}
          onAddCastMember={onAddCastMember}
          onUpdateCastMember={onUpdateCastMember}
          onDeleteCastMember={onDeleteCastMember}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={onTogglePreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <Eye className="h-4 w-4 text-slate-600" aria-hidden="true" />
          <span>Preview Call Sheet</span>
        </button>
        <button
          type="button"
          onClick={onOpenShare}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>Share Public Link</span>
        </button>
      </div>
    </main>
  )
}
