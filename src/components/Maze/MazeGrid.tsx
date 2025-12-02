import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '@/providers/GameProvider';
import type { MazeCell } from '@/types';
import type { Direction } from '@/providers/GameProvider';
import styles from './MazeGrid.module.css';

const directionMap: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right'
};

const renderCellLabel = (cell: MazeCell) => {
  switch (cell.type) {
    case 'start':
      return '起点';
    case 'goal':
      return '终点';
    case 'gate':
      return cell.gateId ?? '门';
    default:
      return '';
  }
};

export const MazeGrid = () => {
  const { state, movePlayer } = useGame();
  const rows = state.maze.length;
  const cols = state.maze[0]?.length ?? 0;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = directionMap[event.key];
      if (!direction) {
        return;
      }
      event.preventDefault();
      movePlayer(direction);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  const playerLeft = (state.playerPosition.col / cols) * 100;
  const playerTop = (state.playerPosition.row / rows) * 100;

  return (
    <section className={styles.mazeSection}>
      <header className={styles.sectionHeader}>
        <div>
          <p className={styles.kicker}>迷宫运行区</p>
          <h2>使用方向键或 WASD 进行移动</h2>
        </div>
        <span className={styles.hint}>撞上量子门会弹出题目</span>
      </header>

      <div className={styles.mazeBoard}>
        <div
          className={styles.grid}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
          }}
        >
          {state.maze.map((row) =>
            row.map((cell) => {
              const key = `${cell.row}-${cell.col}`;
              const classes = [styles.cell, styles[cell.type]];
              if (cell.type === 'gate') {
                const unlocked = state.openedGateIds.includes(cell.gateId ?? '');
                classes.push(unlocked ? styles.gateUnlocked : styles.gateLocked);
              }
              return (
                <div key={key} className={classes.join(' ')}>
                  {renderCellLabel(cell)}
                </div>
              );
            })
          )}
        </div>
        <motion.div
          className={styles.player}
          animate={{ left: `${playerLeft}%`, top: `${playerTop}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          style={{ width: `${100 / cols}%`, height: `${100 / rows}%` }}
        />
      </div>
    </section>
  );
};
