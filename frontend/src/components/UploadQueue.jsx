import React from 'react'
import './FileUploader.css'

const UploadQueue = ({ queue, onRetry, onRemove }) => {
  if (queue.length === 0) return null

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return '⏳'
      case 'uploading':
        return '📤'
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      default:
        return ''
    }
  }

  return (
    <div className="upload-queue">
      <h3>上传队列 ({queue.length})</h3>
      <div className="queue-list">
        {queue.map((item, index) => (
          <div key={index} className={`queue-item ${item.status}`}>
            <div className="queue-item-info">
              <span className="status-icon">{getStatusIcon(item.status)}</span>
              <div className="file-info">
                <div className="file-name">{item.file.name}</div>
                <div className="file-meta">
                  <span className="file-size">
                    {formatFileSize(item.file.size)}
                  </span>
                  {item.error && (
                    <span className="error-message">{item.error}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="queue-item-actions">
              {item.status === 'uploading' && (
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${item.progress}%` }}
                  />
                  <span className="progress-text">{item.progress}%</span>
                </div>
              )}
              {item.status === 'error' && (
                <button
                  className="retry-btn"
                  onClick={() => onRetry(item)}
                >
                  重试
                </button>
              )}
              <button
                className="remove-btn"
                onClick={() => onRemove(item)}
                disabled={item.status === 'uploading'}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UploadQueue
