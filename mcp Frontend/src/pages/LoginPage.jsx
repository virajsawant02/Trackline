import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { apiFetch } from '../utils/api'
import { saveAuth } from '../utils/auth'
import './LoginPage.css'

function LoginPage() {
  const [isSignup, setIsSignup] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleAuthed = (data) => {
    saveAuth(data.token, data.user)
    navigate('/chat')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login'
      const payload = isSignup
        ? form
        : { email: form.email, password: form.password }
      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      handleAuthed(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('')
    setIsLoading(true)
    try {
      const data = await apiFetch('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential: credentialResponse.credential }),
      })
      handleAuthed(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="login-page">
      <div className="container login-page__inner">
        <div className="login-panel">
          <span className="eyebrow">
            {isSignup ? 'Create account' : 'Sign in'}
          </span>
          <h1 className="login-panel__title">
            {isSignup ? 'Join TrackLine' : 'Welcome back'}
          </h1>
          <p className="login-panel__subtitle">
            {isSignup
              ? 'Set up access to the tracking assistant.'
              : 'Sign in to track your orders.'}
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="login-field">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                />
              </div>
            )}

            <div className="login-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="login-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            {error && <p className="login-error">{error}</p>}

            <button type="submit" className="btn btn--primary login-submit" disabled={isLoading}>
              {isLoading ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <div className="login-divider">
            <span>or</span>
          </div>

          <div className="login-google">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google sign-in failed.')}
              theme="filled_black"
              shape="pill"
              width="320"
            />
          </div>

          <p className="login-toggle" onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <span>{isSignup ? 'Sign in' : 'Create one'}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

export default LoginPage