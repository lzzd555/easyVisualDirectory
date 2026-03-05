from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os


class FileNode(BaseModel):
    """文件节点模型"""
    name: str
    path: str
    is_folder: bool
    size: Optional[int] = None
    modified_time: Optional[str] = None
    protected: bool = False
    children: Optional[List['FileNode']] = None


class UploadResponse(BaseModel):
    """上传响应模型"""
    success: bool
    message: str
    file_path: Optional[str] = None


class FolderCreate(BaseModel):
    """创建文件夹请求模型"""
    folder_name: str
    parent_path: str = ""


class MoveRequest(BaseModel):
    """移动文件/文件夹请求模型"""
    source_path: str
    target_path: str
