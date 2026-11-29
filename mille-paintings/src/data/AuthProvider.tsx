import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getSession,
  loadAccountLibrary,
  saveAccountLibrary,
  signInLocal,
  signOutLocal,
  signUpLocal,
  type SessionUser,
} from '../lib/auth/accounts'
import { isCloudSyncEnabled, pullCloudLibrary, pushCloudLibrary } from '../lib/auth/cloud'
import {
  exportLibrarySnapshot,
  importLibrarySnapshot,
  migrateGuestLibraryIfEmpty,
  pickRicherLibrary,
  setActiveStorageUserId,
} from '../lib/storage'

type AuthCtx = {
  user: SessionUser | null
  ready: boolean
  cloudEnabled: boolean
  syncing: boolean
  signUp: (email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  persistLibrary: () => Promise<void>
}

const AuthContext = createContext<AuthCtx | null>(null)

function notifyLibraryRestored() {
  window.dispatchEvent(new CustomEvent('mille:library-restored'))
  window.dispatchEvent(new CustomEvent('mille:auth-changed'))
}

function backupActiveLibrary(userId: string) {
  saveAccountLibrary(userId, exportLibrarySnapshot())
}

/**
 * Switch storage namespace to this user and restore collection, prefs,
 * viewed history, and discoveries from account (+ optional cloud).
 */
async function activateUser(user: SessionUser | null) {
  setActiveStorageUserId(user?.id ?? null)
  if (!user) return

  // 1) Account-embedded snapshot (survives namespace quirks / older builds).
  const accountLib = loadAccountLibrary(user.id)
  const namespaced = exportLibrarySnapshot()
  const bestLocal = pickRicherLibrary(accountLib, namespaced)
  if (bestLocal) importLibrarySnapshot(bestLocal)

  // 2) First-time accounts: adopt guest browsing so signup/signin isn't empty.
  migrateGuestLibraryIfEmpty()

  // 3) Optional cloud sync — prefer richer/newer remote or push local.
  if (isCloudSyncEnabled()) {
    try {
      const remote = await pullCloudLibrary(user.id)
      const local = exportLibrarySnapshot()
      const winner = pickRicherLibrary(remote, local)
      if (winner && winner === remote) {
        importLibrarySnapshot(remote!)
      } else if (remote) {
        await pushCloudLibrary(user.id, local)
      } else {
        await pushCloudLibrary(user.id, local)
      }
    } catch {
      // Offline / misconfigured cloud — keep local user library.
    }
  }

  // 4) Always write the resolved library back onto the account record.
  backupActiveLibrary(user.id)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [ready, setReady] = useState(false)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const session = getSession()
      if (session) {
        await activateUser(session)
        if (!cancelled) setUser(session)
      } else {
        setActiveStorageUserId(null)
      }
      if (!cancelled) setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const persistLibrary = useCallback(async () => {
    if (!user) return
    backupActiveLibrary(user.id)
    if (!isCloudSyncEnabled()) return
    setSyncing(true)
    try {
      await pushCloudLibrary(user.id, exportLibrarySnapshot())
    } finally {
      setSyncing(false)
    }
  }, [user])

  const signUp = useCallback(async (email: string, password: string) => {
    setSyncing(true)
    try {
      const session = await signUpLocal(email, password)
      await activateUser(session)
      setUser(session)
      notifyLibraryRestored()
    } finally {
      setSyncing(false)
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    setSyncing(true)
    try {
      const session = await signInLocal(email, password)
      await activateUser(session)
      setUser(session)
      notifyLibraryRestored()
    } finally {
      setSyncing(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    if (user) {
      backupActiveLibrary(user.id)
      if (isCloudSyncEnabled()) {
        try {
          await pushCloudLibrary(user.id, exportLibrarySnapshot())
        } catch {
          /* keep going */
        }
      }
    }
    signOutLocal()
    setActiveStorageUserId(null)
    setUser(null)
    window.dispatchEvent(new CustomEvent('mille:auth-changed'))
  }, [user])

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      ready,
      cloudEnabled: isCloudSyncEnabled(),
      syncing,
      signUp,
      signIn,
      signOut,
      persistLibrary,
    }),
    [user, ready, syncing, signUp, signIn, signOut, persistLibrary],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth requires AuthProvider')
  return ctx
}
