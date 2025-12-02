import type { MazeCell, PlayerPosition } from '@/types';

const blueprint: string[][] = [
  ['S', 'P', 'G1', 'W', 'W', 'W'],
  ['W', 'P', 'W', 'P', 'P', 'G2'],
  ['W', 'P', 'W', 'P', 'W', 'W'],
  ['W', 'P', 'P', 'P', 'W', 'G3'],
  ['W', 'W', 'W', 'P', 'P', 'P'],
  ['G4', 'W', 'W', 'W', 'P', 'E']
];

const gateCells = new Set(['G1', 'G2', 'G3', 'G4']);

export const createMaze = (): MazeCell[][] => {
  return blueprint.map((row, rowIndex) =>
    row.map((cell, colIndex) => {
      if (cell === 'W') {
        return { row: rowIndex, col: colIndex, type: 'wall' } as MazeCell;
      }
      if (cell === 'P') {
        return { row: rowIndex, col: colIndex, type: 'path' } as MazeCell;
      }
      if (cell === 'S') {
        return { row: rowIndex, col: colIndex, type: 'start' } as MazeCell;
      }
      if (cell === 'E') {
        return { row: rowIndex, col: colIndex, type: 'goal' } as MazeCell;
      }
      if (gateCells.has(cell)) {
        return { row: rowIndex, col: colIndex, type: 'gate', gateId: cell } as MazeCell;
      }
      return { row: rowIndex, col: colIndex, type: 'wall' } as MazeCell;
    })
  );
};

export const findStartPosition = (maze: MazeCell[][]): PlayerPosition => {
  for (const row of maze) {
    for (const cell of row) {
      if (cell.type === 'start') {
        return { row: cell.row, col: cell.col };
      }
    }
  }
  return { row: 0, col: 0 };
};

export const findGoalPosition = (maze: MazeCell[][]): PlayerPosition => {
  for (const row of maze) {
    for (const cell of row) {
      if (cell.type === 'goal') {
        return { row: cell.row, col: cell.col };
      }
    }
  }
  return { row: maze.length - 1, col: maze[0].length - 1 };
};

export const openGate = (maze: MazeCell[][], gateId: string): MazeCell[][] => {
  return maze.map((row) =>
    row.map((cell) => {
      if (cell.gateId === gateId) {
        return { ...cell, type: 'path' };
      }
      return cell;
    })
  );
};

export const isWithinBounds = (maze: MazeCell[][], row: number, col: number): boolean => {
  return row >= 0 && row < maze.length && col >= 0 && col < maze[0].length;
};
