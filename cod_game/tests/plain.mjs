// Import this before anything else in a test that plays particular matches: it leaves only the ordinary kind of bot, so that a test of
// the arenas, guns and rules doesn't turn on what the bots bred last night happen to do (styles.js). Those have styles.test.js.
import { STYLES } from '../styles.js';

STYLES.splice(0, STYLES.length, { name: 'Plain', habits: {} });
