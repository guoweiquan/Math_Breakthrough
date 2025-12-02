# AI数字迷宫设计方案

## 1. 项目概述
- **项目名称：** AI 数字迷宫（AI Digital Maze）
- **核心理念：** 科技感迷宫探索 + 数学闯关，玩家需在每个关键节点正确回答 1–99 范围内的四则运算题才能前进。
- **目标用户：** 希望以趣味方式巩固心算能力的青少年及数学爱好者。
- **关键指标：** 30 FPS 动画流畅度、题目响应 < 150 ms、计时精度 0.01 s。

## 2. 功能要点
1. **迷宫探索：** 采用 5×5～7×7 网格，可配置起点/终点与可通行路径。
2. **运算题闯关：** 每次撞上「量子门」即弹出题目模态框，答对开启通行。
3. **运算类型选择：** 玩家在开始前可勾选加/减/乘/除，至少选 1 项才可开始。
4. **计时与成绩：** MazeInit 起计，成功到达终点即停止并展示用时/准确率。
5. **科技感 UI：** 霓虹描边、玻璃拟态卡片、粒子/流光背景。
6. **响应式体验：** 断点：≥1200 px 桌面双栏、768–1199 px 单栏、<768 px 折叠 HUD。

## 3. 用户旅程与状态流
```mermaid
flowchart TD
    Hero[Hero CTA] -->|选择运算+开始| MazeInit
    MazeInit --> MazeRun
    MazeRun -->|撞门| Question
    Question -->|答对| MazeRun
    Question -->|答错| MazeRun
    MazeRun -->|到终点| Success
```

## 4. UI 结构
| 区域 | 说明 |
| --- | --- |
| `HeroSection` | 品牌 logo、简介、运算复选框、开始按钮。|
| `MazeGrid` | Canvas / div 网格，玩家与节点动画。|
| `GameHUD` | 计时器、题目计数、选择的运算类型徽章。|
| `QuestionModal` | 显示题目、输入框、提交/放弃按钮。|
| `SuccessScreen` | 完成用时、正确率、重新开始 CTA。|

视觉元素：
- 背景：CSS `::before` 叠加径向渐变 + 粒子 shader（可用 canvas）。
- 动画：玩家节点使用 framer-motion 的 `motion.div`，碰撞墙体时加抖动。
- 色彩：主色 #5EF0FF、辅色 #FF67E7、背景 #050512。

## 5. 状态设计（TypeScript）
- `maze: Cell[][]`：迷宫矩阵，包含墙体、门、终点元数据。
- `playerPosition: { row: number; col: number }`。
- `currentGateId: string | null`：上一次触发的门，防止重复弹题。
- `question: { left: number; right: number; operator: Operator; answer: number } | null`。
- `selectedOperators: Operator[]`：用户选择的运算（加/减/乘/除）。
- `timer: { isRunning: boolean; startedAt: number; elapsedMs: number }`。
- `gameStatus: 'idle' | 'running' | 'question' | 'success'`。
- `stats: { solved: number; failed: number }`。

## 6. 题目生成与验证
```ts
const OPERATORS: Record<Operator, (a: number, b: number) => number> = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => a / b,
};

function generateQuestion(selected: Operator[]): Question {
  const operator = randomPick(selected);
  let left = randomInt(1, 99);
  let right = randomInt(1, 99);

  if (operator === 'div') {
    right = randomInt(1, 12);
    left = right * randomInt(1, 12); // 保证整除
  }

  if (operator === 'sub' && right > left) {
    [left, right] = [right, left];
  }

  return {
    left,
    right,
    operator,
    answer: OPERATORS[operator](left, right),
  };
}
```
- **答案校验：** 提交时比较 `Number(userAnswer) === question.answer`。
- **错误反馈：** 若错误，HUD 增加「能量警示」动画并重新生成下一题。

## 7. 计时与闯关逻辑
1. `performance.now()` 记录 `startedAt`，`requestAnimationFrame` 循环刷新 `elapsedMs`。
2. 玩家移动：监听键盘/WASD，检查下一格是否通行。
3. 碰门：若 `cell.type === 'gate' && cell.id !== currentGateId`，暂停移动、进入 `QuestionModal`。
4. 答对：移除门、`stats.solved++`，恢复 `gameStatus = 'running'`。
5. 到终点：`gameStatus = 'success'`，停止计时并展示统计。

## 8. 运算选项交互
- `HeroSection` 包含四个霓虹复选框，绑定 `selectedOperators`。
- `开始游戏` 按钮禁用条件：`selectedOperators.length === 0`。
- HUD 徽章实时反映选择，如 `加 | 乘`。
- 设置持久化：可选使用 `localStorage` 缓存上次选择。

## 9. 技术架构
### 9.1 技术栈
- **前端框架：** React 18 + TypeScript。
- **构建工具：** Vite（提供模块热更新、TS 支持）。
- **样式：** CSS Modules + PostCSS，必要时搭配 Tailwind Utility。
- **动效：** framer-motion / GSAP（可选）。

### 9.2 组件划分
- `App`：全局状态与路由（如采用单页可省）。
- `HeroSection`、`OperatorSelector`、`MazeGrid`、`GameHUD`、`QuestionModal`、`SuccessScreen`。
- `providers/GameProvider`：使用 `useReducer` 集中处理状态与动作。

### 9.3 数据与逻辑层
- `hooks/useMaze`：生成迷宫、处理路径与碰撞检测。
- `hooks/useTimer`：封装 `start/stop/reset` 及 `elapsedMs`。
- `utils/questionGenerator.ts`：封装题目逻辑，方便单测。
- `utils/pathfinding.ts`（可选）：保证初始迷宫存在可通行路线。

### 9.4 样式与主题
- 全局 CSS 变量管理色板与发光程度，如 `--neon-primary`。
- 使用 `backdrop-filter: blur()` 与 rgba 透明渐变实现玻璃拟态。
- 暗色模式优先，移动端按钮区域扩大。

## 10. 实施步骤
1. 初始化 Vite + React + TS 项目，配置别名、ESLint、Prettier。
2. 搭建 `GameProvider` 与核心状态，确保运算选择逻辑可用。
3. 实现 `MazeGrid`（静态迷宫 + 玩家移动），添加 HUD。
4. 接入 `QuestionModal` 与题目生成函数，串联答题流程。
5. 完成计时器、统计模块与成功界面。
6. 添加动效、声效、响应式与无障碍细节（键盘焦点、高对比度）。
7. 编写关键单元测试（题目生成、状态 reducer）。
8. 打包部署（Vercel / Netlify），并进行性能与可用性检查。
