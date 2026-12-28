// Rankings without a server. Every device keeps a board, players swap boards when they meet
// online, and the newer entry for each player wins. Ratings are Elo: beating someone rated
// above you gains more than beating someone below. Built for friends: entries are trusted.
export const START = 1000;
const SWING = 32; // most one match can move a rating
const MOST = 60;
const TITLES = [[1400, 'Cod Almighty'], [1250, 'The Codfather'], [1150, 'Codmander'], [1070, 'Prize catch'], [980, 'Codling'], [900, 'Tiddler'], [-1e9, 'Bait']];
export const titleOf = (rating) => TITLES.find(([least]) => rating >= least)[1];
/** A device's own number. Random, and says nothing about who or where you are. */
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
export const isId = (v) => typeof v === 'string' && /^[a-z0-9]{12}$/.test(v);

const count = (v) => Number.isInteger(v) && v >= 0 && v < 1e6;
/** A tidy board from an untrusted one: { id: { name, rating, games, wins, kills, deaths } }. */
export function cleanBoard(from, cleanName) {
  const board = {};
  for (const [id, r] of Object.entries(from && typeof from === 'object' ? from : {}).slice(0, MOST)) {
    if (!isId(id) || !r || typeof r !== 'object' || !Number.isFinite(r.rating) || r.rating < 0 || r.rating > 4000) continue;
    if (![r.games, r.wins, r.kills, r.deaths].every(count) || r.wins > r.games) continue;
    board[id] = { name: cleanName(r.name), rating: Math.round(r.rating), games: r.games, wins: r.wins, kills: r.kills, deaths: r.deaths };
  }
  return board;
}
/** Both boards together. Whoever has seen more of a player's matches is right about them. */
export function mergeBoards(a, b) {
  const out = { ...a };
  for (const [id, r] of Object.entries(b)) if (!out[id] || r.games > out[id].games) out[id] = r;
  return Object.fromEntries(Object.entries(out).sort((p, q) => q[1].games - p[1].games).slice(0, MOST));
}
/** The board after a match. people: [{ id, name, score, lost, team }]. winner: the winning
 *  team, or null when everyone was alone. Returns { board, change: { id: points } }. */
export function settle(board, people, winner = null) {
  people = people.filter((p, i) => isId(p.id) && people.findIndex((q) => q.id === p.id) === i);
  const change = {};
  if (people.length < 2) return { board, change };
  const rated = (p) => board[p.id]?.rating ?? START;
  const top = Math.max(...people.map((p) => p.score));
  const out = { ...board };
  for (const p of people) {
    const rivals = people.filter((q) => q !== p && (winner === null || q.team !== p.team));
    let sum = 0;
    for (const q of rivals) {
      const got = winner === null ? (p.score === q.score ? 0.5 : +(p.score > q.score)) : +(p.team === winner);
      sum += got - 1 / (1 + 10 ** ((rated(q) - rated(p)) / 400));
    }
    change[p.id] = rivals.length ? Math.round((SWING * sum) / rivals.length) : 0;
    const was = board[p.id] ?? { games: 0, wins: 0, kills: 0, deaths: 0 };
    const won = winner === null ? p.score === top : p.team === winner;
    out[p.id] = { name: p.name, rating: Math.max(0, rated(p) + change[p.id]), games: was.games + 1, wins: was.wins + won, kills: was.kills + p.score, deaths: was.deaths + p.lost };
  }
  return { board: out, change };
}
/** Best first. */
export const standings = (board) => Object.entries(board).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.rating - a.rating || b.games - a.games);
