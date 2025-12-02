import type { Operator, Question } from '@/types';

const OPERATORS: Record<Operator, (a: number, b: number) => number> = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => a / b
};

const OPERATOR_LABEL: Record<Operator, string> = {
  add: '＋',
  sub: '－',
  mul: '×',
  div: '÷'
};

const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const pickOne = <T,>(items: T[]): T => {
  const index = Math.floor(Math.random() * items.length);
  return items[index];
};

export const generateQuestion = (selected: Operator[]): Question => {
  const operator = pickOne(selected);
  let left = randomInt(1, 99);
  let right = randomInt(1, 99);

  if (operator === 'div') {
    right = randomInt(1, 12);
    left = right * randomInt(1, 12);
  }

  if (operator === 'sub' && right > left) {
    [left, right] = [right, left];
  }

  return {
    left,
    right,
    operator,
    answer: OPERATORS[operator](left, right)
  };
};

export const formatQuestion = (question: Question | null): string => {
  if (!question) {
    return '';
  }
  const symbol = OPERATOR_LABEL[question.operator];
  return `${question.left} ${symbol} ${question.right}`;
};
