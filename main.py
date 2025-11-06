"""
主启动文件
用于PyInstaller打包，集成浏览器启动功能
"""
import webbrowser
import time
from threading import Timer
import socket
import sys
import os

# 导入app（不改变工作目录，让Flask自己处理路径）
from app import app

def find_free_port():
    """查找可用端口"""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(('', 0))
            s.listen(1)
            port = s.getsockname()[1]
        return port
    except:
        return 5000

def open_browser(port):
    """延迟打开浏览器"""
    time.sleep(2)
    try:
        webbrowser.open(f'http://127.0.0.1:{port}')
    except:
        pass

if __name__ == '__main__':
    # 查找可用端口
    port = find_free_port()
    
    print("=" * 50)
    print("          数独游戏")
    print("=" * 50)
    print(f"\n正在启动服务器...")
    print(f"地址: http://127.0.0.1:{port}")
    print(f"\n浏览器将在2秒后自动打开...")
    print(f"\n提示：关闭此窗口将停止游戏服务器")
    print("=" * 50)
    
    # 启动浏览器
    Timer(1.5, lambda: open_browser(port)).start()
    
    # 运行Flask应用
    try:
        app.run(debug=False, host='127.0.0.1', port=port, use_reloader=False)
    except KeyboardInterrupt:
        print("\n\n游戏已关闭，感谢游玩！")
    except Exception as e:
        print(f"\n\n发生错误: {e}")
        input("\n按回车键退出...")

