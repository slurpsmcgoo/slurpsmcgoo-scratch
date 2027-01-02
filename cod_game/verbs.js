// Who did what to whom, in words. Pure.
/** What each way of being codded is called. @ is where whoever it happened to goes: "gunned you down", not "gunned down you". Always say where. */
export const DEEDS = {
  shot: 'codded @', rail: 'spiked @', deep: 'bored a hole in @', bow: 'skewered @ to a wall', rocket: 'codsploded @', lob: 'codsploded @', nade: 'codsploded @', shell: 'blasted @', both: 'double-barrelled @', plate: 'sliced @', zap: 'cooked @', shatter: 'shattered @',
  mini: 'shredded @', smg: 'hushed @', snipe: 'sniped @', saw: 'sawed @ up', musket: 'shot @ down', codonet: 'ran @ through', slap: 'slapped @', keg: 'barrelled @', salvo: 'shelled @', copter: 'strafed @',
  tank: 'tanked @', dart: 'skewered @', mg: 'mowed @ down', squash: 'flattened @', garand: 'shot @', tommy: 'gunned @ down', karbine: 'picked @ off', mp: 'gunned @ down',
  rifle: 'gunned @ down', dmr: 'picked @ off', lmg: 'mowed @ down', sniper: 'sniped @', shotgun: 'blasted @', pistol: 'double-tapped @', phosphor: 'smoked @ out', codmore: 'gave @ codmore', codty: 'bounced @', teller: 'undermined @', charge: 'stuck it to @', sticky: 'got stuck on @', codotov: 'flambéed @', rubble: 'buried @',
  bite: 'bit @', spit: 'spat on @', pop: 'burst on @', slam: 'squashed @', sting: 'stung @',
};
/** "mowed Codford down". whom: a name, however it is to be shown. */
export const did = (how, whom) => (Object.hasOwn(DEEDS, how) ? DEEDS[how] : DEEDS.shot).replace('@', () => whom);
