"""
数独游戏逻辑模块
包含数独生成、验证和求解功能
"""
import random
import copy


class SudokuGame:
    def __init__(self):
        self.board = [[0 for _ in range(9)] for _ in range(9)]
        self.solution = [[0 for _ in range(9)] for _ in range(9)]
    
    def is_valid(self, board, row, col, num):
        """检查在指定位置放置数字是否有效"""
        # 检查行
        for x in range(9):
            if board[row][x] == num:
                return False
        
        # 检查列
        for x in range(9):
            if board[x][col] == num:
                return False
        
        # 检查3x3宫格
        start_row = row - row % 3
        start_col = col - col % 3
        for i in range(3):
            for j in range(3):
                if board[i + start_row][j + start_col] == num:
                    return False
        
        return True
    
    def solve_sudoku(self, board):
        """使用回溯法求解数独"""
        for i in range(9):
            for j in range(9):
                if board[i][j] == 0:
                    for num in range(1, 10):
                        if self.is_valid(board, i, j, num):
                            board[i][j] = num
                            if self.solve_sudoku(board):
                                return True
                            board[i][j] = 0
                    return False
        return True
    
    def fill_board(self, board):
        """填充完整的数独棋盘"""
        number_list = list(range(1, 10))
        for i in range(9):
            for j in range(9):
                if board[i][j] == 0:
                    random.shuffle(number_list)
                    for num in number_list:
                        if self.is_valid(board, i, j, num):
                            board[i][j] = num
                            if not self.find_empty_cell(board) or self.fill_board(board):
                                return True
                            board[i][j] = 0
                    return False
        return True
    
    def find_empty_cell(self, board):
        """查找空单元格"""
        for i in range(9):
            for j in range(9):
                if board[i][j] == 0:
                    return (i, j)
        return None
    
    def remove_numbers(self, board, difficulty):
        """根据难度移除数字
        difficulty: 'easy' (40个), 'medium' (50个), 'hard' (60个)
        """
        difficulty_map = {
            'easy': 40,
            'medium': 50,
            'hard': 60
        }
        
        cells_to_remove = difficulty_map.get(difficulty, 40)
        cells = [(i, j) for i in range(9) for j in range(9)]
        random.shuffle(cells)
        
        for i in range(cells_to_remove):
            row, col = cells[i]
            board[row][col] = 0
    
    def generate_puzzle(self, difficulty='medium'):
        """生成新的数独谜题"""
        # 创建空棋盘
        board = [[0 for _ in range(9)] for _ in range(9)]
        
        # 填充对角线的3个3x3宫格（它们互不影响）
        for box in range(0, 9, 3):
            nums = list(range(1, 10))
            random.shuffle(nums)
            for i in range(3):
                for j in range(3):
                    board[box + i][box + j] = nums[i * 3 + j]
        
        # 填充剩余单元格
        self.fill_board(board)
        
        # 保存完整解答
        self.solution = copy.deepcopy(board)
        
        # 根据难度移除数字
        self.remove_numbers(board, difficulty)
        self.board = board
        
        return {
            'puzzle': self.board,
            'solution': self.solution
        }
    
    def check_solution(self, user_board):
        """检查用户的解答是否正确"""
        for i in range(9):
            for j in range(9):
                if user_board[i][j] != self.solution[i][j]:
                    return False
        return True
    
    def get_hint(self, current_board):
        """获取提示 - 返回一个空单元格的正确答案"""
        empty_cells = []
        for i in range(9):
            for j in range(9):
                if current_board[i][j] == 0:
                    empty_cells.append((i, j))
        
        if empty_cells:
            row, col = random.choice(empty_cells)
            return {
                'row': row,
                'col': col,
                'value': self.solution[row][col]
            }
        return None

