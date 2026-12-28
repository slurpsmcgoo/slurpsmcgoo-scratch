// Everything about a match that the menu can change. The first choice in each list isn't
// always the normal one: `normal` is. Values are plain, so they travel to guests as they are.
export const OPTIONS = [
  { id: 'mode', name: 'Mode', normal: 'solo', choices: [['solo', 'Every cod for itself'], ['teams', 'Teams'], ['flag', 'Capture the cod'], ['bomb', 'Search and destroy']] },
  { id: 'caps', name: 'Captures to win', normal: 3, choices: [[1, '1'], [3, '3'], [5, '5'], [10, '10']] },
  { id: 'rounds', name: 'Rounds to win', normal: 4, choices: [[2, '2'], [4, '4'], [6, '6'], [8, '8']] },
  { id: 'friendly', name: 'Friendly fire', normal: 0, choices: [[0, 'Off'], [1, 'On']] },
  { id: 'goal', name: 'Win at', normal: 15, choices: [[5, '5'], [10, '10'], [15, '15'], [25, '25'], [50, '50']] },
  { id: 'time', name: 'Time limit', normal: 0, choices: [[0, 'None'], [3, '3 minutes'], [5, '5 minutes'], [10, '10 minutes']] },
  { id: 'cods', name: 'Cod in the match', normal: 7, choices: [[2, '2'], [4, '4'], [7, '7'], [10, '10'], [12, '12'], [16, '16'], [24, '24'], [32, '32']] },
  { id: 'guns', name: 'Weapons', normal: 'pickups', choices: [['pickups', 'Find them'], ['all', 'Start with all'], ['gun', 'Cod gun only'], ['rails', 'Railcods only'], ['rockets', 'Rockets only'], ['shells', 'Shotguns only'], ['plates', 'Plates only'], ['watts', 'Microwaves only'], ['slaps', 'Slaps only']] },
  { id: 'ammo', name: 'Ammo', normal: 'normal', choices: [['normal', 'Normal'], ['bottomless', 'Bottomless clip'], ['endless', 'Endless everything']] },
  { id: 'nades', name: 'Grenades', normal: 2, choices: [[0, 'None'], [2, '2'], [5, '5']] },
  { id: 'back', name: 'Pickups return in', normal: 20, choices: [[8, '8 seconds'], [20, '20 seconds'], [45, '45 seconds']] },
  { id: 'armor', name: 'Cod shields', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'gold', name: 'Golden cod', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'dig', name: 'Destruction', normal: 1, choices: [[0, 'Off'], [1, 'On'], [1.6, 'Massive']] },
  { id: 'kegs', name: 'Exploding barrels', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'speed', name: 'Movement speed', normal: 1, choices: [[0.75, 'Slow'], [1, 'Normal'], [1.3, 'Fast'], [1.65, 'Very fast']] },
  { id: 'gravity', name: 'Gravity', normal: 1, choices: [[0.3, 'Moon'], [0.6, 'Low'], [1, 'Normal'], [1.6, 'Heavy']] },
  { id: 'slide', name: 'Sliding', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'damage', name: 'Damage', normal: 1, choices: [[0.5, 'Half'], [1, 'Normal'], [2, 'Double'], [5, 'One hit']] },
  { id: 'respawn', name: 'Respawn after', normal: 2.2, choices: [[1, '1 second'], [2.2, '2 seconds'], [5, '5 seconds']] },
  { id: 'streaks', name: 'Killstreaks', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
];
export const PRESETS = [
  ['Normal', {}],
  ['Insta-cod', { guns: 'rails', nades: 0, armor: 0, respawn: 1, speed: 1.3 }],
  ['Moon rockets', { guns: 'rockets', gravity: 0.3 }],
  ['Shotgun party', { guns: 'shells', nades: 0, respawn: 1 }],
  ['Dinner time', { guns: 'plates', nades: 0, respawn: 1 }],
  ['Slapfest', { guns: 'slaps', nades: 0, speed: 1.3 }],
];
/** A full set of rules from a partial, old or untrusted one. */
export const cleanRules = (from) => Object.fromEntries(OPTIONS.map((o) => [o.id, o.choices.some(([v]) => v === from?.[o.id]) ? from[o.id] : o.normal]));
/** What differs from normal, in words. */
export const describeRules = (rules) => OPTIONS.filter((o) => rules[o.id] !== o.normal).map((o) => `${o.name}: ${o.choices.find(([v]) => v === rules[o.id])[1].toLowerCase()}`);
