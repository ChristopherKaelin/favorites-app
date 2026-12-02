import { useState } from 'react'
import { supabase, setAuthPersistence } from '../lib/supabase'
import { trackDemoClick } from '../lib/publicClickTracking'
import { beginDemoReset } from '../lib/demoReset'

const DEMO_EMAIL = 'demo@christopherkaelin.com'
const DEMO_PASSWORD = 'D3mo@Chr1sKa3l1n'

export function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  async function signIn(signInEmail: string, signInPassword: string) {
    setError(null)
    setLoading(true)

    setAuthPersistence(signInEmail !== DEMO_EMAIL)

    // Must start before sign-in: UserFavorites can mount before it returns.
    const finishReset =
      signInEmail.toLowerCase() === DEMO_EMAIL ? beginDemoReset() : null
    let resetMessage: string | null = null

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: signInEmail,
        password: signInPassword,
      })

      if (error) {
        setError(error.message)
        return
      }

      if (data.user?.email === DEMO_EMAIL) {
        const { error: resetError } = await supabase.rpc('reset_demo_data')
        if (resetError) {
          resetMessage = `Signed in, but couldn't reset demo data: ${resetError.message}`
        }
      }
    } finally {
      // Always release the wait, or the favorites page would load forever.
      finishReset?.(resetMessage)
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    await signIn(email, password)
  }

  const handleTryDemo = async () => {
    trackDemoClick()
    await signIn(DEMO_EMAIL, DEMO_PASSWORD)
  }

  return (
    <div>
      <div className="signin-actions">
        <button type="button" onClick={handleTryDemo} disabled={loading}>
          {loading ? 'Loading...' : 'Try Demo'}
        </button>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          disabled={loading}
        >
          Enter App
        </button>
      </div>

      {showForm && (
        <form className="signin-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Login EMail"
              aria-label="Enter login email id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Password"
              aria-label="Enter login password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>
      )}
    </div>
  )
}
