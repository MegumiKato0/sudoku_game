// 游戏状态
let gameBoard = [];
let originalBoard = [];
let timerInterval = null;
let seconds = 0;
let isSolving = false;  // 是否正在求解
let currentSelectedCell = null;  // 当前选中的格子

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
            
            // 点击格子选中
            input.addEventListener('click', (e) => {
                selectCell(i, j);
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

// 侧边栏相关元素
const openSidebarBtn = document.getElementById('openSidebar');
const closeSidebarBtn = document.getElementById('closeSidebar');
const sidebar = document.getElementById('solver-sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const solvePuzzleBtn = document.getElementById('solvePuzzle');
const validatePuzzleBtn = document.getElementById('validatePuzzle');
const clearPuzzleBtn = document.getElementById('clearPuzzle');
const filledCellsSpan = document.getElementById('filledCells');
const emptyCellsSpan = document.getElementById('emptyCells');
const solveTimeSpan = document.getElementById('solveTime');

// 打开侧边栏
function openSidebar() {
    sidebar.classList.add('active');
    sidebarOverlay.classList.add('active');
    updateStats();
}

// 关闭侧边栏
function closeSidebar() {
    sidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
}

// 更新统计信息
function updateStats() {
    let filled = 0;
    let empty = 0;
    
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (gameBoard[i][j] !== 0) {
                filled++;
            } else {
                empty++;
            }
        }
    }
    
    filledCellsSpan.textContent = `${filled} / 81`;
    emptyCellsSpan.textContent = empty;
}

// 获取当前选择的求解模式
function getSolveMode() {
    const selected = document.querySelector('input[name="solveMode"]:checked');
    return selected ? selected.value : 'instant';
}

// 求解谜题
async function solvePuzzle() {
    const mode = getSolveMode();
    
    // 设置求解状态
    isSolving = true;
    
    // 显示加载消息
    showMessage('正在求解中...', 'info');
    
    try {
        const response = await fetch('/api/solve_puzzle', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });
        
        const data = await response.json();
        
        if (data.success && isSolving) {
            // 更新求解时间
            solveTimeSpan.textContent = `${data.solve_time}ms`;
            
            // 根据模式显示解答
            if (mode === 'instant') {
                gameBoard = JSON.parse(JSON.stringify(data.solution));
                renderBoard(gameBoard);
                showMessage('求解完成！', 'success');
                stopTimer();
            } else if (mode === 'step') {
                await animateSolution(data.solution, 1000); // 每秒一个
                if (isSolving) {
                    showMessage('逐步求解完成！', 'success');
                }
            } else if (mode === 'animated') {
                await animateSolution(data.solution, 100); // 快速动画
                if (isSolving) {
                    showMessage('动画求解完成！', 'success');
                }
            }
            
            updateStats();
        } else if (!isSolving) {
            showMessage('求解已停止', 'info');
        } else {
            showMessage(data.message || '求解失败', 'error');
        }
    } catch (error) {
        showMessage('求解失败', 'error');
        console.error(error);
    } finally {
        isSolving = false;
    }
}

// 动画展示解答过程
async function animateSolution(solution, delay) {
    // 找出所有需要填充的格子
    const cellsToFill = [];
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (gameBoard[i][j] === 0 && solution[i][j] !== 0) {
                cellsToFill.push({ row: i, col: j, value: solution[i][j] });
            }
        }
    }
    
    // 逐个填充
    for (const cell of cellsToFill) {
        // 检查是否已停止
        if (!isSolving) {
            break;
        }
        
        gameBoard[cell.row][cell.col] = cell.value;
        
        const cellIndex = cell.row * 9 + cell.col;
        const cells = sudokuBoard.querySelectorAll('.cell');
        const cellDiv = cells[cellIndex];
        const input = cellDiv.querySelector('input');
        
        input.value = cell.value;
        cellDiv.classList.add('hint');
        
        // 等待指定时间
        await new Promise(resolve => setTimeout(resolve, delay));
        
        cellDiv.classList.remove('hint');
    }
}

// 验证谜题可解性
async function validatePuzzle() {
    showMessage('正在验证...', 'info');
    
    try {
        const response = await fetch('/api/validate_puzzle', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ board: gameBoard }),
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.is_valid) {
                showMessage('✓ ' + data.message, 'success');
            } else {
                showMessage('✗ ' + data.message, 'error');
            }
        } else {
            showMessage(data.message || '验证失败', 'error');
        }
    } catch (error) {
        showMessage('验证失败', 'error');
        console.error(error);
    }
}

// 清空用户填写的内容
function clearPuzzle() {
    if (!confirm('确定要清空所有填写的内容吗？')) {
        return;
    }
    
    // 停止求解动画
    isSolving = false;
    
    // 恢复到原始谜题状态
    gameBoard = JSON.parse(JSON.stringify(originalBoard));
    renderBoard(gameBoard);
    updateStats();
    showMessage('已清空填写内容', 'info');
}

// 选中格子
function selectCell(row, col) {
    // 如果是固定格子，不允许选中
    if (originalBoard[row][col] !== 0) {
        return;
    }
    
    currentSelectedCell = { row, col };
    
    // 移除所有选中状态
    const cells = sudokuBoard.querySelectorAll('.cell');
    cells.forEach(cell => cell.classList.remove('selected'));
    
    // 添加选中状态
    const cellIndex = row * 9 + col;
    cells[cellIndex].classList.add('selected');
}

// 使用数字面板填写
function fillNumber(num) {
    if (!currentSelectedCell) {
        showMessage('请先选择一个格子', 'info');
        return;
    }
    
    const { row, col } = currentSelectedCell;
    
    // 检查是否是固定格子
    if (originalBoard[row][col] !== 0) {
        return;
    }
    
    // 填写数字
    gameBoard[row][col] = num;
    
    // 更新显示
    const cellIndex = row * 9 + col;
    const cells = sudokuBoard.querySelectorAll('.cell');
    const input = cells[cellIndex].querySelector('input');
    input.value = num || '';
    
    // 更新统计
    if (sidebar.classList.contains('active')) {
        updateStats();
    }
}

// 清除当前格子
function clearCurrentCell() {
    if (!currentSelectedCell) {
        showMessage('请先选择一个格子', 'info');
        return;
    }
    
    fillNumber(0);
}

// 监听输入变化以更新统计
sudokuBoard.addEventListener('input', () => {
    if (sidebar.classList.contains('active')) {
        updateStats();
    }
});

// 事件监听
newGameBtn.addEventListener('click', startNewGame);
checkSolutionBtn.addEventListener('click', checkSolution);
getHintBtn.addEventListener('click', getHint);
showSolutionBtn.addEventListener('click', showSolution);

// 侧边栏事件监听
openSidebarBtn.addEventListener('click', openSidebar);
closeSidebarBtn.addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);
solvePuzzleBtn.addEventListener('click', solvePuzzle);
validatePuzzleBtn.addEventListener('click', validatePuzzle);
clearPuzzleBtn.addEventListener('click', clearPuzzle);

// 初始化
initBoard();
startNewGame();

