import os
import shutil
from typing import List, Optional
from datetime import datetime
from models.file import FileNode


class FileService:
    """文件服务类"""

    def __init__(self, base_path: str = None):
        # 如果没有传入路径，从环境变量读取，否则使用默认值
        if base_path is None:
            base_path = os.getenv('UPLOAD_PATH', './uploads')
        self.base_path = os.path.abspath(base_path)
        self._ensure_base_path()
        # 读取受保护路径配置
        self._load_protected_paths()

    def _ensure_base_path(self):
        """确保基础目录存在"""
        if not os.path.exists(self.base_path):
            os.makedirs(self.base_path, exist_ok=True)

    def _load_protected_paths(self):
        """从环境变量加载受保护的路径列表"""
        protected_paths_env = os.getenv('PROTECTED_PATHS', '')
        if protected_paths_env:
            # 按逗号分割并去除首尾空格
            self.protected_paths = [path.strip() for path in protected_paths_env.split(',') if path.strip()]
        else:
            self.protected_paths = []

    def _get_full_path(self, relative_path: str = "") -> str:
        """获取完整路径"""
        if not relative_path or relative_path == "/":
            return self.base_path
        # 清理路径，防止路径遍历攻击
        clean_path = os.path.normpath(relative_path).lstrip("/")
        return os.path.join(self.base_path, clean_path)

    def _safe_join(self, base: str, *paths) -> str:
        """安全的路径拼接，防止路径遍历"""
        result = os.path.abspath(os.path.join(base, *paths))
        if not result.startswith(os.path.abspath(base)):
            raise ValueError("非法的路径访问")
        return result

    def get_file_tree(self, relative_path: str = "") -> FileNode:
        """获取文件目录树"""
        full_path = self._get_full_path(relative_path)

        if not os.path.exists(full_path):
            raise FileNotFoundError(f"路径不存在: {relative_path}")

        return self._build_tree(full_path, relative_path)

    def _build_tree(self, full_path: str, relative_path: str) -> FileNode:
        """递归构建目录树"""
        name = os.path.basename(full_path) or "root"
        is_folder = os.path.isdir(full_path)

        stat = os.stat(full_path)
        size = stat.st_size if not is_folder else None
        modified_time = datetime.fromtimestamp(stat.st_mtime).isoformat()

        node = FileNode(
            name=name,
            path=relative_path or "/",
            is_folder=is_folder,
            size=size,
            modified_time=modified_time,
            protected=self._is_protected(relative_path or ""),
            children=None
        )

        if is_folder:
            children = []
            try:
                for item in sorted(os.listdir(full_path)):
                    item_path = os.path.join(full_path, item)
                    item_relative = os.path.join(relative_path, item) if relative_path else item
                    children.append(self._build_tree(item_path, item_relative))
            except PermissionError:
                pass
            node.children = children

        return node

    def create_folder(self, folder_name: str, parent_path: str = "") -> str:
        """创建文件夹"""
        if not folder_name:
            raise ValueError("文件夹名称不能为空")

        # 验证文件夹名称，只允许安全字符
        if not self._is_safe_name(folder_name):
            raise ValueError("文件夹名称包含非法字符")

        parent_full_path = self._get_full_path(parent_path)
        folder_path = self._safe_join(parent_full_path, folder_name)

        if os.path.exists(folder_path):
            raise FileExistsError(f"文件夹已存在: {folder_name}")

        os.makedirs(folder_path, exist_ok=True)
        return os.path.join(parent_path, folder_name).replace("\\", "/")

    def save_file(self, filename: str, content: bytes, target_path: str = "") -> str:
        """保存上传的文件"""
        if not self._is_safe_name(filename):
            raise ValueError("文件名包含非法字符")

        target_full_path = self._get_full_path(target_path)
        file_path = self._safe_join(target_full_path, filename)

        if os.path.exists(file_path):
            # 如果文件已存在，添加时间戳
            name, ext = os.path.splitext(filename)
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"{name}_{timestamp}{ext}"
            file_path = self._safe_join(target_full_path, filename)

        with open(file_path, "wb") as f:
            f.write(content)

        return os.path.join(target_path, filename).replace("\\", "/")

    def delete_path(self, relative_path: str) -> bool:
        """删除文件或文件夹"""
        # 检查路径是否受保护
        if self._is_protected(relative_path):
            raise ValueError(f"受保护的项目不能被删除: {relative_path}")

        full_path = self._get_full_path(relative_path)

        if not os.path.exists(full_path):
            raise FileNotFoundError(f"路径不存在: {relative_path}")

        if os.path.isdir(full_path):
            shutil.rmtree(full_path)
        else:
            os.remove(full_path)

        return True

    def move_item(self, source_path: str, target_path: str) -> bool:
        """移动文件或文件夹到目标位置"""
        # 检查源路径是否受保护
        if self._is_protected(source_path):
            raise ValueError(f"受保护的项目不能被移动: {source_path}")

        source_full_path = self._get_full_path(source_path)
        target_full_path = self._get_full_path(target_path)

        # 检查源路径是否存在
        if not os.path.exists(source_full_path):
            raise FileNotFoundError(f"源路径不存在: {source_path}")

        # 检查目标路径是否存在
        if not os.path.exists(target_full_path):
            raise FileNotFoundError(f"目标路径不存在: {target_path}")

        # 检查目标是否为文件夹
        if not os.path.isdir(target_full_path):
            raise ValueError("目标路径必须是文件夹")

        # 构建新路径
        source_name = os.path.basename(source_full_path)
        new_full_path = self._safe_join(target_full_path, source_name)

        # 检查目标位置是否已存在同名文件/文件夹
        if os.path.exists(new_full_path):
            raise FileExistsError(f"目标位置已存在同名文件/文件夹: {source_name}")

        # 检查是否尝试将文件夹移动到其子文件夹中
        if os.path.isdir(source_full_path):
            try:
                # 获取相对路径检查是否为目标文件夹的子文件夹
                source_rel = os.path.relpath(source_full_path, target_full_path)
                if source_rel.startswith("..") or source_rel == ".":
                    pass  # 正常移动
                else:
                    raise ValueError("不能将文件夹移动到其子文件夹中")
            except ValueError:
                # 在Windows上跨驱动器移动可能抛出异常
                pass

        # 执行移动
        shutil.move(source_full_path, new_full_path)

        return True

    def get_file_content(self, relative_path: str) -> dict:
        """获取文件内容"""
        full_path = self._get_full_path(relative_path)

        if not os.path.exists(full_path):
            raise FileNotFoundError(f"文件不存在: {relative_path}")

        if os.path.isdir(full_path):
            raise ValueError(f"不能读取文件夹内容: {relative_path}")

        # 获取文件信息
        stat = os.stat(full_path)
        size = stat.st_size
        modified_time = datetime.fromtimestamp(stat.st_mtime).isoformat()

        # 判断文件类型
        file_name = os.path.basename(full_path)
        file_ext = os.path.splitext(file_name)[1].lower()

        # 尝试读取文件内容
        try:
            with open(full_path, 'r', encoding='utf-8') as f:
                content = f.read()
            is_binary = False
        except (UnicodeDecodeError, ValueError):
            # 如果无法以文本方式读取，则是二进制文件
            with open(full_path, 'rb') as f:
                content = f.read()
            is_binary = True

        return {
            'name': file_name,
            'path': relative_path,
            'size': size,
            'modified_time': modified_time,
            'is_binary': is_binary,
            'content': content if not is_binary else None,
            'binary_size': len(content) if is_binary else None
        }

    def _is_safe_name(self, name: str) -> bool:
        """验证文件名是否安全"""
        if not name or name in [".", ".."]:
            return False
        # 禁止的字符
        forbidden = ['<', '>', ':', '"', '|', '?', '*', '\0']
        return not any(char in name for char in forbidden)

    def _is_protected(self, relative_path: str) -> bool:
        """检查路径是否受保护"""
        # 规范化路径（去除首尾空格，统一使用正斜杠）
        normalized_path = relative_path.strip().replace("\\", "/").lstrip("/")
        # 精确匹配受保护路径列表
        return normalized_path in self.protected_paths
