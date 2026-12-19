import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent as ReactClipboardEvent,
  type CSSProperties,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { NoteAttachments } from '../components/NoteAttachments'
import { NoteCardImages } from '../components/NoteCardImages'
import { NoteImageLightbox } from '../components/NoteImageLightbox'
import { NoteTree } from '../components/NoteTree'
import { RichTextEditor, type RichTextEditorHandle } from '../components/RichTextEditor'
import {
  NotebookStorageError,
  notebookStore,
  type CloudRuntimeState,
} from '../hooks/notebookStore'
import {
  formatTimestamp,
  useNotebook,
  type NotebookAttachment,
  type NotebookCategory,
  type NotebookEntry,
  type TrashedNotebookEntry,
} from '../hooks/useNotebook'
import { useLanguage } from '../i18n/LanguageContext'
import type { UiKey } from '../i18n/ui'
import { categoryColorStyle } from '../lib/categoryColors'
import { copyNoteContent, copySelectionAsMarkdown } from '../lib/copyNoteContent'
import { htmlToPlainText, isBlankHtml, renderNoteHtml, sanitizeHtml } from '../lib/sanitizeHtml'
import { renderLatexInElement } from '../lib/renderLatex'

type NotebookSort = 'created' | 'edited' | 'alpha'
/** Empty = all notes. Includes `UNCATEGORIZED_FILTER` and/or category ids (OR match). */
type CategoryFilterSelection = string[]
const UNCATEGORIZED_FILTER = '__uncategorized__'

const SORT_STORAGE_KEY = 'ownlab-notebook-sort'

function typeLabel(
  type: NotebookEntry['type'],
  t: (key: 'aiExplanation' | 'clip' | 'freeNote') => string,
) {
  if (type === 'explanation') return t('aiExplanation')
  if (type === 'note') return t('freeNote')
  return t('clip')
}

function NoteBody({ html, className }: { html: string; className?: string }) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)
  const bodyRef = useRef<HTMLElement | null>(null)
  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(html)
  useEffect(() => {
    const root = bodyRef.current
    if (!root) return
    renderLatexInElement(root)
  }, [html, looksLikeHtml])
  const onCopy = (e: ReactClipboardEvent<HTMLElement>) => {
    const root = bodyRef.current
    if (!root) return
    copySelectionAsMarkdown(e.nativeEvent, root)
  }
  if (!looksLikeHtml) {
    return (
      <blockquote ref={bodyRef as RefObject<HTMLQuoteElement>} className={className} onCopy={onCopy}>
        {html}
      </blockquote>
    )
  }
  return (
    <>
      <blockquote
        ref={bodyRef as RefObject<HTMLQuoteElement>}
        className={`${className ?? ''} notebook-rich`.trim()}
        dangerouslySetInnerHTML={{ __html: renderNoteHtml(html) }}
        onCopy={onCopy}
        onClick={(e) => {
          const img = (e.target as HTMLElement | null)?.closest?.('img')
          if (!img) return
          const src = img.getAttribute('src') || ''
          if (!src) return
          e.preventDefault()
          e.stopPropagation()
          setLightbox({ src, alt: img.getAttribute('alt') || '' })
        }}
      />
      {lightbox ? (
        <NoteImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      ) : null}
    </>
  )
}

function readSort(): NotebookSort {
  try {
    const raw = localStorage.getItem(SORT_STORAGE_KEY)
    if (raw === 'created' || raw === 'edited' || raw === 'alpha') return raw
  } catch {
    /* ignore */
  }
  return 'created'
}

function sortKeyAlpha(entry: NotebookEntry): string {
  const title = entry.title?.trim()
  if (title) return title
  return htmlToPlainText(entry.selectedText) || entry.selectedText
}

