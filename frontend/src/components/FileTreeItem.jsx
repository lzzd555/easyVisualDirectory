import React, { useState, useRef } from 'react'
import { createFolder, deleteItem, moveItem, uploadFile } from '../services/api'

const FileTreeItem = ({ item, selectedPath, onSelect, onRefresh, level }) => {
  const [expanded, setExpanded] = useState(level === 0)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [dragOverType, setDragOverType] = useState(null) // 'file' or 'folder'

  const itemRef = useRef(null)

  const isSelected = item.path === selectedPath
  const paddingLeft = level * 20 + 8

  const handleToggle = (e) => {
    e.stopPropagation()
    if (item.is_folder) {
      setExpanded(!expanded)
    }
  }

  const handleSelect = (e) => {
    e.stopPropagation()
    onSelect(item.path)
  }

  const handleNewFolder = (e) => {
    e.stopPropagation()
    setShowNewFolder(true)
  }

  const handleDelete = async (e) => {
    e.stopPropagation()
    if (confirm(`确定要删除 "${item.name}" 吗？`)) {
      try {
        await deleteItem(item.path)
        onRefresh()
      } catch (err) {
        alert('删除失败: ' + err.message)
      }
    }
  }

  const handleCreateFolder = async (e) => {
    e.stopPropagation()
    if (!newFolderName.trim()) return

    try {
      await createFolder(newFolderName, item.path)
      setShowNewFolder(false)
      setNewFolderName('')
      setExpanded(true)
      onRefresh()
    } catch (err) {
      alert('创建文件夹失败: ' + err.message)
    }
  }

  // 拖拽开始
  const handleDragStart = (e) => {
    e.stopPropagation()
    setIsDragging(true)
    // 传递拖拽项的数据
    e.dataTransfer.setData('application/json', JSON.stringify({
      path: item.path,
      name: item.name,
      isFolder: item.is_folder
    }))
    e.dataTransfer.effectAllowed = 'move'
    // 添加拖拽样式
    if (itemRef.current) {
      itemRef.current.classList.add('dragging')
    }
  }

  // 拖拽结束
  const handleDragEnd = (e) => {
    e.stopPropagation()
    setIsDragging(false)
    setIsDragOver(false)
    setDragOverType(null)
    if (itemRef.current) {
      itemRef.current.classList.remove('dragging')
    }
  }

  // 拖拽进入
  const handleDragEnter = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (item.is_folder && !isDragging) {
      setIsDragOver(true)
    }
  }

  // 拖拽离开
  const handleDragLeave = (e) => {
    e.stopPropagation()
    e.preventDefault()
    // 只在真正离开元素时移除高亮
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOver(false)
      setDragOverType(null)
    }
  }

  // 拖拽悬停
  const handleDragOver = (e) => {
    e.stopPropagation()
    e.preventDefault()

    // 检查拖拽的是外部文件还是内部文件/文件夹
    if (e.dataTransfer.types.includes('Files')) {
      setDragOverType('file')
    } else if (e.dataTransfer.types.includes('application/json')) {
      setDragOverType('folder')
    }

    if (item.is_folder) {
      e.dataTransfer.dropEffect = dragOverType === 'file' ? 'copy' : 'move'
    }
  }

  // 放置
  const handleDrop = async (e) => {
    e.stopPropagation()
    e.preventDefault()

    setIsDragOver(false)
    setDragOverType(null)

    if (!item.is_folder) {
      return // 只能放置到文件夹中
    }

    try {
      // 处理外部文件拖拽上传
      if (dragOverType === 'file' && e.dataTransfer.files.length > 0) {
        const files = Array.from(e.dataTransfer.files)
        for (const file of files) {
          await uploadFile(file, item.path)
        }
        onRefresh()
        alert(`成功上传 ${files.length} 个文件到 "${item.name}"`)
        return
      }

      // 处理内部文件/文件夹移动
      if (dragOverType === 'folder') {
        const data = JSON.parse(e.dataTransfer.getData('application/json'))
        if (data.path === item.path) {
          return // 不能移动到自己
        }

        // 检查是否是父文件夹移动到子文件夹（防止无限循环）
        if (data.isFolder && item.path.startsWith(data.path + '/')) {
          alert('不能将文件夹移动到其子文件夹中')
          return
        }

        await moveItem(data.path, item.path)
        onRefresh()
      }
    } catch (err) {
      alert('操作失败: ' + err.message)
    }
  }

  const getFileIcon = () => {
    if (item.is_folder) {
      return expanded ? '📂' : '📁'
    }
    const ext = item.name.split('.').pop().toLowerCase()
    switch (ext) {
      case 'pdf': return '📕'
      case 'doc':
      case 'docx': return '📘'
      case 'xls':
      case 'xlsx': return '📗'
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return '🖼️'
      case 'mp3':
      case 'wav': return '🎵'
      case 'mp4':
      case 'avi': return '🎬'
      case 'zip':
      case 'rar': return '📦'
      default: return '📄'
    }
  }

  return (
    <div className="file-tree-item" ref={itemRef}>
      <div
        className={`file-tree-item-content ${isSelected ? 'selected' : ''} ${
          isDragOver ? 'drag-over' : ''
        } ${isDragging ? 'dragging' : ''}`}
        style={{ paddingLeft: `${paddingLeft}px` }}
        onClick={handleSelect}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {item.is_folder && (
          <span
            className={`toggle-icon ${expanded ? 'expanded' : ''}`}
            onClick={handleToggle}
          >
            ▶
          </span>
        )}
        <span className="file-icon">{getFileIcon()}</span>
        <span className="file-name">{item.name}</span>

        {/* 拖拽上传提示 */}
        {isDragOver && dragOverType === 'file' && (
          <span className="drag-hint">📥 拖放上传</span>
        )}
        {isDragOver && dragOverType === 'folder' && (
          <span className="drag-hint">📦 拖放移动</span>
        )}

        {item.is_folder && (
          <span className="folder-actions">
            <button
              className="icon-btn"
              onClick={handleNewFolder}
              title="新建文件夹"
            >
              ➕
            </button>
          </span>
        )}
        <span className="file-actions">
          {!item.protected && (
            <button
              className="icon-btn delete-btn"
              onClick={handleDelete}
              title="删除"
            >
              🗑️
            </button>
          )}
        </span>
      </div>

      {showNewFolder && (
        <div
          className="new-folder-input"
          style={{ paddingLeft: `${paddingLeft + 28}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="文件夹名称"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleCreateFolder(e)
              } else if (e.key === 'Escape') {
                setShowNewFolder(false)
                setNewFolderName('')
              }
            }}
          />
          <button onClick={handleCreateFolder}>确定</button>
          <button
            onClick={() => {
              setShowNewFolder(false)
              setNewFolderName('')
            }}
          >
            取消
          </button>
        </div>
      )}

      {expanded && item.children && item.children.length > 0 && (
        <div className="file-tree-children">
          {item.children.map((child) => (
            <FileTreeItem
              key={child.path}
              item={child}
              selectedPath={selectedPath}
              onSelect={onSelect}
              onRefresh={onRefresh}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default FileTreeItem
