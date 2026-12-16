import { BOX_SIZE, GRID_SIZE } from './constants';
import { formatTime } from './history';
import type { GuessResult, Puzzle, SymbolId } from './types';

const GUESS_SQUARES: Record<GuessResult[number], string> = {
  correct: '🟩',
  present: '🟨',
  absent: '⬛',
};

interface ShareInput {
  status: 'won' | 'lost';
  dayIndex: number;
  elapsed: number;
  penalty: number;
  puzzle: Puzzle;
  playerGrid: (SymbolId | null)[][];
  guessResult: GuessResult | null;
  origin: string;
}

/**
 * One square per 3x3 box: green when the box is fully right, yellow when the
 * player got at least one of its open cells right, white otherwise. It shows
 * how far the grid got without giving away any letters.
 */
export function buildBoxGrid(puzzle: Puzzle, playerGrid: (SymbolId | null)[][]): string[] {
  const rows: string[] = [];
  for (let br = 0; br < GRID_SIZE; br += BOX_SIZE) {
    let line = '';
    for (let bc = 0; bc < GRID_SIZE; bc += BOX_SIZE) {
      let allRight = true;
      let anyOpenRight = false;
      for (let r = br; r < br + BOX_SIZE; r++) {
        for (let c = bc; c < bc + BOX_SIZE; c++) {
          const right = playerGrid[r][c] === puzzle.solution[r][c];
          if (!right) allRight = false;
          if (right && !puzzle.grid[r][c].isGiven) anyOpenRight = true;
        }
      }
      line += allRight ? '🟩' : anyOpenRight ? '🟨' : '⬜';
    }
    rows.push(line);
  }
  return rows;
}

export function buildShareText(input: ShareInput): string {
  const { status, dayIndex, elapsed, penalty, puzzle, playerGrid, guessResult, origin } = input;
  const lines = [
    status === 'won' ? `Woku #${dayIndex + 1} ✅ ${formatTime(elapsed)}` : `Woku #${dayIndex + 1} ❌`,
    ...buildBoxGrid(puzzle, playerGrid),
  ];
  if (guessResult) {
    lines.push(`🎯 ${guessResult.map((r) => GUESS_SQUARES[r]).join('')}`);
  } else if (status === 'won') {
    lines.push('🧩 Solved the word line');
  }
  if (penalty > 0) lines.push(`⏱️ +${formatTime(penalty)} in hints`);
  lines.push('', `${origin}/`);
  return lines.join('\n');
}
