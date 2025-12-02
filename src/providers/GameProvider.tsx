import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef
} from 'react';
import type {
  GameStatus,
  MazeCell,
  Operator,
  PlayerPosition,
  Question,
  TimerState
} from '@/types';
import { createMaze, findStartPosition, openGate, isWithinBounds } from '@/utils/maze';
import { generateQuestion } from '@/utils/questionGenerator';

export type Direction = 'up' | 'down' | 'left' | 'right';

interface GameStats {
  solved: number;
  failed: number;
}

interface GameState {
  maze: MazeCell[][];
  playerPosition: PlayerPosition;
  openedGateIds: string[];
  currentGateId: string | null;
  question: Question | null;
  selectedOperators: Operator[];
  timer: TimerState;
  gameStatus: GameStatus;
  stats: GameStats;
}

interface GameContextValue {
  state: GameState;
  canStartGame: boolean;
  toggleOperator: (operator: Operator) => void;
  startGame: () => void;
  restartGame: () => void;
  movePlayer: (direction: Direction) => void;
  submitAnswer: (answer: string) => { success: boolean; message?: string };
}

type GameAction =
  | { type: 'TOGGLE_OPERATOR'; operator: Operator }
  | { type: 'START_GAME'; maze: MazeCell[][]; position: PlayerPosition; startedAt: number }
  | { type: 'SET_POSITION'; position: PlayerPosition }
  | { type: 'TRIGGER_GATE'; question: Question; gateId: string }
  | { type: 'MARK_GATE_SOLVED'; gateId: string }
  | { type: 'REGISTER_FAIL' }
  | { type: 'REACH_GOAL'; now: number }
  | { type: 'TICK'; now: number }
  | { type: 'STOP_TIMER'; now: number };

const createInitialTimer = (): TimerState => ({
  isRunning: false,
  startedAt: 0,
  elapsedMs: 0
});

const initialMaze = createMaze();
const initialState: GameState = {
  maze: initialMaze,
  playerPosition: findStartPosition(initialMaze),
  openedGateIds: [],
  currentGateId: null,
  question: null,
  selectedOperators: ['add', 'sub', 'mul', 'div'],
  timer: createInitialTimer(),
  gameStatus: 'idle',
  stats: { solved: 0, failed: 0 }
};

const movePlayerReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'TOGGLE_OPERATOR': {
      const exists = state.selectedOperators.includes(action.operator);
      if (exists) {
        const filtered = state.selectedOperators.filter((op) => op !== action.operator);
        return { ...state, selectedOperators: filtered };
      }
      return { ...state, selectedOperators: [...state.selectedOperators, action.operator] };
    }
    case 'START_GAME': {
      return {
        ...state,
        maze: action.maze,
        playerPosition: action.position,
        openedGateIds: [],
        currentGateId: null,
        question: null,
        stats: { solved: 0, failed: 0 },
        timer: {
          isRunning: true,
          startedAt: action.startedAt,
          elapsedMs: 0
        },
        gameStatus: 'running'
      };
    }
    case 'SET_POSITION': {
      return { ...state, playerPosition: action.position };
    }
    case 'TRIGGER_GATE': {
      return {
        ...state,
        currentGateId: action.gateId,
        question: action.question,
        gameStatus: 'question'
      };
    }
    case 'MARK_GATE_SOLVED': {
      const gateId = action.gateId;
      if (!gateId) {
        return state;
      }
      return {
        ...state,
        maze: openGate(state.maze, gateId),
        openedGateIds: [...state.openedGateIds, gateId],
        question: null,
        currentGateId: null,
        stats: { ...state.stats, solved: state.stats.solved + 1 },
        gameStatus: 'running'
      };
    }
    case 'REGISTER_FAIL': {
      return {
        ...state,
        stats: { ...state.stats, failed: state.stats.failed + 1 }
      };
    }
    case 'REACH_GOAL': {
      if (state.gameStatus === 'success') {
        return state;
      }
      return {
        ...state,
        gameStatus: 'success',
        timer: {
          isRunning: false,
          startedAt: state.timer.startedAt,
          elapsedMs: action.now - state.timer.startedAt
        }
      };
    }
    case 'TICK': {
      if (!state.timer.isRunning) {
        return state;
      }
      return {
        ...state,
        timer: {
          ...state.timer,
          elapsedMs: action.now - state.timer.startedAt
        }
      };
    }
    case 'STOP_TIMER': {
      return {
        ...state,
        timer: {
          isRunning: false,
          startedAt: state.timer.startedAt,
          elapsedMs: action.now - state.timer.startedAt
        }
      };
    }
    default:
      return state;
  }
};

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(movePlayerReducer, initialState);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!state.timer.isRunning) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    const tick = () => {
      dispatch({ type: 'TICK', now: performance.now() });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [state.timer.isRunning]);

  const canStartGame = state.selectedOperators.length > 0;

  const toggleOperator = useCallback((operator: Operator) => {
    dispatch({ type: 'TOGGLE_OPERATOR', operator });
  }, []);

  const startGame = useCallback(() => {
    if (!canStartGame) {
      return;
    }
    const maze = createMaze();
    const startPosition = findStartPosition(maze);
    dispatch({
      type: 'START_GAME',
      maze,
      position: startPosition,
      startedAt: performance.now()
    });
  }, [canStartGame]);

  const restartGame = useCallback(() => {
    startGame();
  }, [startGame]);

  const movePlayer = useCallback(
    (direction: Direction) => {
      if (state.gameStatus !== 'running') {
        return;
      }
      const offsets: Record<Direction, [number, number]> = {
        up: [-1, 0],
        down: [1, 0],
        left: [0, -1],
        right: [0, 1]
      };
      const [deltaRow, deltaCol] = offsets[direction];
      const targetRow = state.playerPosition.row + deltaRow;
      const targetCol = state.playerPosition.col + deltaCol;

      if (!isWithinBounds(state.maze, targetRow, targetCol)) {
        return;
      }

      const targetCell = state.maze[targetRow][targetCol];

      if (targetCell.type === 'wall') {
        return;
      }

      dispatch({ type: 'SET_POSITION', position: { row: targetRow, col: targetCol } });

      if (targetCell.type === 'gate') {
        const gateId = targetCell.gateId ?? '';
        const alreadyOpened = state.openedGateIds.includes(gateId);
        if (!alreadyOpened) {
          const question = generateQuestion(state.selectedOperators);
          dispatch({ type: 'TRIGGER_GATE', gateId, question });
          return;
        }
      }

      if (targetCell.type === 'goal') {
        dispatch({ type: 'REACH_GOAL', now: performance.now() });
      }
    },
    [state.gameStatus, state.maze, state.openedGateIds, state.playerPosition, state.selectedOperators]
  );

  const submitAnswer = useCallback(
    (answer: string) => {
      if (!state.question || !state.currentGateId) {
        return { success: false, message: '当前没有题目' };
      }
      const normalized = answer.trim();
      if (normalized.length === 0) {
        return { success: false, message: '请输入答案' };
      }
      const numericAnswer = Number(normalized);
      if (!Number.isFinite(numericAnswer)) {
        return { success: false, message: '答案需为数字' };
      }
      if (numericAnswer === state.question.answer) {
        dispatch({ type: 'MARK_GATE_SOLVED', gateId: state.currentGateId });
        return { success: true };
      }
      dispatch({ type: 'REGISTER_FAIL' });
      return { success: false, message: '再试一次吧！' };
    },
    [state.currentGateId, state.question]
  );

  const contextValue = useMemo(
    () => ({
      state,
      canStartGame,
      toggleOperator,
      startGame,
      restartGame,
      movePlayer,
      submitAnswer
    }),
    [state, canStartGame, toggleOperator, startGame, restartGame, movePlayer, submitAnswer]
  );

  return <GameContext.Provider value={contextValue}>{children}</GameContext.Provider>;
};

export const useGame = (): GameContextValue => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame 必须在 GameProvider 中使用');
  }
  return context;
};
