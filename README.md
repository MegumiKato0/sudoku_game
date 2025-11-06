# 数独游戏

一个基于Python Flask的数独游戏，具有美观的Web界面，支持打包成独立的EXE可执行文件。

## 功能特点

- ✨ 精美的现代化界面设计
- 🎮 三种难度级别（简单、中等、困难）
- ⏱️ 计时功能
- 💡 智能提示系统
- ✅ 实时答案检查
- 📱 响应式设计，支持多种屏幕尺寸
- 🚀 可打包成独立EXE文件，无需Python环境

## 项目结构

```
数独/
├── app.py              # Flask应用主文件
├── sudoku_game.py      # 数独游戏逻辑
├── run.py              # 开发环境运行脚本
├── run_exe.py          # EXE版本运行脚本
├── build.py            # 打包脚本
├── requirements.txt    # 依赖包列表
├── templates/
│   └── index.html      # 前端HTML模板
└── static/
    ├── style.css       # 样式文件
    └── game.js         # JavaScript游戏逻辑
```

## 安装和运行

### 方法一：Python环境运行

1. **安装依赖**
```bash
pip install -r requirements.txt
```

2. **运行游戏**
```bash
python run.py
```

游戏将自动在浏览器中打开，地址为 `http://127.0.0.1:5000`

### 方法二：打包成EXE

1. **安装依赖**
```bash
pip install -r requirements.txt
```

2. **执行打包脚本**
```bash
python build.py
```

3. **运行生成的EXE**

打包完成后，在 `dist` 文件夹中会生成 `数独游戏.exe` 文件，双击即可运行。

**注意**：首次运行可能需要几秒钟加载时间，请耐心等待浏览器自动打开。

## 使用说明

### 游戏玩法

1. **选择难度**：在页面顶部选择简单、中等或困难难度
2. **开始游戏**：点击"新游戏"按钮生成新的数独谜题
3. **填写数字**：在空白格子中填入1-9的数字
4. **获取帮助**：
   - 点击"提示"获取一个正确答案
   - 点击"检查答案"验证当前填写是否正确
   - 点击"显示答案"查看完整解答

### 游戏规则

- 每行必须包含1-9的所有数字，且不重复
- 每列必须包含1-9的所有数字，且不重复
- 每个3×3宫格必须包含1-9的所有数字，且不重复

## 技术栈

- **后端**：Python 3.x + Flask
- **前端**：HTML5 + CSS3 + JavaScript (原生)
- **打包工具**：PyInstaller

## 系统要求

### 开发环境
- Python 3.7 或更高版本
- Windows/Linux/macOS

### 打包后的EXE
- Windows 7 或更高版本
- 无需额外依赖

## 开发说明

### 核心文件说明

**sudoku_game.py**
- 数独生成算法
- 数独求解算法（回溯法）
- 难度控制
- 提示系统

**app.py**
- Flask路由配置
- API接口实现
- 游戏状态管理

**game.js**
- 前端游戏逻辑
- DOM操作
- API调用
- 计时器功能

### API接口

- `POST /api/new_game` - 创建新游戏
- `POST /api/check_solution` - 检查解答
- `POST /api/get_hint` - 获取提示
- `GET /api/get_solution` - 获取完整答案

## 常见问题

**Q: 打包的EXE文件很大？**

A: PyInstaller会将Python解释器和所有依赖打包在一起，所以文件会比较大（约15-30MB）。如果想要更小的文件，可以考虑使用`--onedir`模式打包。

**Q: EXE启动慢？**

A: 首次启动时PyInstaller需要解压临时文件，所以会慢一些。后续启动会快很多。

**Q: 杀毒软件报毒？**

A: PyInstaller打包的程序有时会被误报，这是正常现象。可以将程序添加到白名单。

**Q: 如何修改端口号？**

A: 在`app.py`或`run.py`中修改`port=5000`为其他端口号。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 更新日志

### v1.0.0 (2025-11-06)
- 初始版本发布
- 实现基本数独游戏功能
- 支持三种难度
- 添加计时器和提示功能
- 支持打包成EXE

