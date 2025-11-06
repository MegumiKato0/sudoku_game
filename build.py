"""
打包脚本
使用PyInstaller将Flask应用打包成独立的exe文件
"""
import PyInstaller.__main__
import os
import sys

def build_exe():
    """构建exe文件"""
    
    # 获取当前目录
    current_dir = os.path.dirname(os.path.abspath(__file__))
    
    # PyInstaller参数
    params = [
        'main.py',  # 主程序文件
        '--name=数独游戏',  # 生成的exe名称
        '--onefile',  # 打包成单个文件
        '--console',  # 显示控制台窗口（便于调试）
        '--icon=NONE',  # 如果有图标可以指定
        f'--add-data=templates{os.pathsep}templates',  # 添加templates文件夹
        f'--add-data=static{os.pathsep}static',  # 添加static文件夹
        '--clean',  # 清理临时文件
        '--noconfirm',  # 覆盖输出目录
        '--hidden-import=flask',  # 确保Flask被包含
        '--hidden-import=sudoku_game',  # 确保游戏逻辑被包含
        '--collect-all=flask',  # 收集Flask的所有依赖
        '--noupx',  # 不使用UPX压缩（避免某些问题）
    ]
    
    print("=" * 60)
    print("开始打包数独游戏...")
    print("=" * 60)
    print(f"工作目录: {current_dir}")
    print()
    
    # 检查必要文件
    print("检查必要文件...")
    required_files = [
        'main.py',
        'app.py',
        'sudoku_game.py',
        'templates/index.html',
        'static/style.css',
        'static/game.js'
    ]
    
    missing_files = []
    for file in required_files:
        if os.path.exists(file):
            print(f"  ✓ {file}")
        else:
            print(f"  ✗ {file} (缺失)")
            missing_files.append(file)
    
    if missing_files:
        print()
        print(f"错误：缺少以下文件: {', '.join(missing_files)}")
        sys.exit(1)
    
    print()
    print("开始PyInstaller打包...")
    print("这可能需要2-5分钟，请耐心等待...")
    print()
    
    try:
        PyInstaller.__main__.run(params)
        print()
        print("=" * 60)
        print("打包完成！")
        print("=" * 60)
        exe_path = os.path.join(current_dir, 'dist', '数独游戏.exe')
        if os.path.exists(exe_path):
            file_size = os.path.getsize(exe_path) / (1024 * 1024)
            print(f"可执行文件: {exe_path}")
            print(f"文件大小: {file_size:.2f} MB")
            print()
            print("使用说明:")
            print("1. 直接双击运行: dist\\数独游戏.exe")
            print("2. 调试运行: 使用'运行EXE测试.bat'")
            print("3. 分发: 可将EXE文件复制到其他电脑运行")
        else:
            print("警告：EXE文件未找到，打包可能失败")
    except Exception as e:
        print()
        print("=" * 60)
        print(f"打包失败: {e}")
        print("=" * 60)
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    build_exe()

