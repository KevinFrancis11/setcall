import { useCallback, useEffect, useMemo, useState } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog.jsx'
import { Navbar } from './components/Navbar.jsx'
import { ShareModal } from './components/ShareModal.jsx'
import { Editor } from './pages/Editor.jsx'
import { PublicSheet } from './pages/PublicSheet.jsx'
import { generateId } from './utils/id.js'
import { createSampleCallSheet } from './utils/sampleData.js'
import { decodeCallSheetFromHash, SHARE_HASH_PREFIX } from './utils/sharing.js'
import { sortCastChronologically, sortScenesChronologically } from './utils/sorting.js'
import {
  clearSavedCallSheet,
  createEmptyCallSheet,
  loadCallSheet,
  saveCallSheet,
} from './utils/storage.js'
import { validateShootInfo } from './utils/validation.js'

export default function App() {
  const [hash, setHash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash : '',
  )

  // Public shared sheet state (strictly derived from URL hash, never localStorage)
  const [publicState, setPublicState] = useState({
    isSharedRoute: typeof window !== 'undefined' && window.location.hash.startsWith(SHARE_HASH_PREFIX),
    status: 'loading',
    data: null,
    error: '',
  })

  // Editor state initialized from localStorage
  const initialLoad = useMemo(() => loadCallSheet(), [])
  const [callSheet, setCallSheet] = useState(initialLoad.data)
  const [storageWarning, setStorageWarning] = useState(initialLoad.error)
  const [showShootValidation, setShowShootValidation] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isResetOpen, setIsResetOpen] = useState(false)

  // Listen to browser hash and history changes for #sheet=..., #preview, and #editor
  useEffect(() => {
    const syncHash = () => {
      setHash(window.location.hash)
    }
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])

  // Decode shared URL whenever hash changes
  useEffect(() => {
    let cancelled = false
    if (!hash.startsWith(SHARE_HASH_PREFIX)) {
      setPublicState({ isSharedRoute: false, status: 'idle', data: null, error: '' })
      return undefined
    }

    setPublicState({ isSharedRoute: true, status: 'loading', data: null, error: '' })
    decodeCallSheetFromHash(hash).then((result) => {
      if (cancelled) return
      if (!result.isSharedRoute) {
        setPublicState({ isSharedRoute: false, status: 'idle', data: null, error: '' })
      } else if (result.ok) {
        setPublicState({ isSharedRoute: true, status: 'ready', data: result.data, error: '' })
      } else {
        setPublicState({
          isSharedRoute: true,
          status: 'error',
          data: null,
          error: result.error || 'Malformed shared link.',
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [hash])

  // Persist editor changes automatically to localStorage (never triggered on public shared views)
  useEffect(() => {
    if (publicState.isSharedRoute) return
    const saveResult = saveCallSheet(callSheet)
    if (!saveResult.ok && saveResult.error) {
      setStorageWarning(saveResult.error)
    }
  }, [callSheet, publicState.isSharedRoute])

  const shootCheck = useMemo(() => validateShootInfo(callSheet.shootInfo), [callSheet.shootInfo])

  const hasContent = useMemo(() => {
    const { shootInfo, scenes, cast } = callSheet
    return Boolean(
      shootInfo.productionName.trim() ||
        shootInfo.shootDate ||
        shootInfo.shootingLocation.trim() ||
        shootInfo.generalCallTime ||
        scenes.length > 0 ||
        cast.length > 0,
    )
  }, [callSheet])

  const navigateToHash = useCallback((nextHash) => {
    if (typeof window === 'undefined') return
    if (nextHash) {
      window.location.hash = nextHash
    } else {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`)
      setHash('')
    }
  }, [])

  const handleOpenPreview = () => {
    if (!shootCheck.valid) {
      setShowShootValidation(true)
      return
    }
    navigateToHash('#preview')
  }

  const handleOpenShare = () => {
    if (!shootCheck.valid) {
      setShowShootValidation(true)
      return
    }
    setIsShareOpen(true)
  }

  const handleLoadSample = () => {
    setCallSheet(createSampleCallSheet())
    setShowShootValidation(false)
    setStorageWarning(null)
  }

  const handleConfirmReset = () => {
    clearSavedCallSheet()
    setCallSheet(createEmptyCallSheet())
    setShowShootValidation(false)
    setStorageWarning(null)
    setIsResetOpen(false)
  }

  const handleUpdateShootInfo = (nextShootInfo) => {
    setCallSheet((prev) => ({
      ...prev,
      shootInfo: nextShootInfo,
    }))
  }

  const handleAddScene = (sceneFields) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: sortScenesChronologically([
        ...prev.scenes,
        { id: generateId(), ...sceneFields },
      ]),
    }))
  }

  const handleUpdateScene = (id, updatedFields) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: sortScenesChronologically(
        prev.scenes.map((scene) => (scene.id === id ? { ...scene, ...updatedFields } : scene)),
      ),
    }))
  }

  const handleDeleteScene = (id) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }))
  }

  const handleAddCastMember = (memberFields) => {
    setCallSheet((prev) => ({
      ...prev,
      cast: sortCastChronologically([
        ...prev.cast,
        { id: generateId(), ...memberFields },
      ]),
    }))
  }

  const handleUpdateCastMember = (id, updatedFields) => {
    setCallSheet((prev) => ({
      ...prev,
      cast: sortCastChronologically(
        prev.cast.map((member) => (member.id === id ? { ...member, ...updatedFields } : member)),
      ),
    }))
  }

  const handleDeleteCastMember = (id) => {
    setCallSheet((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }))
  }

  // Public shared route (completely independent of localStorage)
  if (publicState.isSharedRoute) {
    return (
      <PublicSheet
        status={publicState.status}
        callSheet={publicState.data}
        error={publicState.error}
        shareUrl={typeof window !== 'undefined' ? window.location.href : ''}
        onGoToEditor={() => navigateToHash('')}
      />
    )
  }

  const isPreviewMode = hash === '#preview'

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar
        mode={isPreviewMode ? 'preview' : 'editor'}
        onNavigateEditor={() => navigateToHash('')}
        onOpenPreview={handleOpenPreview}
        onOpenShare={handleOpenShare}
        onLoadSample={handleLoadSample}
        onRequestReset={() => setIsResetOpen(true)}
        hasContent={hasContent}
      />

      <Editor
        callSheet={callSheet}
        shootErrors={shootCheck.errors}
        showShootValidation={showShootValidation}
        storageWarning={storageWarning}
        isPreviewMode={isPreviewMode}
        onTogglePreview={handleOpenPreview}
        onOpenShare={handleOpenShare}
        onUpdateShootInfo={handleUpdateShootInfo}
        onAddScene={handleAddScene}
        onUpdateScene={handleUpdateScene}
        onDeleteScene={handleDeleteScene}
        onAddCastMember={handleAddCastMember}
        onUpdateCastMember={handleUpdateCastMember}
        onDeleteCastMember={handleDeleteCastMember}
        onDismissStorageWarning={() => setStorageWarning(null)}
      />

      <ShareModal
        open={isShareOpen}
        callSheet={callSheet}
        onClose={() => setIsShareOpen(false)}
        onOpenPublicHash={(shareHash) => navigateToHash(shareHash)}
      />

      <ConfirmDialog
        open={isResetOpen}
        title="Reset current call sheet?"
        description="This will clear all shoot information, scenes, and cast members from the editor and browser localStorage."
        confirmLabel="Clear Call Sheet"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetOpen(false)}
      />
    </div>
  )
}