function sortEntries(entries: NotebookEntry[], sort: NotebookSort, lang: 'en' | 'zh'): NotebookEntry[] {
  const list = [...entries]
  if (sort === 'alpha') {
    const collator = new Intl.Collator(lang === 'zh' ? 'zh-CN' : 'en', {
      sensitivity: 'base',
      numeric: true,
    })
    return list.sort((a, b) => collator.compare(sortKeyAlpha(a), sortKeyAlpha(b)))
  }
  if (sort === 'edited') {
    return list.sort((a, b) => {
      const aTime = new Date(a.updatedAt || a.createdAt).getTime()
      const bTime = new Date(b.updatedAt || b.createdAt).getTime()
      return bTime - aTime
    })
  }
  return list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

function entrySearchText(entry: NotebookEntry, categories: NotebookCategory[]): string {
  const names = (entry.categoryIds ?? [])
    .map((id) => categories.find((c) => c.id === id)?.name ?? '')
    .join(' ')
  const parts = [
    entry.title ?? '',
    htmlToPlainText(entry.selectedText) || entry.selectedText,
    entry.explanation ? htmlToPlainText(entry.explanation) || entry.explanation : '',
    names,
  ]
  return parts.join('\n').toLowerCase()
}

function filterEntries(
  entries: NotebookEntry[],
  query: string,
  categoryFilter: CategoryFilterSelection,
  categories: NotebookCategory[],
): NotebookEntry[] {
  let list = entries
  if (categoryFilter.length) {
    const wantUncategorized = categoryFilter.includes(UNCATEGORIZED_FILTER)
    const wantedIds = categoryFilter.filter((id) => id !== UNCATEGORIZED_FILTER)
    list = list.filter((entry) => {
      const ids = entry.categoryIds ?? []
      if (wantUncategorized && ids.length === 0) return true
      return wantedIds.some((id) => ids.includes(id))
    })
  }

  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
  if (!tokens.length) return list
  return list.filter((entry) => {
    const haystack = entrySearchText(entry, categories)
    return tokens.every((token) => haystack.includes(token))
  })
}

function toggleCategoryFilter(
  current: CategoryFilterSelection,
  id: string,
): CategoryFilterSelection {
  return current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
}

function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

function CategoryPicker({
  categories,
  selectedIds,
  onChange,
  t,
}: {
  categories: NotebookCategory[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  t: (key: UiKey) => string
}) {
  if (!categories.length) {
    return <p className="notebook-category-empty">{t('noCategoriesYet')}</p>
  }
  return (
    <div className="notebook-category-picker" role="group" aria-label={t('noteCategoriesLabel')}>
      {categories.map((cat) => {
        const checked = selectedIds.includes(cat.id)
        return (
          <label
            key={cat.id}
            className={`notebook-category-option${checked ? ' on' : ''}`}
            style={categoryColorStyle(cat.color) as CSSProperties}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onChange(toggleId(selectedIds, cat.id))}
              aria-label={cat.name}
            />
            <span className="category-dot" aria-hidden="true" />
            <span className="notebook-category-option-name">{cat.name}</span>
          </label>
        )
      })}
    </div>
  )
}

export function Notebook() {
  const {
    ready,
    entries,
    trash,
    categories,
    count,
    trashCount,
    addNote,
    updateEntry,
    archiveEntry,
    unarchiveEntry,
    removeEntry,
    restoreEntry,
    purgeTrashEntry,
    addCategory,
    removeCategory,
    recoverFromBackups,
  } = useNotebook()
  const { lang, t } = useLanguage()
  const [view, setView] = useState<
    'notes' | 'add' | 'tree' | 'categories' | 'archived' | 'dustbin'
  >('notes')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftText, setDraftText] = useState('')
  const [draftExplanation, setDraftExplanation] = useState('')
  const [draftCategoryIds, setDraftCategoryIds] = useState<string[]>([])
  const [draftAttachments, setDraftAttachments] = useState<NotebookAttachment[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [newNote, setNewNote] = useState('')
  const [newCategoryIds, setNewCategoryIds] = useState<string[]>([])
  const [newAttachments, setNewAttachments] = useState<NotebookAttachment[]>([])
  const [composerError, setComposerError] = useState<string | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [sort, setSort] = useState<NotebookSort>(() => readSort())
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilterSelection>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [recoverToast, setRecoverToast] = useState(false)
  const [deletedForeverToast, setDeletedForeverToast] = useState(false)
  const [storageToast, setStorageToast] = useState<string | null>(null)
  const [openedNoteId, setOpenedNoteId] = useState<string | null>(null)
  const [copyNoteId, setCopyNoteId] = useState<string | null>(null)
  const [copyNoteStatus, setCopyNoteStatus] = useState<'ok' | 'fail' | 'empty' | null>(null)
  const [treeFocusId, setTreeFocusId] = useState<string | null>(null)
  const { available: authAvailable, username: authUser } = useAuth()
  const [cloudState, setCloudState] = useState<CloudRuntimeState>(() =>
    notebookStore.getCloudRuntime().state,
  )
  const [cloudError, setCloudError] = useState<string | null>(null)
  const [cloudDetail, setCloudDetail] = useState<string | null>(
    () => notebookStore.getCloudRuntime().detail,
  )
  const accountSynced = Boolean(authAvailable && authUser)
  const composerEditorRef = useRef<RichTextEditorHandle | null>(null)
  const editEditorRef = useRef<RichTextEditorHandle | null>(null)
  const autoRecoverTried = useRef(false)

  useEffect(() => {
    if (!ready) return
    let message: string | null = null
    if (notebookStore.consumeRecoveryNotice()) message = t('notesRecoveredToast')
    else if (notebookStore.consumeMigrationNotice()) message = t('notebookStorageUpgraded')
    if (!message) return
    setStorageToast(message)
    const timer = window.setTimeout(() => setStorageToast(null), 5200)
    return () => window.clearTimeout(timer)
  }, [ready, t])

  useEffect(() => {
    return notebookStore.subscribeCloudRuntime((runtime) => {
      setCloudState(runtime.state)
      setCloudError(runtime.error)
      setCloudDetail(runtime.detail)
    })
  }, [])

  useEffect(() => {
    if (!openedNoteId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenedNoteId(null)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [openedNoteId])

  useEffect(() => {
    if (!ready || autoRecoverTried.current) return
    if (count > 0) return
    autoRecoverTried.current = true
    void recoverFromBackups().catch(() => {
      /* ignore auto-recover errors */
    })
  }, [ready, count, recoverFromBackups])

  const categoryMap = useMemo(() => {
    const map = new Map<string, NotebookCategory>()
    for (const cat of categories) map.set(cat.id, cat)
    return map
  }, [categories])

  /** Active notes only — never show dustbin items in the tree or note list. */
  const nonTrashEntries = useMemo(() => {
    if (!trash.length) return entries
    const trashedIds = new Set(trash.map((e) => e.id))
    return entries.filter((e) => !trashedIds.has(e.id))
  }, [entries, trash])

  const activeEntries = useMemo(
    () => nonTrashEntries.filter((e) => !e.archivedAt),
    [nonTrashEntries],
  )

  const archivedEntries = useMemo(
    () => nonTrashEntries.filter((e) => Boolean(e.archivedAt)),
    [nonTrashEntries],
  )

  const visibleEntries = useMemo(() => {
    const filtered = filterEntries(activeEntries, query, categoryFilter, categories)
    return sortEntries(filtered, sort, lang)
  }, [activeEntries, query, categoryFilter, categories, sort, lang])

  /** While editing, focus only that note — hide the rest of the feed. */
  const listEntries = useMemo(() => {
    if (!editingId) return visibleEntries
    const editing =
      nonTrashEntries.find((e) => e.id === editingId) ??
      visibleEntries.find((e) => e.id === editingId)
    return editing ? [editing] : visibleEntries
  }, [editingId, nonTrashEntries, visibleEntries])

  const openedNote = useMemo(
    () => (openedNoteId ? nonTrashEntries.find((e) => e.id === openedNoteId) ?? null : null),
    [openedNoteId, nonTrashEntries],
  )

  useEffect(() => {
    if (!treeFocusId) return
    const el = document.querySelector<HTMLElement>(`[data-entry-id="${treeFocusId}"]`)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const timer = window.setTimeout(() => setTreeFocusId(null), 1600)
    return () => window.clearTimeout(timer)
  }, [treeFocusId, visibleEntries])

  const visibleTrash = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = trash
    if (q) {
      list = list.filter((entry) => entrySearchText(entry, categories).includes(q))
    }
    return [...list].sort(
      (a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime(),
    )
  }, [trash, query, categories])

  const visibleArchived = useMemo(() => {
    const filtered = filterEntries(archivedEntries, query, categoryFilter, categories)
    return sortEntries(filtered, sort, lang)
  }, [archivedEntries, query, categoryFilter, categories, sort, lang])
  const notesCount = activeEntries.length

  function changeSort(next: NotebookSort) {
    setSort(next)
    try {
      localStorage.setItem(SORT_STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }

  function startEdit(entry: NotebookEntry) {
    setEditingId(entry.id)
    setDraftTitle(entry.title ?? '')
    setDraftText(entry.selectedText)
    setDraftExplanation(entry.explanation ?? '')
    setDraftCategoryIds([...(entry.categoryIds ?? [])])
    setDraftAttachments([...(entry.attachments ?? [])])
    setEditError(null)
    setEditSaving(false)
  }

  function cancelEdit() {
    setEditingId(null)
    setDraftTitle('')
    setDraftText('')
    setDraftExplanation('')
    setDraftCategoryIds([])
    setDraftAttachments([])
    setEditError(null)
    setEditSaving(false)
  }

  async function saveEdit(entry: NotebookEntry) {
    if (editSaving) return
    setEditError(null)
    setEditSaving(true)
    try {
      const selectedText =
        entry.type === 'note'
          ? (editEditorRef.current?.getSanitizedHtml() ?? sanitizeHtml(draftText)).trim()
          : draftText.trim()
      const hasFiles = draftAttachments.length > 0
      const hasTitle = Boolean(draftTitle.trim())
      const blankBody =
        entry.type === 'note' ? isBlankHtml(selectedText) && !hasFiles : !selectedText
      // Title-only notes (Capture an idea) are valid; require at least title, body, or files.
      if (blankBody && !hasTitle) {
        setEditError(t('noteEmptySave'))
        editEditorRef.current?.focus()
        return
      }
      const patch =
        entry.type === 'explanation'
          ? {
              title: draftTitle,
              selectedText,
              explanation: draftExplanation,
              categoryIds: draftCategoryIds,
              attachments: draftAttachments,
            }
          : {
              title: draftTitle,
              selectedText: blankBody ? '<p></p>' : selectedText,
              categoryIds: draftCategoryIds,
              attachments: draftAttachments,
            }
      const updated = await updateEntry(entry.id, patch)
      if (updated) {
        cancelEdit()
        return
      }
      setEditError(t('noteSaveFailed'))
    } catch (err) {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      setEditError(message)
    } finally {
      setEditSaving(false)
    }
  }

  async function createNote() {
    setComposerError(null)
    try {
      // Prefer live contentEditable HTML — React state can lag behind the DOM.
      const html = (
        composerEditorRef.current?.getSanitizedHtml() ?? sanitizeHtml(newNote)
      ).trim()
      if (isBlankHtml(html) && newAttachments.length === 0) {
        setComposerError(t('noteEmptyBody'))
        composerEditorRef.current?.focus()
        return
      }
      const created = await addNote({
        text: isBlankHtml(html) ? '' : html,
        title: newTitle,
        categoryIds: newCategoryIds,
        attachments: newAttachments,
      })
      if (!created) {
        setComposerError(t('noteSaveFailed'))
        return
      }
      setNewTitle('')
      setNewNote('')
      setNewCategoryIds([])
      setNewAttachments([])
      setComposerError(null)
      setView('notes')
    } catch (err) {
      if (err instanceof NotebookStorageError && err.code === 'quota') {
        setComposerError(t('notebookStorageFull'))
      } else {
        setComposerError(t('noteSaveFailed'))
      }
    }
  }

  async function createCategory() {
    try {
      const created = await addCategory(newCategoryName)
      if (!created) return
      setNewCategoryName('')
    } catch (err) {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    }
  }

  function onDeleteCategory(cat: NotebookCategory) {
    if (!window.confirm(t('deleteCategoryConfirm', { name: cat.name }))) return
    void removeCategory(cat.id).catch(() => {
      window.alert(t('noteSaveFailed'))
    })
    setCategoryFilter((ids) => ids.filter((id) => id !== cat.id))
    setNewCategoryIds((ids) => ids.filter((id) => id !== cat.id))
    setDraftCategoryIds((ids) => ids.filter((id) => id !== cat.id))
  }

  function filterByCategoryId(id: string) {
    setView('notes')
    setCategoryFilter([id])
  }

  function openNoteFromTree(entry: NotebookEntry) {
    setView('tree')
    setCategoryFilter([])
    setQuery('')
    setOpenedNoteId(entry.id)
    setTreeFocusId(entry.id)
    setEditingId(null)
  }

  function openNoteFullScreen(entry: NotebookEntry) {
    setOpenedNoteId(entry.id)
    setTreeFocusId(entry.id)
    setEditingId(null)
  }

  function editOpenedNote(entry: NotebookEntry) {
    setOpenedNoteId(null)
    setView('notes')
    startEdit(entry)
    setTreeFocusId(entry.id)
  }

  function closeOpenedNote() {
    setOpenedNoteId(null)
  }

  async function copyOpenedNoteContent(entry: NotebookEntry) {
    setCopyNoteId(entry.id)
    setCopyNoteStatus(null)
    try {
      await copyNoteContent(entry)
      setCopyNoteStatus('ok')
    } catch (err) {
      setCopyNoteStatus(err instanceof Error && err.message === 'empty' ? 'empty' : 'fail')
    }
    window.setTimeout(() => {
      setCopyNoteId((cur) => (cur === entry.id ? null : cur))
      setCopyNoteStatus(null)
    }, 1600)
  }

  function archiveNote(id: string) {
    void archiveEntry(id).catch((err) => {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    })
    if (editingId === id) cancelEdit()
    if (openedNoteId === id) setOpenedNoteId(null)
    if (treeFocusId === id) setTreeFocusId(null)
  }

  function unarchiveNote(id: string) {
    void unarchiveEntry(id).catch((err) => {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    })
  }

  function moveToDustbin(id: string) {
    void removeEntry(id).catch((err) => {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    })
    if (editingId === id) cancelEdit()
    if (openedNoteId === id) setOpenedNoteId(null)
    if (treeFocusId === id) setTreeFocusId(null)
  }

  async function recoverFromDustbin(entry: TrashedNotebookEntry) {
    try {
      const restored = await restoreEntry(entry.id)
      if (!restored) return
      setRecoverToast(true)
      window.setTimeout(() => setRecoverToast(false), 2200)
      setView('notes')
    } catch (err) {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    }
  }

  async function deleteForeverFromDustbin(entry: TrashedNotebookEntry) {
    if (!window.confirm(t('deleteForeverConfirm'))) return
    try {
      const removed = await purgeTrashEntry(entry.id)
      if (!removed) return
      setDeletedForeverToast(true)
      window.setTimeout(() => setDeletedForeverToast(false), 2200)
    } catch (err) {
      const message =
        err instanceof NotebookStorageError && err.code === 'quota'
          ? t('notebookStorageFull')
          : t('noteSaveFailed')
      window.alert(message)
    }
  }

  const categoryFiltering = categoryFilter.length > 0
  const filtering =
    view === 'notes' || view === 'archived'
      ? Boolean(query.trim()) || categoryFiltering
      : Boolean(query.trim())

  return (
    <div className="page">
      <header className="page-header">
        <p className="eyebrow">{t('notebookEyebrow')}</p>
        <h1>
          {view === 'dustbin'
            ? t('dustbinTitle')
            : view === 'tree'
              ? t('treeTitle')
              : view === 'categories'
                ? t('categoriesTitle')
                : view === 'archived'
                  ? t('archivedTitle')
                : view === 'add'
                  ? t('viewAdd')
                  : t('notebookTitle')}
        </h1>
        <p className="section-lede">
          {view === 'dustbin'
            ? t('dustbinLede')
            : view === 'tree'
              ? t('treeLede')
              : view === 'categories'
                ? t('categoriesLede')
                : view === 'archived'
                  ? t('archivedLede')
                : view === 'add'
                  ? t('viewAddLede')
                  : t('notebookLede')}
        </p>
        {accountSynced ? (
          <div className="notebook-cloud-status-row">
            <p
              className={`notebook-cloud-pill${cloudState === 'error' ? ' err' : ''}${
                cloudState === 'syncing' || cloudState === 'pulling' ? ' syncing' : ''
              }`}
              title={t('authSignedInHint')}
            >
              {cloudState === 'syncing' || cloudState === 'pulling'
                ? cloudDetail ||
                  (cloudState === 'syncing' ? t('cloudSyncing') : t('cloudPulling'))
                : cloudState === 'error'
                  ? t('cloudSyncError', { error: cloudError || 'error' })
                  : t('authSyncOn', { user: authUser || '' })}
            </p>
          </div>
        ) : (
          <p className="notebook-cloud-pill off" title={t('authRequiredTitle')}>
            {t('cloudSyncOffBanner')}
          </p>
        )}
        <div className="notebook-view-switch" role="tablist" aria-label={t('notebookTitle')}>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'notes'}
            className={`notebook-view-tab${view === 'notes' ? ' on' : ''}`}
            onClick={() => setView('notes')}
          >
            <span aria-hidden="true" className="notebook-view-icon notebook-view-icon-notes" />
            {t('viewNotes')}
            <span className="notebook-view-count">{activeEntries.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'add'}
            className={`notebook-view-tab${view === 'add' ? ' on' : ''}`}
            onClick={() => setView('add')}
          >
            <span aria-hidden="true" className="notebook-view-icon notebook-view-icon-add" />
            {t('viewAdd')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'tree'}
            className={`notebook-view-tab${view === 'tree' ? ' on' : ''}`}
            onClick={() => setView('tree')}
          >
            <span aria-hidden="true" className="notebook-view-icon notebook-view-icon-tree" />
            {t('viewTree')}
            <span className="notebook-view-count">{activeEntries.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'categories'}
            className={`notebook-view-tab${view === 'categories' ? ' on' : ''}`}
            onClick={() => setView('categories')}
          >
            <span
              aria-hidden="true"
              className="notebook-view-icon notebook-view-icon-categories"
            />
            {t('viewCategories')}
            <span className="notebook-view-count">{categories.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'archived'}
            className={`notebook-view-tab${view === 'archived' ? ' on' : ''}`}
            onClick={() => setView('archived')}
          >
            <span aria-hidden="true" className="notebook-view-icon notebook-view-icon-archived" />
            {t('viewArchived')}
            <span className="notebook-view-count">{archivedEntries.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'dustbin'}
            className={`notebook-view-tab${view === 'dustbin' ? ' on' : ''}`}
            onClick={() => setView('dustbin')}
          >
            <span aria-hidden="true" className="notebook-view-icon notebook-view-icon-dustbin" />
            {t('dustbin')}
            <span className="notebook-view-count">{trashCount}</span>
          </button>
        </div>
        {view === 'notes' || view === 'archived' || view === 'dustbin' ? (
          <div className="notebook-toolbar">
            <p className="notebook-count">
              {view === 'dustbin'
                ? filtering && trashCount > 0
                  ? t('searchShowing', { shown: visibleTrash.length, total: trashCount })
                  : t('dustbinCount', { n: trashCount })
                : view === 'archived'
                  ? filtering && archivedEntries.length > 0
                    ? t('searchShowing', {
                        shown: visibleArchived.length,
                        total: archivedEntries.length,
                      })
                    : t('archivedCount', { n: archivedEntries.length })
                : filtering && notesCount > 0
                  ? t('searchShowing', { shown: visibleEntries.length, total: notesCount })
                  : `${notesCount} ${notesCount === 1 ? t('note') : t('notes')}`}
            </p>
            {(view === 'notes'
              ? notesCount > 0
              : view === 'archived'
                ? archivedEntries.length > 0
                : trashCount > 0) ? (
              <div className="notebook-toolbar-controls">
                <label className="notebook-search">
                  <span className="sr-only">{t('searchNotes')}</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('searchNotesPlaceholder')}
                    aria-label={t('searchNotes')}
                  />
                </label>
                {view === 'notes' || view === 'archived' ? (
                  <label className="notebook-sort">
                    <span>{t('sortNotes')}</span>
                    <select
                      value={sort}
                      onChange={(e) => changeSort(e.target.value as NotebookSort)}
                      aria-label={t('sortNotes')}
                    >
                      <option value="created">{t('sortByCreated')}</option>
                      <option value="edited">{t('sortByEdited')}</option>
                      <option value="alpha">{t('sortByAlpha')}</option>
                    </select>
                  </label>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </header>

      {!accountSynced && authAvailable && view === 'notes' ? (
        <div className="notebook-cloud-setup-anchor">
          <section className="notebook-cloud-setup" aria-label={t('authSignIn')}>
            <div className="notebook-cloud-setup-head">
              <h2>{t('authRequiredTitle')}</h2>
              <p>{t('authRequiredBody')}</p>
              <p className="notebook-cloud-setup-note">{t('authRequiredHint')}</p>
            </div>
          </section>
        </div>
      ) : null}

      {recoverToast ? (
        <p className="notebook-toast" role="status">
          {t('recoveredToNotebook')}
        </p>
      ) : null}
      {deletedForeverToast ? (
        <p className="notebook-toast" role="status">
          {t('deletedForeverToast')}
        </p>
      ) : null}
      {storageToast ? (
        <p className="notebook-toast" role="status">
          {storageToast}
        </p>
      ) : null}

      {openedNote && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="note-fullscreen"
              role="dialog"
              aria-modal="true"
              aria-label={t('noteTreeOpen')}
              data-opened-note-id={openedNote.id}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeOpenedNote()
              }}
            >
              <div className="note-fullscreen-panel">
                <div className="note-fullscreen-toolbar">
                  <div className="note-fullscreen-head">
                    <h2>
                      {openedNote.title?.trim() ||
                        htmlToPlainText(openedNote.selectedText).slice(0, 80) ||
                        t('freeNote')}
                    </h2>
                    <button
                      type="button"
                      className="btn primary note-fullscreen-close"
                      onClick={closeOpenedNote}
                      aria-label={t('closeNote')}
                    >
                      {t('closeNote')}
                    </button>
                  </div>
                  <div className="note-fullscreen-meta">
                    <time dateTime={openedNote.createdAt}>
                      {formatTimestamp(openedNote.createdAt, lang)}
                    </time>
                    <span className="notebook-type">{typeLabel(openedNote.type, t)}</span>
                    {openedNote.archivedAt ? (
                      <span className="notebook-status-badge archived">{t('archivedLabel')}</span>
                    ) : null}
                    {(openedNote.categoryIds ?? [])
                      .map((id) => categoryMap.get(id))
                      .filter((c): c is NotebookCategory => Boolean(c))
                      .map((cat) => (
                        <span
                          key={cat.id}
                          className="notebook-category-badge"
                          style={categoryColorStyle(cat.color) as CSSProperties}
                        >
                          <span className="category-dot" aria-hidden="true" />
                          {cat.name}
                        </span>
                      ))}
                  </div>
                </div>
                <div className="note-fullscreen-body">
                  <NoteBody html={openedNote.selectedText} className="notebook-quote" />
                  {openedNote.explanation ? (
                    <div className="notebook-explanation">
                      {openedNote.explanation.split(/\n\n+/).map((block, index) => (
                        <p key={`${openedNote.id}-open-${index}`}>{block.replace(/\*\*/g, '')}</p>
                      ))}
                    </div>
                  ) : null}
                  {(openedNote.attachments?.length ?? 0) > 0 ? (
                    <NoteAttachments
                      attachments={openedNote.attachments ?? []}
                      canUpload={Boolean(authUser)}
                      onChange={async (next) => {
                        await updateEntry(openedNote.id, { attachments: next })
                      }}
                    />
                  ) : null}
                </div>
                <div className="notebook-actions note-fullscreen-actions">
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => void copyOpenedNoteContent(openedNote)}
                  >
                    {copyNoteId === openedNote.id && copyNoteStatus === 'ok'
                      ? t('copyNoteContentDone')
                      : t('copyNoteContent')}
                  </button>
                  <button type="button" className="btn ghost" onClick={closeOpenedNote}>
                    {t('closeNote')}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => editOpenedNote(openedNote)}
                  >
                    {t('edit')}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() =>
                      openedNote.archivedAt
                        ? unarchiveNote(openedNote.id)
                        : archiveNote(openedNote.id)
                    }
                  >
                    {openedNote.archivedAt ? t('unarchiveNote') : t('archiveNote')}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => moveToDustbin(openedNote.id)}
                  >
                    {t('moveToDustbin')}
                  </button>
                </div>
                {copyNoteId === openedNote.id &&
                (copyNoteStatus === 'fail' || copyNoteStatus === 'empty') ? (
                  <p className="notebook-toast" role="status">
                    {copyNoteStatus === 'empty'
                      ? t('copyNoteContentEmpty')
                      : t('copyNoteContentFail')}
                  </p>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}

      {view === 'dustbin' ? (
        trashCount === 0 ? (
          <div className="callout dustbin-empty">
            <h2>{t('dustbinEmpty')}</h2>
            <p>{t('dustbinEmptyBody')}</p>
          </div>
        ) : visibleTrash.length === 0 ? (
          <div className="callout">
            <h2>{t('searchNoResults')}</h2>
            <p>{t('searchNotesPlaceholder')}</p>
          </div>
        ) : (
          <ol className="notebook-timeline dustbin-timeline">
            {visibleTrash.map((entry) => {
              const entryCategories = (entry.categoryIds ?? [])
                .map((id) => categoryMap.get(id))
                .filter((c): c is NotebookCategory => Boolean(c))
              return (
                <li
                  key={entry.id}
                  data-entry-id={entry.id}
                  className={`notebook-entry ${entry.type} dustbin-entry`}
                >
                  <div className="notebook-meta">
                    <time dateTime={entry.deletedAt}>
                      {t('deletedAt')} {formatTimestamp(entry.deletedAt, lang)}
                    </time>
                    <span className="notebook-type">{typeLabel(entry.type, t)}</span>
                    {entryCategories.length
                      ? entryCategories.map((cat) => (
                          <span
                            key={cat.id}
                            className="notebook-category-badge"
                            style={categoryColorStyle(cat.color) as CSSProperties}
                          >
                            <span className="category-dot" aria-hidden="true" />
                            {cat.name}
                          </span>
                        ))
                      : null}
                  </div>
                  {entry.title ? <h3 className="notebook-entry-title">{entry.title}</h3> : null}
                  <NoteBody html={entry.selectedText} className="notebook-quote" />
                  {entry.explanation ? (
                    <div className="notebook-explanation">
                      {entry.explanation.split(/\n\n+/).map((block, index) => (
                        <p key={`${entry.id}-b-${index}`}>{block.replace(/\*\*/g, '')}</p>
                      ))}
                    </div>
                  ) : null}
                  <div className="notebook-actions">
                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => void recoverFromDustbin(entry)}
                    >
                      {t('recoverNote')}
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => void deleteForeverFromDustbin(entry)}
                    >
                      {t('deleteForever')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>
        )
      ) : view === 'archived' ? (
        archivedEntries.length === 0 ? (
          <div className="callout">
            <h2>{t('archivedEmpty')}</h2>
            <p>{t('archivedEmptyBody')}</p>
          </div>
        ) : visibleArchived.length === 0 ? (
          <div className="callout">
            <h2>{t('searchNoResults')}</h2>
            <p>{categoryFiltering ? t('filterNoResults') : t('searchNotesPlaceholder')}</p>
            {categoryFiltering ? (
              <button type="button" className="btn ghost" onClick={() => setCategoryFilter([])}>
                {t('clearCategoryFilter')}
              </button>
            ) : null}
          </div>
        ) : (
          <ol className="notebook-timeline">
            {visibleArchived.map((entry) => {
              const entryCategories = (entry.categoryIds ?? [])
                .map((id) => categoryMap.get(id))
                .filter((c): c is NotebookCategory => Boolean(c))
              return (
                <li
                  key={entry.id}
                  data-entry-id={entry.id}
                  className={`notebook-entry notebook-entry-card ${entry.type}`}
                >
                  <div className="notebook-meta">
                    <time dateTime={entry.createdAt}>{formatTimestamp(entry.createdAt, lang)}</time>
                    <span className="notebook-type">{typeLabel(entry.type, t)}</span>
                    <span className="notebook-status-badge archived">{t('archivedLabel')}</span>
                    {entry.archivedAt ? (
                      <span title={formatTimestamp(entry.archivedAt, lang)}>
                        {t('archivedAt')} {formatTimestamp(entry.archivedAt, lang)}
                      </span>
                    ) : null}
                    {entryCategories.length
                      ? entryCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className={`notebook-category-badge filterable${
                              categoryFilter.includes(cat.id) ? ' on' : ''
                            }`}
                            style={categoryColorStyle(cat.color) as CSSProperties}
                            title={t('filterByThisCategory', { name: cat.name })}
                            aria-label={t('filterByThisCategory', { name: cat.name })}
                            onClick={(e) => {
                              e.stopPropagation()
                              setCategoryFilter([cat.id])
                            }}
                          >
                            <span className="category-dot" aria-hidden="true" />
                            {cat.name}
                          </button>
                        ))
                      : null}
                  </div>
                  {entry.title ? <h3 className="notebook-entry-title">{entry.title}</h3> : null}
                  <NoteCardImages html={entry.selectedText} attachments={entry.attachments} limit={3} />
                  <p className="notebook-entry-summary">
                    {(htmlToPlainText(entry.selectedText) || entry.selectedText).trim()}
                  </p>
                  <div className="notebook-actions notebook-entry-card-actions">
                    <button type="button" className="btn primary" onClick={() => openNoteFullScreen(entry)}>
                      {t('openNoteFull')}
                    </button>
                    <button type="button" className="btn ghost" onClick={() => moveToDustbin(entry.id)}>
                      {t('moveToDustbin')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>
        )
      ) : view === 'categories' ? (
        <section className="notebook-categories open" aria-label={t('manageCategories')}>
          <div className="notebook-composer-head">
            <h2>{t('manageCategories')}</h2>
          </div>
          <div className="notebook-category-create">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={t('categoryNamePlaceholder')}
              maxLength={40}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void createCategory()
                }
              }}
            />
            <button
              type="button"
              className="btn primary"
              disabled={!newCategoryName.trim()}
              onClick={() => void createCategory()}
            >
              {t('addCategory')}
            </button>
          </div>
          {categories.length ? (
            <ul className="notebook-category-list">
              {categories.map((cat) => (
                <li key={cat.id} style={categoryColorStyle(cat.color) as CSSProperties}>
                  <span className="notebook-category-chip">
                    <span className="category-dot" aria-hidden="true" />
                    {cat.name}
                  </span>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => onDeleteCategory(cat)}
                    aria-label={`${t('deleteCategory')}: ${cat.name}`}
                  >
                    {t('delete')}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="notebook-category-empty">{t('noCategoriesYet')}</p>
          )}
        </section>
      ) : view === 'tree' ? (
        <>
          <NoteTree
            categories={categories}
            entries={activeEntries}
            lang={lang}
            selectedNoteId={openedNoteId}
            onSelectNote={openNoteFromTree}
            t={t}
            embedded
          />

        </>
      ) : view === 'add' ? (
        <section className="notebook-composer notebook-add-panel" aria-label={t('viewAdd')}>
          <div className="notebook-composer-head">
            <div>
              <h2>{t('newNote')}</h2>
              <p className="notebook-add-lede">{t('viewAddLede')}</p>
            </div>
          </div>
          <div className="notebook-edit-form">
            <label className="notebook-field">
              <span className="notebook-field-label">{t('noteTitleLabel')}</span>
              <input
                className="notebook-title-input"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t('noteTitlePlaceholder')}
                maxLength={120}
                autoFocus
              />
            </label>
            <div className="notebook-field">
              <span className="notebook-field-label">{t('noteCategoriesLabel')}</span>
              <CategoryPicker
                categories={categories}
                selectedIds={newCategoryIds}
                onChange={setNewCategoryIds}
                t={t}
              />
            </div>
            <div className="notebook-field">
              <span className="notebook-field-label">{t('noteBodyLabel')}</span>
              <RichTextEditor
                ref={composerEditorRef}
                value={newNote}
                onChange={(html) => {
                  setNewNote(html)
                  if (composerError) setComposerError(null)
                }}
                placeholder={t('newNotePlaceholder')}
                ariaLabel={t('noteBodyLabel')}
              />
            </div>
            <NoteAttachments
              attachments={newAttachments}
              canUpload={Boolean(authUser)}
              onChange={(next) => {
                setNewAttachments(next)
                if (composerError) setComposerError(null)
              }}
            />
            {composerError ? (
              <p className="notebook-composer-error" role="alert">
                {composerError}
              </p>
            ) : null}
            <div className="notebook-actions">
              <button type="button" className="btn primary" onClick={() => void createNote()}>
                {t('createNote')}
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setNewTitle('')
                  setNewNote('')
                  setNewCategoryIds([])
                  setNewAttachments([])
                  setComposerError(null)
                  setView('notes')
                }}
              >
                {t('cancelEdit')}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
      {!editingId && (notesCount > 0 || categories.length > 0) ? (
        <section className="notebook-filter-bar" aria-label={t('filterByCategory')}>
          <div className="notebook-filter-bar-head">
            <h2>{t('filterByCategory')}</h2>
            {categoryFiltering ? (
              <button
                type="button"
                className="btn ghost"
                onClick={() => setCategoryFilter([])}
              >
                {t('clearCategoryFilter')}
              </button>
            ) : null}
          </div>
          <p className="notebook-filter-hint">{t('filterByCategoryHint')}</p>
          <div className="notebook-category-filters" role="toolbar" aria-label={t('filterByCategory')}>
            <button
              type="button"
              className={`notebook-filter-chip${!categoryFiltering ? ' on' : ''}`}
              aria-pressed={!categoryFiltering}
              onClick={() => setCategoryFilter([])}
            >
              {t('filterAllCategories')}
            </button>
            <button
              type="button"
              className={`notebook-filter-chip${
                categoryFilter.includes(UNCATEGORIZED_FILTER) ? ' on' : ''
              }`}
              aria-pressed={categoryFilter.includes(UNCATEGORIZED_FILTER)}
              onClick={() =>
                setCategoryFilter((ids) => toggleCategoryFilter(ids, UNCATEGORIZED_FILTER))
              }
            >
              {t('filterUncategorized')}
            </button>
            {categories.map((cat) => {
              const on = categoryFilter.includes(cat.id)
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`notebook-filter-chip colored${on ? ' on' : ''}`}
                  style={categoryColorStyle(cat.color) as CSSProperties}
                  aria-pressed={on}
                  onClick={() => setCategoryFilter((ids) => toggleCategoryFilter(ids, cat.id))}
                >
                  <span className="category-dot" aria-hidden="true" />
                  {cat.name}
                </button>
              )
            })}
          </div>
        </section>
      ) : null}

      {notesCount === 0 && !editingId ? (
        <div className="callout">
          <h2>{t('emptyNotebook')}</h2>
          <p>
            {t('emptyNotebookBody')}{' '}
            <Link to="/day/1">
              {t('day')}1
            </Link>
          </p>
          <div className="notebook-actions">
            <button
              type="button"
              className="btn primary"
              onClick={() => setView('add')}
            >
              {t('viewAdd')}
            </button>
          </div>
        </div>
      ) : !editingId && visibleEntries.length === 0 ? (
        <div className="callout">
          <h2>{t('searchNoResults')}</h2>
          <p>{categoryFiltering ? t('filterNoResults') : t('searchNotesPlaceholder')}</p>
          {categoryFiltering ? (
            <button type="button" className="btn ghost" onClick={() => setCategoryFilter([])}>
              {t('clearCategoryFilter')}
            </button>
          ) : null}
        </div>
      ) : (
        <ol className="notebook-timeline">
          {listEntries.map((entry) => {
            const editing = editingId === entry.id
            const entryCategories = (entry.categoryIds ?? [])
              .map((id) => categoryMap.get(id))
              .filter((c): c is NotebookCategory => Boolean(c))
            return (
              <li
                key={entry.id}
                data-entry-id={entry.id}
                className={`notebook-entry notebook-entry-card ${entry.type}${editing ? ' editing' : ''}${
                  treeFocusId === entry.id || openedNoteId === entry.id ? ' tree-focus' : ''
                }`}
              >
                <div className="notebook-meta">
                  <time dateTime={entry.createdAt}>{formatTimestamp(entry.createdAt, lang)}</time>
                  {entry.updatedAt ? (
                    <span className="notebook-edited" title={formatTimestamp(entry.updatedAt, lang)}>
                      {t('edited')}
                    </span>
                  ) : null}
                  <span className="notebook-type">{typeLabel(entry.type, t)}</span>
                  {entry.archivedAt ? (
                    <span className="notebook-status-badge archived">{t('archivedLabel')}</span>
                  ) : null}
                  {entryCategories.length
                    ? entryCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className={`notebook-category-badge filterable${
                            categoryFilter.includes(cat.id) ? ' on' : ''
                          }`}
                          style={categoryColorStyle(cat.color) as CSSProperties}
                          title={t('filterByThisCategory', { name: cat.name })}
                          aria-label={t('filterByThisCategory', { name: cat.name })}
                          onClick={(e) => {
                            e.stopPropagation()
                            filterByCategoryId(cat.id)
                          }}
                        >
                          <span className="category-dot" aria-hidden="true" />
                          {cat.name}
                        </button>
                      ))
                    : null}
                  {entry.sourceLabel && entry.type !== 'note' ? (
                    entry.sourcePath ? (
                      <Link to={entry.sourcePath}>{entry.sourceLabel}</Link>
                    ) : (
                      <span>{entry.sourceLabel}</span>
                    )
                  ) : null}
                  {entry.model ? <span className="notebook-model">{entry.model}</span> : null}
                </div>

                {editing ? (
                  <div className="notebook-edit-form">
                    <label className="notebook-field">
                      <span className="notebook-field-label">{t('noteTitleLabel')}</span>
                      <input
                        className="notebook-title-input"
                        type="text"
                        value={draftTitle}
                        onChange={(e) => {
                          setDraftTitle(e.target.value)
                          if (editError) setEditError(null)
                        }}
                        placeholder={t('noteTitlePlaceholder')}
                        maxLength={120}
                        autoFocus
                      />
                    </label>
                    <div className="notebook-field">
                      <span className="notebook-field-label">{t('noteCategoriesLabel')}</span>
                      <CategoryPicker
                        categories={categories}
                        selectedIds={draftCategoryIds}
                        onChange={(ids) => {
                          setDraftCategoryIds(ids)
                          if (editError) setEditError(null)
                        }}
                        t={t}
                      />
                    </div>
                    {entry.type === 'note' ? (
                      <div className="notebook-field">
                        <span className="notebook-field-label">{t('noteBodyLabel')}</span>
                        <RichTextEditor
                          ref={editEditorRef}
                          value={draftText}
                          onChange={(html) => {
                            setDraftText(html)
                            if (editError) setEditError(null)
                          }}
                          placeholder={t('newNotePlaceholder')}
                          minHeight="10rem"
                          ariaLabel={t('noteBodyLabel')}
                        />
                      </div>
                    ) : (
                      <label>
                        {t('selectedTextLabel')}
                        <textarea
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          rows={3}
                        />
                      </label>
                    )}
                    {entry.type === 'explanation' ? (
                      <label>
                        {t('explanationLabel')}
                        <textarea
                          value={draftExplanation}
                          onChange={(e) => setDraftExplanation(e.target.value)}
                          rows={8}
                        />
                      </label>
                    ) : null}
                    <NoteAttachments
                      attachments={draftAttachments}
                      canUpload={Boolean(authUser)}
                      onChange={(next) => {
                        setDraftAttachments(next)
                        if (editError) setEditError(null)
                      }}
                    />
                    {editError ? (
                      <p className="notebook-composer-error" role="alert">
                        {editError}
                      </p>
                    ) : null}
                    <div className="notebook-actions">
                      <button
                        type="button"
                        className="btn primary"
                        disabled={editSaving}
                        onClick={() => void saveEdit(entry)}
                      >
                        {editSaving ? t('noteSaving') : t('saveEdits')}
                      </button>
                      <button
                        type="button"
                        className="btn ghost"
                        disabled={editSaving}
                        onClick={cancelEdit}
                      >
                        {t('cancelEdit')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="notebook-entry-preview"
                      title={t('openNoteFullHint')}
                      aria-label={t('openNoteFullHint')}
                      onClick={() => openNoteFullScreen(entry)}
                    >
                      {entry.title ? (
                        <h3 className="notebook-entry-title">{entry.title}</h3>
                      ) : null}
                      <NoteCardImages
                        html={entry.selectedText}
                        attachments={entry.attachments}
                        limit={3}
                      />
                      {(() => {
                        const bodySummary = htmlToPlainText(entry.selectedText).trim()
                        const explanationSummary = (entry.explanation || '')
                          .replace(/\*\*/g, '')
                          .trim()
                        const summary = [bodySummary, explanationSummary]
                          .filter(Boolean)
                          .join('\n\n')
                        return summary ? (
                          <p className="notebook-entry-summary">{summary}</p>
                        ) : null
                      })()}
                      {(entry.attachments?.length ?? 0) > 0 ? (
                        <p className="notebook-entry-attach-count">
                          {t('attachTitle')}: {entry.attachments!.length}
                        </p>
                      ) : null}
                    </button>
                    <div className="notebook-actions notebook-entry-card-actions">
                      <button
                        type="button"
                        className="btn primary"
                        onClick={() => openNoteFullScreen(entry)}
                      >
                        {t('openNoteFull')}
                      </button>
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => moveToDustbin(entry.id)}
                      >
                        {t('moveToDustbin')}
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ol>
      )}
        </>
      )}

    </div>
  )
}
