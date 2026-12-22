import { useEffect, useState } from 'react'
import { API_BASE_URL, api } from '../services/api.js'
import StatusMessage from './StatusMessage.jsx'

const MAX_RESUME_SIZE = 5 * 1024 * 1024

function ResumeUpload({ student, user }) {
  const [resume, setResume] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  const isCurrentStudent =
    Boolean(user?.email && student?.email) &&
    user.email.trim().toLowerCase() === student.email.trim().toLowerCase()

  useEffect(() => {
    if (!isCurrentStudent) return

    api.get('/resume/me')
      .then((data) => setResume(data.resume))
      .catch((error) => {
        if (!error.message.includes('No student profile')) {
          setStatus({ type: 'error', message: error.message })
        }
      })
  }, [isCurrentStudent])

  if (!isCurrentStudent) {
    return <span className="resume-not-owned">Available to account owner</span>
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null
    setStatus(null)

    if (!file) {
      setSelectedFile(null)
      return
    }
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
      setSelectedFile(null)
      event.target.value = ''
      setStatus({ type: 'error', message: 'Only PDF resume files are allowed.' })
      return
    }
    if (file.size > MAX_RESUME_SIZE) {
      setSelectedFile(null)
      event.target.value = ''
      setStatus({ type: 'error', message: 'Resume file size must be 5 MB or less.' })
      return
    }

    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setStatus({ type: 'error', message: 'Select a PDF resume first.' })
      return
    }

    const formData = new FormData()
    formData.append('resume', selectedFile)
    setLoading(true)
    setStatus(null)
    try {
      const data = await api.upload('/resume/me', formData)
      setResume(data.resume)
      setSelectedFile(null)
      setStatus({ type: 'success', message: 'Resume uploaded successfully.' })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    setStatus(null)
    try {
      await api.delete('/resume/me')
      setResume(null)
      setSelectedFile(null)
      setStatus({ type: 'success', message: 'Resume deleted successfully.' })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  const viewUrl = `${API_BASE_URL}/resume/${student._id}/view`
  const downloadUrl = `${API_BASE_URL}/resume/${student._id}/download`

  return (
    <div className="resume-upload">
      <StatusMessage type={status?.type} message={status?.message} />
      {resume?.fileName ? (
        <div className="resume-status">
          <strong>Uploaded</strong>
          <span>{resume.originalName}</span>
          <div className="resume-actions">
            <a href={viewUrl} target="_blank" rel="noreferrer">View</a>
            <a href={downloadUrl}>Download</a>
            <button type="button" className="delete-button" onClick={handleDelete} disabled={loading}>
              Delete
            </button>
          </div>
        </div>
      ) : (
        <span className="resume-empty">No resume uploaded</span>
      )}

      <label className="resume-file-label">
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          disabled={loading}
        />
      </label>
      {selectedFile && <span className="selected-file-name">{selectedFile.name}</span>}
      <button type="button" className="primary-button resume-upload-button" onClick={handleUpload} disabled={loading || !selectedFile}>
        {loading ? 'Uploading...' : resume?.fileName ? 'Replace Resume' : 'Upload Resume'}
      </button>
    </div>
  )
}

export default ResumeUpload
