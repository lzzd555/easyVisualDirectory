import React, { useState, useEffect } from 'react'
import { getFileContent } from '../services/api'
import './FileContentViewer.css'

const FileContentViewer = ({ selectedPath }) => {
  const [fileContent, setFileContent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (selectedPath) {
      loadFileContent(selectedPath)
    } else {
      setFileContent(null)
      setError(null)
    }
  }, [selectedPath])

  const loadFileContent = async (path) => {
    try {
      setLoading(true)
      setError(null)
      const data = await getFileContent(path)
      setFileContent(data)
    } catch (err) {
      setError(err.message || '加载文件内容失败')
    } finally {
      setLoading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN')
  }

  if (!selectedPath) {
    return (
      <div className="file-content-viewer">
        <div className="file-content-empty">
          <div className="empty-icon">📄</div>
          <p>请选择一个文件查看内容</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="file-content-viewer">
        <div className="file-content-loading">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="file-content-viewer">
        <div className="file-content-error">
          <div className="error-icon">❌</div>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!fileContent) {
    return (
      <div className="file-content-viewer">
        <div className="file-content-empty">
          <p>无法加载文件内容</p>
        </div>
      </div>
    )
  }

  return (
    <div className="file-content-viewer">
      <div className="file-content-header">
        <h2 className="file-title">{fileContent.name}</h2>
        <div className="file-info">
          <span className="info-item">
            <span className="info-label">路径:</span>
            <span className="info-value">{fileContent.path}</span>
          </span>
          <span className="info-item">
            <span className="info-label">大小:</span>
            <span className="info-value">{formatFileSize(fileContent.size)}</span>
          </span>
          <span className="info-item">
            <span className="info-label">修改时间:</span>
            <span className="info-value">{formatDate(fileContent.modified_time)}</span>
          </span>
          <span className="info-item">
            <span className="info-label">类型:</span>
            <span className={`info-value file-type ${fileContent.is_binary ? 'binary' : 'text'}`}>
              {fileContent.is_binary ? '二进制文件' : '文本文件'}
            </span>
          </span>
        </div>
      </div>

      <div className="file-content-body">
        {fileContent.is_binary ? (
          <div className="binary-content">
            <div className="binary-warning">
              <span className="warning-icon">⚠️</span>
              <p>这是一个二进制文件，无法直接显示内容</p>
              <p className="binary-hint">文件大小: {formatFileSize(fileContent.size)}</p>
            </div>
          </div>
        ) : (
          <div className="text-content">
            <pre className="file-content-text">{fileContent.content}</pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default FileContentViewer
