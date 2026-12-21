import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import StatusMessage from '../components/StatusMessage.jsx'

function Login({ onLogin }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setStatus(null)
    try {
      const data = await api.post('/auth/login', form)
      onLogin(data.user)
      setStatus({ type: 'success', message: 'Login successful.' })
      navigate('/students')
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Login</h1>
        <p>Sign in to manage campus records.</p>
        <StatusMessage type={status?.type} message={status?.message} />
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" name="email" type="email" required value={form.email} onChange={handleChange} />

          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" required value={form.password} onChange={handleChange} />

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <p className="auth-link">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}

export default Login
