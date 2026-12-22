import { useEffect, useState } from 'react'
import DynamicForm from './DynamicForm.jsx'
import StatusMessage from './StatusMessage.jsx'
import { api } from '../services/api.js'

function formatValue(fieldName, value) {
  if (value === undefined || value === null || value === '') return '-'
  if (fieldName === 'dob' || fieldName === 'joiningDate') {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) return date.toLocaleDateString()
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

function RecordManager({ title, subtitle, endpoint, fields, displayFields, resumeColumn, resumeRenderer }) {
  const [records, setRecords] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)
  const [editing, setEditing] = useState(null)

  const loadRecords = async () => {
    setLoadingList(true)
    try {
      const data = await api.get(endpoint)
      setRecords(Array.isArray(data) ? data : [])
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [endpoint])

  const handleSubmit = async (payload) => {
    setSaving(true)
    setStatus(null)
    try {
      if (editing) {
        await api.put(`${endpoint}/${editing._id}`, payload)
        setStatus({ type: 'success', message: 'Record updated successfully.' })
      } else {
        await api.post(endpoint, payload)
        setStatus({ type: 'success', message: 'Record created successfully.' })
      }
      setEditing(null)
      await loadRecords()
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    const recordType = title.replace(' Records', '').toLowerCase()
    if (!window.confirm(`Delete this ${recordType} record?`)) return
    setStatus(null)
    try {
      await api.delete(`${endpoint}/${record._id}`)
      setStatus({ type: 'success', message: 'Record deleted successfully.' })
      await loadRecords()
      if (editing?._id === record._id) setEditing(null)
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    }
  }

  return (
    <div className="manager-layout">
      <section className="page-card form-card">
        <div className="page-heading">
          <div>
            <h1>{editing ? `Edit ${title.replace(' Records', '')}` : title}</h1>
            <p>{editing ? 'Update the selected record fields' : subtitle}</p>
          </div>
          {editing && (
            <button className="text-button" type="button" onClick={() => setEditing(null)}>
              Cancel edit
            </button>
          )}
        </div>
        <StatusMessage type={status?.type} message={status?.message} />
        <DynamicForm
          fields={fields}
          initialRecord={editing}
          submitLabel={editing ? 'Update Record' : 'Save Record'}
          loading={saving}
          onSubmit={handleSubmit}
        />
      </section>

      <section className="page-card records-card">
        <div className="page-heading">
          <div>
            <h2>Saved Records</h2>
            <p>{loadingList ? 'Loading...' : `${records.length} record(s) found`}</p>
          </div>
          <button className="secondary-button" type="button" onClick={loadRecords}>
            Refresh
          </button>
        </div>

        {loadingList ? (
          <div className="loading-state">Loading records...</div>
        ) : records.length === 0 ? (
          <div className="empty-state">No records have been added yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {displayFields.map((fieldName) => {
                    const field = fields.find((item) => item.name === fieldName)
                    return <th key={fieldName}>{field?.label || fieldName}</th>
                  })}
                  <th>Actions</th>
                  {resumeColumn && <th>Resume</th>}
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    {displayFields.map((fieldName) => (
                      <td key={fieldName}>{formatValue(fieldName, record[fieldName])}</td>
                    ))}
                    <td>
                      <div className="table-actions">
                        <button type="button" className="edit-button" onClick={() => setEditing(record)}>
                          Edit
                        </button>
                        <button type="button" className="delete-button" onClick={() => handleDelete(record)}>
                          Delete
                        </button>
                      </div>
                    </td>
                    {resumeColumn && <td>{resumeRenderer(record)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default RecordManager
