import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { uploadFile } from '../services/api'
import UploadQueue from './UploadQueue'
import './FileUploader.css'

const FileUploader = ({ currentPath, onUploadSuccess }) => {
  const [uploadQueue, setUploadQueue] = useState([])
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return

    // 添加文件到上传队列
    const newQueueItems = acceptedFiles.map((file) => ({
      file,
      status: 'pending',
      progress: 0,
      error: null,
    }))
    setUploadQueue((prev) => [...prev, ...newQueueItems])

    // 开始上传
    await uploadFiles(newQueueItems)
  }, [currentPath])

  const uploadFiles = async (items) => {
    setUploading(true)

    for (let i = 0; i < items.length; i++) {
      const item = items[i]

      try {
        // 更新状态为上传中
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.file === item.file
              ? { ...q, status: 'uploading', progress: 0 }
              : q
          )
        )

        // 模拟进度（因为fetch/xhr的progress事件比较复杂）
        const progressInterval = setInterval(() => {
          setUploadQueue((prev) =>
            prev.map((q) =>
              q.file === item.file && q.progress < 90
                ? { ...q, progress: q.progress + 10 }
                : q
            )
          )
        }, 200)

        // 上传文件
        await uploadFile(item.file, currentPath)

        clearInterval(progressInterval)

        // 更新状态为成功
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.file === item.file
              ? { ...q, status: 'success', progress: 100 }
              : q
          )
        )
      } catch (error) {
        // 更新状态为失败
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.file === item.file
              ? { ...q, status: 'error', error: error.message }
              : q
          )
        )
      }
    }

    setUploading(false)
    onUploadSuccess()

    // 3秒后清除成功的上传记录
    setTimeout(() => {
      setUploadQueue((prev) =>
        prev.filter((item) => item.status !== 'success')
      )
    }, 3000)
  }

  const retryUpload = (item) => {
    // 从队列中移除，然后重新添加
    setUploadQueue((prev) =>
      prev.filter((q) => q.file !== item.file)
    )
    uploadFiles([item])
  }

  const removeItem = (item) => {
    setUploadQueue((prev) => prev.filter((q) => q.file !== item.file))
  }

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      multiple: true,
      disabled: uploading,
    })

  return (
    <div className="file-uploader">
      <div className="upload-info">
        <h2>上传文件</h2>
        <p className="current-path">
          当前路径: <span>{currentPath || '/'}</span>
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''} ${
          isDragReject ? 'reject' : ''
        } ${uploading ? 'disabled' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="dropzone-content">
          {isDragActive ? (
            <p>📥 释放文件以上传</p>
          ) : isDragReject ? (
            <p>❌ 不支持的文件类型</p>
          ) : (
            <p>
              📤 拖拽文件到此处，或点击选择文件
            </p>
          )}
          <p className="dropzone-hint">
            支持批量上传多个文件
          </p>
        </div>
      </div>

      {uploadQueue.length > 0 && (
        <UploadQueue
          queue={uploadQueue}
          onRetry={retryUpload}
          onRemove={removeItem}
        />
      )}
    </div>
  )
}

export default FileUploader
