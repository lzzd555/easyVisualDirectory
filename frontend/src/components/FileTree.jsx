import React from 'react'
import FileTreeItem from './FileTreeItem'
import './FileTree.css'

const FileTree = ({ tree, selectedPath, onSelect, onRefresh }) => {
  return (
    <div className="file-tree">
      <FileTreeItem
        item={tree}
        selectedPath={selectedPath}
        onSelect={onSelect}
        onRefresh={onRefresh}
        level={0}
      />
    </div>
  )
}

export default FileTree
