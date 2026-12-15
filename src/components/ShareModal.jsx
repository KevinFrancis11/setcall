import { useEffect, useState } from 'react'
import { AlertCircle, Check, Copy, ExternalLink, Link2, X } from 'lucide-react'
import { copyToClipboard } from '../utils/clipboard.js'
import { encodeCallSheet, MAX_SHARE_PAYLOAD_LENGTH } from '../utils/sharing.js'

export function ShareModal({ open, callSheet, onClose, onOpenPublicHash }) {
  const [encodeState, setEncodeState] = useState({
    status: 'idle',
    url: '',
    hash: '',
    payloadLength: 0,
    error: '',
  })
  const [copyFeedback, setCopyFeedback] = useState({ status: 'idle', message: '' })

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setCopyFeedback({ status: 'idle', message: '' })
    setEncodeState({ status: 'loading', url: '', hash: '', payloadLength: 0, error: '' })

    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : ''

    encodeCallSheet(callSheet, baseUrl).then((result) => {
      if (cancelled) return
      if (result.ok) {
        setEncodeState({
          status: 'ready',
          url: result.url,
          hash: result.hash,
          payloadLength: result.payloadLength,
          error: '',
        })
      } else {
        setEncodeState({
          status: 'error',
          url: '',
          hash: '',
          payloadLength: result.payloadLength || 0,
          error: result.error || 'Unable to generate share link.',
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [open, callSheet])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleCopy = async () => {
    if (!encodeState.url) return
    const res = await copyToClipboard(encodeState.url)
    if (res.ok) {
      setCopyFeedback({ status: 'success', message: 'Share link copied to clipboard.' })
    } else {
      setCopyFeedback({
        status: 'error',
        message: res.error || 'Could not copy automatically. Copy the URL manually.',
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Link2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="share-modal-title" className="text-base font-semibold text-slate-900">
                Share Public Call Sheet
              </h2>
              <p className="text-xs text-slate-500">
                Encoded directly in the URL hash — works on any device without a server.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          {encodeState.status === 'loading' && (
            <p className="rounded-lg border border-slate-200 bg-stone-50 px-4 py-3 text-sm text-slate-600">
              Generating compact share link…
            </p>
          )}

          {encodeState.status === 'error' && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <p>{encodeState.error}</p>
            </div>
          )}

          {encodeState.status === 'ready' && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="share-url-input"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Shareable Public URL
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="share-url-input"
                    type="text"
                    readOnly
                    value={encodeState.url}
                    onFocus={(e) => e.target.select()}
                    className="w-full rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 font-mono text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                  >
                    {copyFeedback.status === 'success' ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {copyFeedback.status !== 'idle' && (
                <p
                  role="status"
                  className={`text-xs font-medium ${
                    copyFeedback.status === 'success' ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {copyFeedback.message}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                <span>
                  Payload size: <span className="font-mono">{encodeState.payloadLength}</span> /{' '}
                  <span className="font-mono">{MAX_SHARE_PAYLOAD_LENGTH}</span> chars
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onOpenPublicHash(encodeState.hash)
                    onClose()
                  }}
                  className="inline-flex items-center gap-1 font-medium text-slate-800 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
                >
                  <span>Open Public Call Sheet</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
