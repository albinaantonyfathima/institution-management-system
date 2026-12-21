function StatusMessage({ type = 'info', message }) {
  if (!message) return null

  return (
    <div className={`status-message ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  )
}

export default StatusMessage
