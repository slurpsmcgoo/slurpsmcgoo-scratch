"""The cut: which shot when, and every word on the screen. Times are seconds into the film.

The music decides them. It is quiet until 11.44, when the drum comes in, and every cut after that is on a kick: K(0) is the first, and they
are 1.4286 s apart. K(14.5) is halfway to the next. The film uses most of dive.mp3 but not all of it: SONG says which part plays when."""
K = lambda k: 11.44 + 1.428571 * k
END = 116.0
FPS = 30
# from when in the film, which beat of the song. In between it just goes on. Quiet at K(30), the second drop at K(32),
# quiet again in the landing craft at K(57), the last and biggest drop as its ramp falls at K(60), and the last note under the logo at K(70).
SONG = [(0, 0), (K(57), K(65)), (K(60), K(78)), (K(70), K(104))]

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
    ('drop', K(13), 4),
    ('gillface', K(15), 4),
    ('field', K(16), 4),
    ('lightsout', K(19), 4),
    ('terloo', K(22), 8),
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
    # what it does
    ('shelled', K(44), 4),
    ('c4', K(47), 4),
    ('hole', K(48), 5),
    ('sawn', K(49), 3),
    ('plume', K(50), 3),
    ('gunzoom', K(51), 3),
    ('gorezoom', K(52), 3),
    ('tankzoom', K(53), 3),
    ('battle', K(54), 3),
    # the end
    ('ramp', K(57), 0),
    ('nestpov', K(63), 8),
    ('ksmg', K(65), 2),
    ('kdouble', K(65.5), 3),
    ('kplate', K(66), 4),
    ('krocket', K(66.5), 2),
    ('kbetty', K(67), 9),
    ('kmini', K(68), 2),
    ('zap', K(68.5), 2),
    ('logo', K(70), 0),
]

def cuts():
    """(shot, first frame in the film, how many frames, first frame of the shot)"""
    at = [round(t * FPS) for _, t, _ in EDL] + [round(END * FPS)]
    return [(n, a, b - a, s) for (n, _, s), a, b in zip(EDL, at, at[1:])]

# from, to, words, size, height of their middle (of 720), kind: cap (plain), big, gold, logo. ^48 is raised.
TITLES = [
    (1.3, 3.4, 'Deep in the sea, all was calm.', 46, 610, 'cap'),
    (4.0, 6.2, 'The cod lived a dull life.', 46, 610, 'cap'),
    (9.3, 11.3, 'Then somebody found a gun.', 46, 610, 'cap'),
    (K(3)+.1, K(4), 'COLD COD STEEL', 96, 600, 'big'),
    (K(7)+.05, K(8), 'CODDAYUM!', 104, 600, 'gold'),
    (K(8)+.08, K(9), 'CODERN WARFARE', 100, 600, 'big'),
    (K(9)+.35, K(10), 'FLATFISH', 104, 600, 'big'),
    (K(13)+.1, K(15), 'THE NIGHT DROP', 96, 600, 'big'),
    (K(15)+.1, K(16), 'ALL GILLED UP', 100, 600, 'big'),
    (K(19)+.1, K(20), 'LIGHTS OUT', 100, 600, 'big'),
    (K(22)+.1, K(23), 'CODTERLOO', 104, 600, 'big'),
    (K(23)+.08, K(24), 'ZOMBIE COD', 104, 600, 'big'),
    (K(28)+.08, K(30), 'COD PARTY', 104, 100, 'big'),
    (K(30)+.2, K(32), 'COD SCHOOL', 92, 664, 'big'),
    (K(36)+.1, K(38), 'GUNS. ALL OF THEM COD.', 52, 60, 'big', 400),
    (K(38)+1.0, K(40), 'OVER 10^48 COD', 124, 330, 'big'),
    (K(38)+1.75, K(40), 'We counted.', 50, 440, 'cap'),
    (K(40)+.1, K(42), 'OVER 40 MAPS', 110, 600, 'big'),
    (K(42)+.1, K(44), 'OR MAKE YOUR OWN PLAICE', 76, 120, 'big'),
    (K(44)+.1, K(47), 'EVERYTHING BREAKS', 96, 628, 'big'),
    (K(50)+.7, K(51), 'SMOKE? COD.', 92, 610, 'big'),
    (K(51)+.7, K(52), 'GUN? COD.', 92, 610, 'big'),
    (K(52)+.7, K(53), 'BITS OF COD? COD.', 92, 610, 'big'),
    (K(53)+.7, K(54), 'TANK? STILL COD.', 92, 610, 'big'),
    (K(54)+.1, K(57), '64 COD. ONE POND.', 96, 610, 'big'),
    (K(60)+.3, K(62), 'C-DAY', 130, 595, 'big'),
    (K(68.5)+1.15, K(70), 'DING!', 130, 600, 'gold'),
    (K(70)+.55, END, 'Get codded.', 84, 530, 'logo'),
    (K(70)+1.3, END, 'Free in your browser.', 40, 602, 'cap'),
    (K(70)+2.1, END, 'Cod all the way down.', 40, 652, 'cap'),
]
# what it says under the wardrobe, by turns, and the ranks that go by over it (from levels.js)
WARDROBE = ['LEVEL UP', 'HATS. SO MANY HATS.', 'DRESSED TO KRILL']
