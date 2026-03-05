import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// 响应拦截器
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || error.message || '请求失败'
    return Promise.reject(new Error(message))
  }
)

// 获取文件列表
export const getFiles = async (path = '') => {
  return api.get('/files/', { params: { path } })
}

// 上传文件
export const uploadFile = async (file, path = '') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('path', path)
  return api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 创建文件夹
export const createFolder = async (folderName, parentPath = '') => {
  return api.post('/files/folder', {
    folder_name: folderName,
    parent_path: parentPath,
  })
}

// 删除文件或文件夹
export const deleteItem = async (path) => {
  return api.delete(`/files/${path}`)
}

// 移动文件或文件夹
export const moveItem = async (sourcePath, targetPath) => {
  return api.post('/files/move', {
    source_path: sourcePath,
    target_path: targetPath,
  })
}

// 获取文件内容
export const getFileContent = async (path) => {
  return api.get('/files/content', { params: { path } })
}
