
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import StatusMessage from '../components/StatusMessage.jsx'

function Register({ onLogin }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus(null)

    if (form.password !== form.confirmPassword) {
      setStatus({
        type: 'error',
        message: 'Passwords do not match.'
      })
      return
    }

    if (form.password.length < 8) {
      setStatus({
        type: 'error',
        message: 'Password must be at least 8 characters.'
      })
      return
    }

    setLoading(true)

    try {
      const data = await api.post('/auth/register', form)

      onLogin(data.user)

      setStatus({
        type: 'success',
        message: 'Registration successful.'
      })

      navigate('/students')

    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Register</h1>

        <p>Create an account to access campus records.</p>

        <StatusMessage
          type={status?.type}
          message={status?.message}
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Name</label>
          <input
            id="register-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
          />

          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            required
            minLength="8"
            value={form.password}
            onChange={handleChange}
          />

          <label htmlFor="register-confirm-password">
            Confirm Password
          </label>

          <input
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            required
            minLength="8"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  )
}

export default Register
