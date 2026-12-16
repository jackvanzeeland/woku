import { RELEASE_DATE } from './constants';
import words from '../../words.json';

/** Mulberry32 seeded PRNG — returns a function that produces numbers in [0, 1) */
function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Days since RELEASE_DATE using local midnight */
export function getDayIndex(now: Date = new Date()): number {
  const release = new Date(RELEASE_DATE + 'T00:00:00');
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Round, not floor: a span crossing a daylight saving change is 23 or 25 hours
  // short of whole days, and flooring the 23-hour case repeats a puzzle.
  return Math.max(0, Math.round((today.getTime() - release.getTime()) / (1000 * 60 * 60 * 24)));
}

/** Local calendar date of a puzzle number (0-based) */
export function getDateForDay(dayIndex: number): Date {
  const date = new Date(RELEASE_DATE + 'T00:00:00');
  date.setDate(date.getDate() + dayIndex);
  return date;
}

/** Deterministic daily word from shuffled word list */
export function getDailyWord(dayIndex: number = getDayIndex()): string {
  // Use a fixed seed to shuffle the word list deterministically
  const rng = mulberry32(123456789);
  const shuffled = [...(words as string[])];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled[dayIndex % shuffled.length];
}

/** Deterministic seed for puzzle generation for today's puzzle */
export function getDailySeed(dayIndex: number = getDayIndex()): number {
  // Combine day index with a fixed salt for puzzle generation
  return (dayIndex * 2654435761 + 987654321) >>> 0;
}

/** Create a seeded RNG function for puzzle generation */
export function createSeededRng(seed: number): () => number {
  return mulberry32(seed);
}
