"""
EXE运行包装器
用于打包后的exe，自动启动Flask服务器并打开浏览器
"""
import webbrowser
import time
from threading import Timer
import socket
from app import app

def find_free_port():
    """查找可用端口"""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('', 0))
        s.listen(1)
        port = s.getsockname()[1]
    return port

def open_browser(port):
    """延迟打开浏览器"""
    time.sleep(2)
    webbrowser.open(f'http://127.0.0.1:{port}')

if __name__ == '__main__':
    # 查找可用端口
    port = find_free_port()
    
    print(f"数独游戏启动中...")
    print(f"浏览器将自动打开...")
    
    # 启动浏览器
    Timer(1, lambda: open_browser(port)).start()
    
    # 运行Flask应用
    try:
        app.run(debug=False, host='127.0.0.1', port=port, use_reloader=False)
    except KeyboardInterrupt:
        print("\n游戏已关闭")

