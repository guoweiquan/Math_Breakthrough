import { OperatorSelector } from './OperatorSelector';
import { useGame } from '@/providers/GameProvider';
import styles from './HeroSection.module.css';

const highlights = ['实时计时', '整除校验', '动态霓虹界面'];

export const HeroSection = () => {
  const { startGame, state, canStartGame } = useGame();
  const buttonLabel = state.gameStatus === 'idle' ? '开始闯关' : '重新开始';

  return (
    <section className={styles.heroSection}>
      <div>
        <p className={styles.tag}>AI DIGITAL MAZE</p>
        <h1>用心算破解量子迷宫</h1>
        <p className={styles.heroLead}>
          每一扇量子门都由一道随机四则运算守护，选择你的偏好运算，开启时间竞速式的数学冒险。
        </p>
        <ul className={styles.heroList}>
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className={styles.controlCard}>
        <header>
          <h2>选择运算类型</h2>
          <p>至少勾选一项方可启动迷宫。</p>
        </header>
        <OperatorSelector />
        <button type="button" onClick={startGame} disabled={!canStartGame}>
          {buttonLabel}
        </button>
      </div>
    </section>
  );
};
