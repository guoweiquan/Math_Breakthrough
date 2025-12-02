import { useMemo } from 'react';
import { useGame } from '@/providers/GameProvider';
import type { Operator } from '@/types';
import styles from './GameHUD.module.css';

const OPERATOR_TEXT: Record<Operator, string> = {
  add: '加',
  sub: '减',
  mul: '乘',
  div: '除'
};

const statusText: Record<string, string> = {
  idle: '待命',
  running: '迷宫进行中',
  question: '答题模式',
  success: '任务完成'
};

const formatElapsed = (elapsedMs: number): string => {
  return (elapsedMs / 1000).toFixed(2);
};

export const GameHUD = () => {
  const { state } = useGame();
  const badges = useMemo(
    () => state.selectedOperators.map((op) => ({ op, label: OPERATOR_TEXT[op] })),
    [state.selectedOperators]
  );

  return (
    <section className={styles.hud}>
      <div className={styles.card}>
        <p className={styles.label}>计时器</p>
        <p className={styles.value}>{formatElapsed(state.timer.elapsedMs)} 秒</p>
        <span className={styles.status}>{statusText[state.gameStatus]}</span>
      </div>

      <div className={styles.card}>
        <p className={styles.label}>统计</p>
        <div className={styles.statsRow}>
          <div>
            <span className={styles.statValue}>{state.stats.solved}</span>
            <span className={styles.statLabel}>已破解</span>
          </div>
          <div>
            <span className={styles.statValue}>{state.stats.failed}</span>
            <span className={styles.statLabel}>错误</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <p className={styles.label}>运算偏好</p>
        <div className={styles.badgeRow}>
          {badges.length === 0 ? (
            <span className={styles.empty}>尚未选择</span>
          ) : (
            badges.map(({ op, label }) => (
              <span key={op} className={styles.badge}>
                {label}
              </span>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
