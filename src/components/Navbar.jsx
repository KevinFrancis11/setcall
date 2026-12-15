import { Clapperboard, Eye, FileText, RotateCcw, Share2, Sparkles } from 'lucide-react'

export function Navbar({
  mode,
  onNavigateEditor,
  onOpenPreview,
  onOpenShare,
  onLoadSample,
  onRequestReset,
  hasContent,
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateEditor}
            className="group flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-amber-400 transition-colors group-hover:bg-slate-800">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-serif text-xl leading-none tracking-tight text-slate-900">
                SetCall
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Production Call Sheets
              </span>
            </span>
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
          {mode === 'editor' ? (
            <>
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>Load Sample</span>
              </button>

              {hasContent && (
                <button
                  type="button"
                  onClick={onRequestReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Eye className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span>Preview</span>
              </button>

              <button
                type="button"
                onClick={onOpenShare}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onNavigateEditor}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <FileText className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span>Back to Editor</span>
              </button>
              <button
                type="button"
                onClick={onOpenShare}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
