import { useMemo } from 'react';
import type { Operator } from '@/types';
import { useGame } from '@/providers/GameProvider';
import styles from './HeroSection.module.css';

const OPERATOR_LABELS: Record<Operator, string> = {
  add: '加法',
  sub: '减法',
  mul: '乘法',
  div: '除法'
};

export const OperatorSelector = () => {
  const { state, toggleOperator } = useGame();
  const selectedSet = useMemo(() => new Set(state.selectedOperators), [state.selectedOperators]);

  return (
    <div className={styles.operatorGrid}>
      {(Object.keys(OPERATOR_LABELS) as Operator[]).map((operator) => {
        const isActive = selectedSet.has(operator);
        return (
          <label key={operator} className={isActive ? styles.operatorActive : styles.operatorCard}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={() => toggleOperator(operator)}
              aria-label={`选择${OPERATOR_LABELS[operator]}`}
            />
            <span>{OPERATOR_LABELS[operator]}</span>
          </label>
        );
      })}
    </div>
  );
};
