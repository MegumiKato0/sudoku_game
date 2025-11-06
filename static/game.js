// 游戏状态
let gameBoard = [];
let originalBoard = [];
let timerInterval = null;
let seconds = 0;

// DOM元素
const sudokuBoard = document.getElementById('sudoku-board');
const newGameBtn = document.getElementById('newGame');
const checkSolutionBtn = document.getElementById('checkSolution');
const getHintBtn = document.getElementById('getHint');
const showSolutionBtn = document.getElementById('showSolution');
const difficultySelect = document.getElementById('difficulty');
const messageDiv = document.getElementById('message');
const timerDisplay = document.getElementById('timer');

// 初始化游戏板
function initBoard() {
    sudokuBoard.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 1;
            input.dataset.row = i;
            input.dataset.col = j;
            
            // 只允许输入1-9
            input.addEventListener('input', (e) => {
                const value = e.target.value;
                if (value && (!/^[1-9]$/.test(value))) {
                    e.target.value = '';
                } else {
                    gameBoard[i][j] = value ? parseInt(value) : 0;
                }
            });
            
            cell.appendChild(input);
            sudokuBoard.appendChild(cell);
        }
    }
}

// 渲染游戏板
function renderBoard(board) {
    const cells = sudokuBoard.querySelectorAll('.cell');
    cells.forEach((cell, index) => {
        const row = Math.floor(index / 9);
        const col = index % 9;
        const input = cell.querySelector('input');
        const value = board[row][col];
        
        input.value = value !== 0 ? value : '';
        
        // 标记原始数字为固定
        if (originalBoard[row][col] !== 0) {
            cell.classList.add('fixed');
            input.disabled = true;
        } else {
            cell.classList.remove('fixed');
            input.disabled = false;
        }
        
        cell.classList.remove('hint', 'error');
    });
}

// 显示消息
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
        messageDiv.className = 'message';
        messageDiv.textContent = '';
    }, 3000);
}

// 开始新游戏
async function startNewGame() {
    const difficulty = difficultySelect.value;
    
    try {
        const response = await fetch('/api/new_game', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ difficulty }),
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameBoard = JSON.parse(JSON.stringify(data.puzzle));
            originalBoard = JSON.parse(JSON.stringify(data.puzzle));
            renderBoard(gameBoard);
            resetTimer();
            startTimer();
            showMessage('新游戏开始！', 'info');
        }
    } catch (error) {
        showMessage('无法创建新游戏', 'error');
        console.error(error);
    }
}

// 检查解答
async function checkSolution() {
    try {
        const response = await fetch('/api/check_solution', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });
        
        const data = await response.json();
        
        if (data.is_correct) {
            stopTimer();
            showMessage('恭喜！答案完全正确！🎉', 'success');
        } else {
            showMessage('答案不正确，请继续尝试', 'error');
        }
    } catch (error) {
        showMessage('检查失败', 'error');
        console.error(error);
    }
}

// 获取提示
async function getHint() {
    try {
        const response = await fetch('/api/get_hint', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });
        
        const data = await response.json();
        
        if (data.success && data.hint) {
            const { row, col, value } = data.hint;
            gameBoard[row][col] = value;
            
            const cellIndex = row * 9 + col;
            const cells = sudokuBoard.querySelectorAll('.cell');
            const cell = cells[cellIndex];
            const input = cell.querySelector('input');
            
            input.value = value;
            cell.classList.add('hint');
            
            showMessage(`提示：第 ${row + 1} 行，第 ${col + 1} 列 = ${value}`, 'info');
        } else {
            showMessage(data.message || '没有可用的提示', 'info');
        }
    } catch (error) {
        showMessage('获取提示失败', 'error');
        console.error(error);
    }
}

// 显示完整答案
async function showSolution() {
    if (!confirm('确定要查看答案吗？这将结束当前游戏。')) {
        return;
    }
    
    try {
        const response = await fetch('/api/get_solution');
        const data = await response.json();
        
        if (data.success) {
            gameBoard = JSON.parse(JSON.stringify(data.solution));
            renderBoard(gameBoard);
            stopTimer();
            showMessage('已显示完整答案', 'info');
        }
    } catch (error) {
        showMessage('获取答案失败', 'error');
        console.error(error);
    }
}

// 计时器功能
function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetTimer() {
    stopTimer();
    seconds = 0;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 事件监听
newGameBtn.addEventListener('click', startNewGame);
checkSolutionBtn.addEventListener('click', checkSolution);
getHintBtn.addEventListener('click', getHint);
showSolutionBtn.addEventListener('click', showSolution);

// 初始化
initBoard();
startNewGame();

