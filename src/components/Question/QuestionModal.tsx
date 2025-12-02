import { FormEvent, useState } from 'react';
import { useGame } from '@/providers/GameProvider';
import { formatQuestion } from '@/utils/questionGenerator';
import styles from './QuestionModal.module.css';

export const QuestionModal = () => {
  const { state, submitAnswer } = useGame();
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  if (!state.question) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = submitAnswer(answer);
    if (result.success) {
      setAnswer('');
      setMessage(null);
    } else if (result.message) {
      setMessage(result.message);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <p className={styles.kicker}>量子门挑战</p>
        <h3>{formatQuestion(state.question)}</h3>
        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            type="text"
            inputMode="numeric"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="请输入答案"
            autoFocus
          />
          {message && <p className={styles.message}>{message}</p>}
          <button className={styles.submit} type="submit">
            提交答案
          </button>
        </form>
      </div>
    </div>
  );
};
