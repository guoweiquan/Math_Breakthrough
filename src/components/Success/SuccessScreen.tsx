import { useMemo } from 'react';
import { useGame } from '@/providers/GameProvider';
import styles from './SuccessScreen.module.css';

const formatElapsed = (elapsedMs: number): string => (elapsedMs / 1000).toFixed(2);

export const SuccessScreen = () => {
  const { state, restartGame } = useGame();

  const accuracy = useMemo(() => {
    const total = state.stats.solved + state.stats.failed;
    if (total === 0) {
      return '100%';
    }
    return `${Math.round((state.stats.solved / total) * 100)}%`;
  }, [state.stats.failed, state.stats.solved]);

  if (state.gameStatus !== 'success') {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <p className={styles.kicker}>迷宫突破成功</p>
        <h2>耗时 {formatElapsed(state.timer.elapsedMs)} 秒</h2>
        <div className={styles.metrics}>
          <div>
            <span className={styles.metricValue}>{state.stats.solved}</span>
            <span className={styles.metricLabel}>破解的量子门</span>
          </div>
          <div>
            <span className={styles.metricValue}>{accuracy}</span>
            <span className={styles.metricLabel}>准确率</span>
          </div>
        </div>
        <button className={styles.action} type="button" onClick={restartGame}>
          再来一局
        </button>
      </div>
    </div>
  );
};
