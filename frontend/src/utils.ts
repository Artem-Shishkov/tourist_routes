import type { Difficulty, Status } from './api';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Лёгкий',
  medium: 'Средний',
  hard: 'Сложный',
};
export const STATUS_LABEL: Record<Status, string> = {
  draft: 'Черновик',
  published: 'Опубликован',
};

export function formatDuration(hours: number): string {
  if (hours < 24) return `${hours} ч`;
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return rest ? `${days} д ${rest} ч` : `${days} д`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function coverStyle(difficulty: Difficulty): string {
  const map: Record<Difficulty, string> = {
    easy: 'linear-gradient(135deg,#1d4d3b 0%,#2f7a52 55%,#3aa6c9 130%)',
    medium: 'linear-gradient(135deg,#14382c 0%,#b0761b 60%,#f5a524 120%)',
    hard: 'linear-gradient(135deg,#2b1410 0%,#a03a1c 55%,#e2572b 120%)',
  };
  return map[difficulty];
}