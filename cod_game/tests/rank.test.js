import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanName } from '../online.js';
import { START, cleanBoard, isId, mergeBoards, newId, settle, standings, titleOf } from '../rank.js';

const [A, B, C, D] = ['aaaaaaaaaaaa', 'bbbbbbbbbbbb', 'cccccccccccc', 'dddddddddddd'];
const p = (id, score, team = 0) => ({ id, name: id[0], score, lost: 1, team });

test('a win between equals moves 16 points, and beating someone better moves more', () => {
  const { board, change } = settle({}, [p(A, 15), p(B, 3)]);
  assert.deepEqual(change, { [A]: 16, [B]: -16 });
  assert.deepEqual([board[A].rating, board[A].wins, board[B].wins, board[B].games], [START + 16, 1, 0, 1]);
  const upset = settle({ [A]: { ...board[A], rating: 1300 }, [B]: board[B] }, [p(A, 3), p(B, 15)]);
  assert.ok(upset.change[B] > 25);
});
test('points are kept: what some gain, others lose', () => {
  for (const [people, winner] of [[[p(A, 9), p(B, 5), p(C, 5), p(D, 1)], null], [[p(A, 9, 0), p(B, 5, 1), p(C, 5, 0), p(D, 1, 1)], 1]]) {
    const { change } = settle({}, people, winner);
    assert.ok(Math.abs(Object.values(change).reduce((a, b) => a + b, 0)) <= 2);
  }
});
test('teams rise and fall together, whatever each scored', () => {
  const { change } = settle({}, [p(A, 0, 1), p(B, 20, 0), p(C, 2, 1)], 1);
  assert.ok(change[A] > 0 && change[A] === change[C] && change[B] < 0);
});
test('alone, or against yourself in another tab, nothing is ranked', () => {
  assert.deepEqual(settle({}, [p(A, 15)]).change, {});
  assert.deepEqual(settle({}, [p(A, 15), p(A, 3)]).change, {});
  assert.deepEqual(settle({}, [p(A, 15), { ...p(B, 1), id: null }]).change, {});
});
test('boards merge by most matches seen, and nonsense is dropped', () => {
  const r = (games, rating) => ({ name: 'x', rating, games, wins: 0, kills: 0, deaths: 0 });
  assert.equal(mergeBoards({ [A]: r(3, 1100) }, { [A]: r(5, 1200), [B]: r(1, 900) })[A].rating, 1200);
  assert.equal(mergeBoards({ [A]: r(5, 1100) }, { [A]: r(3, 1200) })[A].rating, 1100);
  assert.deepEqual(Object.keys(cleanBoard({ bad: r(1, 1), [A]: r(1, NaN), [B]: { ...r(1, 1000), wins: 9 }, [C]: { ...r(2, 1000), name: '<b>hi' } }, cleanName)), [C]);
  assert.deepEqual(cleanBoard(null, cleanName), {});
  assert.ok(isId(newId()) && newId() !== newId());
  assert.deepEqual(standings({ [A]: r(1, 900), [B]: r(1, 1100) }).map((q) => q.id), [B, A]);
  assert.equal(titleOf(START), 'Codling');
});
