from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse
from services.file_service import FileService
from models.file import FileNode, UploadResponse, FolderCreate, MoveRequest
import os


router = APIRouter(prefix="/api/files", tags=["files"])

file_service = FileService()


@router.get("/", response_model=FileNode)
async def get_files(path: str = ""):
    """获取文件目录结构"""
    try:
        return file_service.get_file_tree(path)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取文件列表失败: {str(e)}")


@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    path: str = Form("")
):
    """上传文件"""
    try:
        # 读取文件内容
        content = await file.read()

        # 保存文件
        file_path = file_service.save_file(file.filename, content, path)

        return UploadResponse(
            success=True,
            message=f"文件 {file.filename} 上传成功",
            file_path=file_path
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"文件上传失败: {str(e)}")


@router.post("/folder")
async def create_folder(folder: FolderCreate):
    """创建文件夹"""
    try:
        folder_path = file_service.create_folder(folder.folder_name, folder.parent_path)
        return {
            "success": True,
            "message": f"文件夹 {folder.folder_name} 创建成功",
            "path": folder_path
        }
    except FileExistsError as e:
        raise HTTPException(status_code=409, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"创建文件夹失败: {str(e)}")


@router.post("/move")
async def move_file_or_folder(move: MoveRequest):
    """移动文件或文件夹"""
    try:
        file_service.move_item(move.source_path, move.target_path)
        return {
            "success": True,
            "message": "移动成功"
        }
    except ValueError as e:
        # 检查是否是受保护路径的错误
        if "受保护的项目不能被移动" in str(e):
            raise HTTPException(status_code=403, detail=str(e))
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except FileExistsError as e:
        raise HTTPException(status_code=409, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"移动失败: {str(e)}")


@router.delete("/{path:path}")
async def delete_file_or_folder(path: str):
    """删除文件或文件夹"""
    try:
        file_service.delete_path(path)
        return {
            "success": True,
            "message": f"删除成功"
        }
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")


@router.get("/content")
async def get_file_content(path: str = ""):
    """获取文件内容"""
    try:
        content = file_service.get_file_content(path)
        return content
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取文件内容失败: {str(e)}")
