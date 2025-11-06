"""
运行脚本
用于开发环境运行Flask应用，并在完成后自动打开浏览器
"""
import webbrowser
import time
from threading import Timer
from app import app

def open_browser():
    """延迟打开浏览器"""
    time.sleep(1.5)
    webbrowser.open('http://127.0.0.1:5000')

if __name__ == '__main__':
    print("正在启动数独游戏...")
    print("服务器地址: http://127.0.0.1:5000")
    print("按 Ctrl+C 停止服务器")
    
    # 启动浏览器
    Timer(1, open_browser).start()
    
    # 运行Flask应用
    app.run(debug=False, host='127.0.0.1', port=5000)

