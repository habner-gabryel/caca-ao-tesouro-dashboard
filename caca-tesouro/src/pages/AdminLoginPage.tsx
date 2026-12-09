import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!auth) {
      setError('Firebase não está configurado. Configure as variáveis VITE_FIREBASE_*.')
      return
    }

    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate('/admin', { replace: true })
    } catch (loginError) {
      const details = loginError instanceof Error ? ` ${loginError.message}` : ''
      setError(`Não foi possível entrar.${details}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center page p-6 bg-slate-50">
      <Card padding="lg" className="w-full max-w-110">
        <p className="section-kicker mb-3 text-indigo-600">Painel administrativo</p>
        <h1 className="heading my-8 max-lg:my-5 max-lg:text-4xl text-3xl font-bold text-slate-900">
          Entrar
        </h1>
        {!auth && (
          <p className="error-text mb-4" role="alert">
            Firebase não está configurado. Configure as variáveis VITE_FIREBASE_*.
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="E-mail"
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <Input
            label="Senha"
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <Button type="submit" fullWidth size="lg" className="mt-2" disabled={!auth || loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        {error && <p className="error-text text-center mt-4" role="alert">{error}</p>}
      </Card>
    </main>
  )
}