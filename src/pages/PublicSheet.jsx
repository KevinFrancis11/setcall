import { useState } from 'react'
import { AlertTriangle, Check, Clapperboard, Copy, FileEdit, Printer } from 'lucide-react'
import { CallSheetPreview } from '../components/CallSheetPreview.jsx'
import { copyToClipboard } from '../utils/clipboard.js'

export function PublicSheet({ status, callSheet, error, shareUrl, onGoToEditor }) {
  const [copyFeedback, setCopyFeedback] = useState({ status: 'idle', message: '' })

  const handleCopy = async () => {
    const res = await copyToClipboard(shareUrl || window.location.href)
    if (res.ok) {
      setCopyFeedback({ status: 'success', message: 'Link copied!' })
      window.setTimeout(() => {
        setCopyFeedback({ status: 'idle', message: '' })
      }, 3000)
    } else {
      setCopyFeedback({
        status: 'error',
        message: res.error || 'Could not copy link.',
      })
    }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Compact Public Action Bar — hidden when printing */}
      <header className="no-print border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-amber-400">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-serif text-lg leading-none text-slate-900">SetCall</span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Public Call Sheet
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {status === 'ready' && (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                >
                  <Printer className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  {copyFeedback.status === 'success' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span>Copied Link</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onGoToEditor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <FileEdit className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Editor</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {copyFeedback.status === 'error' && (
          <p
            role="status"
            className="no-print mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
          >
            {copyFeedback.message}
          </p>
        )}

        {status === 'loading' && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Loading shared call sheet…
          </div>
        )}

        {status === 'error' && (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-xl border border-rose-200 bg-white p-6 text-center shadow-xs"
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-serif text-2xl text-slate-900">
              Unable to Open Shared Call Sheet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{error}</p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onGoToEditor}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                <FileEdit className="h-4 w-4" aria-hidden="true" />
                <span>Open Call Sheet Editor</span>
              </button>
            </div>
          </div>
        )}

        {status === 'ready' && callSheet && <CallSheetPreview callSheet={callSheet} />}
      </main>
    </div>
  )
}
