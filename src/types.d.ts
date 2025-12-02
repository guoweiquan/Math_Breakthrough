export type Operator = 'add' | 'sub' | 'mul' | 'div';

export interface Question {
  left: number;
  right: number;
  operator: Operator;
  answer: number;
}

export type GameStatus = 'idle' | 'running' | 'question' | 'success';

export interface TimerState {
  isRunning: boolean;
  startedAt: number;
  elapsedMs: number;
}

export interface PlayerPosition {
  row: number;
  col: number;
}

export type CellType = 'wall' | 'path' | 'gate' | 'start' | 'goal';

export interface MazeCell {
  row: number;
  col: number;
  type: CellType;
  gateId?: string;
}
