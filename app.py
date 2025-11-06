"""
Flask应用主文件
提供数独游戏的Web服务
"""
from flask import Flask, render_template, jsonify, request
from sudoku_game import SudokuGame
import os
import sys

def get_resource_path(relative_path):
    """获取资源文件的绝对路径（支持PyInstaller打包）"""
    try:
        # PyInstaller创建临时文件夹，路径存储在_MEIPASS中
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

# 配置Flask使用正确的资源路径
if getattr(sys, 'frozen', False):
    # 打包后的路径
    template_folder = get_resource_path('templates')
    static_folder = get_resource_path('static')
    app = Flask(__name__, template_folder=template_folder, static_folder=static_folder)
else:
    # 开发环境路径
    app = Flask(__name__)

game = SudokuGame()

# 当前谜题和解答
current_puzzle = None
current_solution = None


@app.route('/')
def index():
    """主页"""
    return render_template('index.html')


@app.route('/api/new_game', methods=['POST'])
def new_game():
    """创建新游戏"""
    global current_puzzle, current_solution
    
    data = request.get_json()
    difficulty = data.get('difficulty', 'medium')
    
    result = game.generate_puzzle(difficulty)
    current_puzzle = result['puzzle']
    current_solution = result['solution']
    
    return jsonify({
        'success': True,
        'puzzle': current_puzzle
    })


@app.route('/api/check_solution', methods=['POST'])
def check_solution():
    """检查解答"""
    data = request.get_json()
    user_board = data.get('board')
    
    is_correct = game.check_solution(user_board)
    
    return jsonify({
        'success': True,
        'is_correct': is_correct
    })


@app.route('/api/get_hint', methods=['POST'])
def get_hint():
    """获取提示"""
    data = request.get_json()
    current_board = data.get('board')
    
    hint = game.get_hint(current_board)
    
    if hint:
        return jsonify({
            'success': True,
            'hint': hint
        })
    else:
        return jsonify({
            'success': False,
            'message': '没有可用的提示'
        })


@app.route('/api/get_solution', methods=['GET'])
def get_solution():
    """获取完整解答"""
    global current_solution
    
    if current_solution:
        return jsonify({
            'success': True,
            'solution': current_solution
        })
    else:
        return jsonify({
            'success': False,
            'message': '没有可用的解答'
        })


@app.route('/api/validate_move', methods=['POST'])
def validate_move():
    """验证单个移动是否有效"""
    data = request.get_json()
    board = data.get('board')
    row = data.get('row')
    col = data.get('col')
    num = data.get('num')
    
    is_valid = game.is_valid(board, row, col, num)
    
    return jsonify({
        'success': True,
        'is_valid': is_valid
    })


@app.route('/api/solve_puzzle', methods=['POST'])
def solve_puzzle():
    """求解数独谜题"""
    import copy
    import time
    
    data = request.get_json()
    board = data.get('board')
    
    if not board:
        return jsonify({
            'success': False,
            'message': '无效的棋盘数据'
        })
    
    # 复制棋盘以避免修改原始数据
    board_copy = copy.deepcopy(board)
    
    # 记录开始时间
    start_time = time.time()
    
    # 尝试求解
    if game.solve_sudoku(board_copy):
        solve_time = time.time() - start_time
        return jsonify({
            'success': True,
            'solution': board_copy,
            'solve_time': round(solve_time * 1000, 2)  # 毫秒
        })
    else:
        return jsonify({
            'success': False,
            'message': '此谜题无解'
        })


@app.route('/api/validate_puzzle', methods=['POST'])
def validate_puzzle():
    """验证谜题是否可解"""
    import copy
    
    data = request.get_json()
    board = data.get('board')
    
    if not board:
        return jsonify({
            'success': False,
            'message': '无效的棋盘数据'
        })
    
    # 检查当前棋盘是否有冲突
    has_conflict = False
    for i in range(9):
        for j in range(9):
            if board[i][j] != 0:
                num = board[i][j]
                board[i][j] = 0  # 临时清空
                if not game.is_valid(board, i, j, num):
                    has_conflict = True
                    break
                board[i][j] = num  # 恢复
        if has_conflict:
            break
    
    if has_conflict:
        return jsonify({
            'success': False,
            'is_valid': False,
            'message': '当前谜题存在冲突，无法求解'
        })
    
    # 尝试求解以验证是否有解
    board_copy = copy.deepcopy(board)
    is_solvable = game.solve_sudoku(board_copy)
    
    return jsonify({
        'success': True,
        'is_valid': is_solvable,
        'message': '此谜题有解' if is_solvable else '此谜题无解'
    })


if __name__ == '__main__':
    # 开发模式
    app.run(debug=True, host='127.0.0.1', port=5000)

