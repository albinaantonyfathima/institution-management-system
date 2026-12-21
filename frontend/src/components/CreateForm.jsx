import { useState } from 'react'
import DynamicForm from './DynamicForm.jsx'
import StatusMessage from './StatusMessage.jsx'
import { api } from '../services/api.js'

function CreateForm({ title, subtitle, endpoint, fields, successMessage }) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [formKey, setFormKey] = useState(0)

  const handleSubmit = async (payload) => {
    setLoading(true)
    setStatus(null)
    try {
      await api.post(endpoint, payload)
      setStatus({ type: 'success', message: successMessage })
      setFormKey((key) => key + 1)
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-card">
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <StatusMessage type={status?.type} message={status?.message} />
      <DynamicForm
        key={formKey}
        fields={fields}
        submitLabel="Save Record"
        loading={loading}
        onSubmit={handleSubmit}
      />
    </section>
  )
}

export default CreateForm
