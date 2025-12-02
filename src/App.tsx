import { HeroSection } from '@/components/Hero/HeroSection';
import { GameHUD } from '@/components/HUD/GameHUD';
import { MazeGrid } from '@/components/Maze/MazeGrid';
import { QuestionModal } from '@/components/Question/QuestionModal';
import { SuccessScreen } from '@/components/Success/SuccessScreen';
import { GameProvider } from '@/providers/GameProvider';
import styles from './App.module.css';

function App() {
  return (
    <GameProvider>
      <div className={styles.appBackground}>
        <div className={styles.noiseLayer} />
        <main className={styles.shell}>
          <div className={styles.leftColumn}>
            <HeroSection />
            <GameHUD />
          </div>
          <div className={styles.rightColumn}>
            <MazeGrid />
          </div>
        </main>
      </div>
      <QuestionModal />
      <SuccessScreen />
    </GameProvider>
  );
}

export default App;
