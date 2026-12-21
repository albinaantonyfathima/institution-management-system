import { useEffect, useState } from 'react'

function initialValues(fields, record) {
  return fields.reduce((values, field) => {
    if (field.type === 'checkbox') {
      values[field.name] = record?.[field.name] ?? false
    } else if (field.type === 'date' && record?.[field.name]) {
      values[field.name] = String(record[field.name]).slice(0, 10)
    } else if (field.name === 'courses' && Array.isArray(record?.courses)) {
      values[field.name] = record.courses.join(', ')
    } else {
      values[field.name] =
        record?.[field.name] !== undefined && record?.[field.name] !== null
          ? String(record[field.name])
          : ''
    }
    return values
  }, {})
}

function DynamicForm({ fields, initialRecord, submitLabel, loading, onSubmit }) {
  const [values, setValues] = useState(() => initialValues(fields, initialRecord))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setValues(initialValues(fields, initialRecord))
    setErrors({})
  }, [fields, initialRecord])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setValues((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    fields.forEach((field) => {
      if (field.required && (values[field.name] === '' || values[field.name] === undefined)) {
        nextErrors[field.name] = `${field.label} is required`
      }
      if (field.type === 'email' && values[field.name]) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[field.name])) {
          nextErrors[field.name] = 'Enter a valid email address'
        }
      }
      if (field.type === 'number' && values[field.name] !== '') {
        const number = Number(values[field.name])
        if (!Number.isFinite(number)) {
          nextErrors[field.name] = 'Enter a valid number'
        } else if (field.min !== undefined && number < field.min) {
          nextErrors[field.name] = `Minimum value is ${field.min}`
        } else if (field.max !== undefined && number > field.max) {
          nextErrors[field.name] = `Maximum value is ${field.max}`
        }
      }
    })
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return

    const payload = {}
    fields.forEach((field) => {
      const value = values[field.name]
      if (field.type === 'checkbox') {
        payload[field.name] = Boolean(value)
      } else if (field.type === 'number') {
        if (value !== '') payload[field.name] = Number(value)
      } else if (field.name === 'courses') {
        payload[field.name] = String(value)
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      } else if (value !== '') {
        payload[field.name] = value
      }
    })

    onSubmit(payload)
  }

  return (
    <form className="dynamic-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {fields.map((field) => (
          <div className={`form-field ${field.type === 'textarea' ? 'form-field-wide' : ''}`} key={field.name}>
            {field.type === 'checkbox' ? (
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  name={field.name}
                  checked={Boolean(values[field.name])}
                  onChange={handleChange}
                />
                <span>{field.label}</span>
              </label>
            ) : (
              <>
                <label htmlFor={field.name}>
                  {field.label}
                  {field.required && <span className="required-mark"> *</span>}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    id={field.name}
                    name={field.name}
                    value={values[field.name] ?? ''}
                    onChange={handleChange}
                    placeholder={field.placeholder || ''}
                    required={field.required}
                    rows="3"
                  />
                ) : field.type === 'select' ? (
                  <select
                    id={field.name}
                    name={field.name}
                    value={values[field.name] ?? ''}
                    onChange={handleChange}
                    required={field.required}
                  >
                    <option value="">Select {field.label}</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={values[field.name] ?? ''}
                    onChange={handleChange}
                    placeholder={field.placeholder || ''}
                    required={field.required}
                    min={field.min}
                    max={field.max}
                  />
                )}
                {errors[field.name] && <span className="field-error">{errors[field.name]}</span>}
              </>
            )}
          </div>
        ))}
      </div>
      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}

export default DynamicForm
