"""The cut: which shot when, and every word on the screen. Times are seconds into the film.

The music decides them. It is quiet until 11.44, when the drum comes in, and every cut after that is on a kick: K(0) is the first, and they
are 1.4286 s apart. K(14.5) is halfway to the next. The film uses most of dive.mp3 but not all of it: SONG says which part plays when."""
K = lambda k: 11.44 + 1.428571 * k
END = 118.9
FPS = 30
# from when in the film, which beat of the song. In between it just goes on. Quiet at K(30), drops at K(32) and K(48). At K(56) it skips 32
# beats, which puts it at the same place in the tune (the song goes round in eights), past its quiet middle and into its own last phrase at K(64),
# which ends under the logo at K(72).
SONG = [(0, 0), (K(56), K(88))]
# down to black and silence, and up again: when, how long it goes down, how long it comes up
FADES = []

# shot (shots/NAME.js), when it starts, and the first frame of it that is used (the ones before let the picture settle)
EDL = [
    # the hook
    ('life', 0, 0),
    ('barbel', 6.5, 0),
    ('jump', K(0), 2),
    ('slice', K(3), 8),
    ('frag', K(4), 7),
    ('pin', K(6), 6),
    # what there is to play
    ('modern', K(8), 5),
    ('crush', K(9), 8),
    ('king', K(10), 4),
    ('through', K(11.5), 3),
    ('gillface', K(13), 4),
    ('field', K(14), 4),
    ('lightsout', K(17), 4),
    ('terloo', K(20), 3),
    ('zombies', K(23), 4),
    ('copterout', K(24), 4),
    ('copterin', K(25), 4),
    ('rain', K(27), 4),
    ('club', K(28), 6),
    ('school', K(30), 6),
    # what is yours
    ('dress', K(32), 0),
    ('kit', K(36), 2),
    ('many', K(38), 2),
    ('maps', K(40), 0),
    ('maker', K(42), 6),
    ('battle', K(44), 3),
    # the landing, on the drop
    ('ramp', K(46), 43),
    ('nestpov', K(51), 8),
    # what it does
    ('shelled', K(52), 4),
    ('c4', K(54.5), 4),
    ('hole', K(55.5), 5),
    ('sawn', K(56.5), 3),
    ('plume', K(57.5), 3),
    ('gunzoom', K(58.5), 3),
    ('gorezoom', K(59.5), 3),
    ('tankzoom', K(61), 3),
    ('brick', K(62), 3),
    # the end
    ('ksmg', K(64), 2),
    ('kdouble', K(65), 3),
    ('kedge', K(65.5), 2),
    ('krocket', K(66.5), 2),
    ('kbetty', K(67), 9),
    ('ksaw', K(68), 3),
    ('kmini', K(69), 2),
    ('zap', K(70.5), 2),
    ('logo', K(72), 0),
]

def cuts():
    """(shot, first frame in the film, how many frames, first frame of the shot)"""
    at = [round(t * FPS) for _, t, _ in EDL] + [round(END * FPS)]
    return [(n, a, b - a, s) for (n, _, s), a, b in zip(EDL, at, at[1:])]

# from, to, words, size, height of their middle (of 720), kind: cap (plain), big, gold, logo. ^43 is raised.
TITLES = [
    (1.3, 3.4, 'Deep in the sea, all was calm.', 46, 610, 'cap'),
    (4.0, 6.2, 'The cod lived a dull life.', 46, 610, 'cap'),
    (9.3, 11.3, 'Until someone found Cod.', 46, 610, 'cap'),
    (K(0)+.15, K(2), 'DEATHMATCH', 100, 600, 'big'),
    (K(3)+.1, K(4), 'COLD COD STEEL', 96, 600, 'big'),
    (K(6)+1.3, K(8), 'CODDAYUM!', 104, 600, 'gold'),
    (K(8)+.08, K(9), 'CODERN WARFARE', 100, 600, 'big'),
    (K(13)+.1, K(14), 'ALL GILLED UP', 100, 600, 'big'),
    (K(17)+.1, K(18), 'LIGHTS OUT', 100, 600, 'big'),
    (K(20)+.1, K(22), 'CODTERLOO', 104, 600, 'big'),
    (K(23)+.08, K(24), 'ZOMBIE COD', 104, 600, 'big'),
    (K(28)+.08, K(30), 'COD PARTY', 104, 100, 'big'),
    (K(30)+.2, K(32), 'COD SCHOOL', 92, 664, 'big'),
    (K(36)+.1, K(38), 'GUNS. ALL OF THEM COD.', 52, 60, 'big', 400),
    (K(38)+1.0, K(40), 'OVER 10^43 COD', 124, 330, 'big'),
    (K(38)+1.75, K(40), 'We counted.', 50, 440, 'cap'),
    (K(40)+.1, K(42), 'OVER 40 MAPS', 110, 600, 'big'),
    (K(42)+.1, K(44), 'OR BUILD YOUR OWN', 92, 120, 'big'),
    (K(52)+.1, K(54.5), 'EVERYTHING BREAKS', 96, 628, 'big'),
    (K(57.5)+.7, K(58.5), 'SMOKE? COD.', 92, 610, 'big'),
    (K(58.5)+.7, K(59.5), 'GUN? COD.', 92, 610, 'big'),
    (K(62)+1.3, K(64), 'BRICKS? TECHNICALLY STILL COD.', 64, 610, 'big'),
    (K(59.5)+1.25, K(61), 'BITS OF COD? COD.', 92, 610, 'big'),
    (K(61)+.7, K(62), 'TANK? COD.', 92, 610, 'big'),
    (K(44)+.1, K(46), '64 COD. ONE POND.', 96, 610, 'big'),
    (K(72)+.55, END, 'Get codded.', 88, 545, 'logo'),
    (K(72)+1.3, END, 'getcodded.com', 64, 618, 'gold'),
    (K(72)+1.3, END, 'Free in your browser.', 34, 674, 'cap'),
]
# what it says under the wardrobe, by turns, and the ranks that go by over it (from levels.js)
WARDROBE = ['LEVEL UP', 'HATS. SO MANY HATS.', 'DRESSED TO KRILL']
