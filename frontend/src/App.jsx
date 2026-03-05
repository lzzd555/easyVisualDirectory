import React, { useState, useEffect } from 'react'
import FileTree from './components/FileTree'
import FileUploader from './components/FileUploader'
import FileContentViewer from './components/FileContentViewer'
import { getFiles } from './services/api'

function App() {
  const [fileTree, setFileTree] = useState(null)
  const [selectedPath, setSelectedPath] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadFiles = async (path = '') => {
    try {
      setLoading(true)
      setError(null)
      const data = await getFiles(path)
      setFileTree(data)
    } catch (err) {
      setError(err.message || '加载文件列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFiles()
  }, [])

  const handleUploadSuccess = () => {
    loadFiles('') // 上传成功后刷新根目录
  }

  const handleSelectFile = (path) => {
    setSelectedPath(path)
  }

  const handleRefresh = () => {
    loadFiles('') // 始终刷新根目录的完整文件树
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>文件目录管理系统</h1>
      </header>

      <div className="app-content">
        {/* 左侧：文件管理模块 */}
        <aside className="app-sidebar">
          <div className="sidebar-header">
            <h2 className="sidebar-title">文件管理</h2>
            <button onClick={handleRefresh}>刷新</button>
          </div>
          {loading && <div>加载中...</div>}
          {error && <div className="error">{error}</div>}
          {!loading && fileTree && (
            <FileTree
              tree={fileTree}
              selectedPath={selectedPath}
              onSelect={handleSelectFile}
              onRefresh={loadFiles}
            />
          )}
          <div className="sidebar-footer">
            <FileUploader
              currentPath={selectedPath}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>
        </aside>

        {/* 右侧：文件内容显示模块 */}
        <main className="app-main">
          <FileContentViewer selectedPath={selectedPath} />
        </main>
      </div>
    </div>
  )
}

export default App
