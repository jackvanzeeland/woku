import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, reducer, loadOrCreateGame, getUnfinishedPastDay;
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

before(async () => {
  server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  ({ reducer, loadOrCreateGame, getUnfinishedPastDay } = await server.ssrLoadModule('/src/state/useGameState.ts'));
});
after(() => server.close());
beforeEach(() => store.clear());

const start = (dayIndex = 5) =>
  reducer(loadOrCreateGame({ dayIndex, isArchive: true }), { type: 'START_GAME' });

/** An empty cell in or out of the word line, with a wrong letter for it. */
function emptyCell(state, inWordLine) {
  const { grid, solution, symbolIds, wordRow, wordCol } = state.puzzle;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].isGiven || (r === wordRow || c === wordCol) !== inWordLine) continue;
      return { r, c, right: solution[r][c], wrong: symbolIds.find((s) => s !== solution[r][c]) };
    }
  }
}
const select = (state, { r, c }) => reducer(state, { type: 'SELECT_CELL', row: r, col: c });
const place = (state, symbolId) => reducer(state, { type: 'PLACE_SYMBOL', symbolId });

test('a wrong letter in the word line costs a minute once, however often it is tried', () => {
  const cell = emptyCell(start(), true);
  let state = place(select(start(), cell), cell.wrong);
  assert.equal(state.penalty, 60);
  state = place(state, cell.wrong);
  assert.equal(state.penalty, 60);
  state = place(reducer(state, { type: 'CLEAR_CELL' }), cell.wrong);
  assert.equal(state.penalty, 60);
  assert.equal(state.validationErrors[cell.r][cell.c], true);
});

test('undo takes back the letter but not the time', () => {
  const cell = emptyCell(start(), true);
  const state = reducer(place(select(start(), cell), cell.wrong), { type: 'UNDO' });
  assert.equal(state.playerGrid[cell.r][cell.c], null);
  assert.equal(state.penalty, 60);
});

test('undoing Auto Notes keeps its cost, and turning it back on is free', () => {
  let state = reducer(start(), { type: 'AUTO_NOTES' });
  assert.equal(state.penalty, 600);
  state = reducer(state, { type: 'UNDO' });
  assert.equal(state.autoNotesActive, false);
  assert.equal(state.penalty, 600);
  state = reducer(state, { type: 'AUTO_NOTES' });
  assert.equal(state.autoNotesActive, true);
  assert.equal(state.penalty, 600);
});

test('Auto Notes leaves out notes erased by hand', () => {
  let state = reducer(start(), { type: 'AUTO_NOTES' });
  const cell = emptyCell(state, false);
  const erased = state.notes[cell.r][cell.c][0];
  state = reducer(place(reducer(select(state, cell), { type: 'TOGGLE_NOTES_MODE' }), erased), { type: 'TOGGLE_NOTES_MODE' });
  const other = emptyCell(state, true);
  state = place(select(state, other), other.right);
  assert.equal(state.notes[cell.r][cell.c].includes(erased), false);
});

test('a finished game cannot be undone back into play', () => {
  const cell = emptyCell(start(), false);
  let state = place(select(start(), cell), cell.right);
  state = reducer(state, { type: 'GUESS_WORD', word: 'zzzzzzzzz' });
  assert.equal(state.gameStatus, 'lost');
  assert.equal(reducer(state, { type: 'UNDO' }).gameStatus, 'lost');
});

test("yesterday's unfinished puzzle moves to Past Puzzles when today's opens", () => {
  const yesterday = { ...start(5), penalty: 60 };
  store.set('woku-game-state', JSON.stringify(yesterday));
  assert.equal(getUnfinishedPastDay(6), 5);

  assert.equal(loadOrCreateGame({ dayIndex: 6, isArchive: false }).dayIndex, 6);
  store.set('woku-game-state', JSON.stringify(start(6)));
  assert.equal(getUnfinishedPastDay(6), 5);
  assert.equal(loadOrCreateGame({ dayIndex: 5, isArchive: true }).penalty, 60);
});

test('it does not replace a past puzzle already in progress', () => {
  store.set('woku-archive-state', JSON.stringify(start(2)));
  store.set('woku-game-state', JSON.stringify(start(5)));
  loadOrCreateGame({ dayIndex: 6, isArchive: false });
  assert.equal(getUnfinishedPastDay(6), 2);
});
