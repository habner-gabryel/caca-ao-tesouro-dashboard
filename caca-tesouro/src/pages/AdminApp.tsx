import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { getDoc, doc } from 'firebase/firestore'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, db } from '../firebase'
import { useAdminData } from '../hooks/useAdminData'
import { AdminLayout } from '../components/AdminLayout'
import { Button } from '../components/ui/Button'
import { AdminDashboardPage } from './AdminDashboardPage'
import { AdminQrPage } from './AdminQrPage'
import { PrintQrPage } from './PrintQrPage'

type AuthStatus = 'checking' | 'unauthenticated' | 'authorized' | 'forbidden' | 'error'

export function AdminApp() {
  const [status, setStatus] = useState<AuthStatus>('checking')
  const [adminUid, setAdminUid] = useState('')
  const [authError, setAuthError] = useState('')
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    const authClient = auth
    const firestore = db
    if (!authClient || !firestore) return

    let active = true
    let verification = 0
    const unsubscribe = onAuthStateChanged(
      authClient,
      async (user) => {
        const currentVerification = ++verification
        if (!user) {
          setAdminUid('')
          setStatus('unauthenticated')
          return
        }

        setStatus('checking')
        try {
          const adminDocument = await getDoc(doc(firestore, 'admins', user.uid))
          if (!active || currentVerification !== verification) return
          if (adminDocument.exists()) {
            setAdminUid(user.uid)
            setStatus('authorized')
          } else {
            setAdminUid('')
            setStatus('forbidden')
          }
        } catch (error) {
          if (!active || currentVerification !== verification) return
          setAdminUid('')
          setAuthError(error instanceof Error ? error.message : 'Falha ao verificar autorização.')
          setStatus('error')
        }
      },
      (error) => {
        if (!active) return
        setAuthError(error.message)
        setStatus('error')
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const adminData = useAdminData(status === 'authorized', adminUid)

  const handleUnauthorizedSignOut = async () => {
    if (!auth) return
    setLogoutError('')
    try {
      await signOut(auth)
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Falha ao encerrar sessão.')
    }
  }

  if (!auth || !db) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="error-text text-center" role="alert">
          Firebase não está configurado. Configure as variáveis VITE_FIREBASE_* para acessar o painel.
        </p>
      </main>
    )
  }

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center font-medium text-slate-500">
        Verificando acesso...
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace />
  }

  if (status === 'forbidden' || status === 'error') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <p className="error-text text-center" role="alert">
          {status === 'forbidden'
            ? 'Este usuário não tem autorização para acessar o painel.'
            : `Não foi possível verificar a autorização: ${authError}`}
        </p>
        {status === 'forbidden' && (
          <Button variant="outline" onClick={handleUnauthorizedSignOut}>
            Sair
          </Button>
        )}
        {logoutError && <p className="error-text text-center" role="alert">{logoutError}</p>}
      </main>
    )
  }

  return (
    <AdminLayout>
      {adminData.loading ? (
        <div className="flex min-h-64 items-center justify-center font-medium text-slate-500">
          Carregando dados...
        </div>
      ) : adminData.error ? (
        <p className="error-text" role="alert">{adminData.error}</p>
      ) : (
        <Routes>
          <Route
            index
            element={
              <AdminDashboardPage
                qrPublic={adminData.qrCodes}
                accesses={adminData.accesses}
                teams={adminData.teams}
              />
            }
          />
          <Route
            path="qrcodes"
            element={<AdminQrPage qrCodes={adminData.qrCodes} />}
          />
          <Route path="qrcodes/print" element={<PrintQrPage qrPublic={adminData.qrCodes} />} />
        </Routes>
      )}
    </AdminLayout>
  )
}
