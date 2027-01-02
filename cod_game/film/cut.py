"""The cut: which shot when, and every word on the screen. Times are seconds into the film.

The music (dive.mp3) decides them. It is quiet until 11.44, when the drum comes in, and every cut after that is on a kick: K(0) is the
first, and they are 1.4286 s apart. K(14.5) is halfway to the next. At K(29.5) it goes quiet again, which is where the logo is."""
K = lambda k: 11.44 + 1.428571 * k
END = 57.7
FPS = 30

# shot (shots/NAME.js), when it starts, and the first frame of it that is used (the ones before let the picture settle)
EDL = [
    ('deep', 0, 0),
    ('ramp', 8.2, 0),
    ('nestpov', K(2), 8),
    ('drop', K(3), 4),
    ('modern', K(4), 5),
    ('gillface', K(5), 4),
    ('scope', K(6), 4),
    ('lightsout', K(7), 8),
    ('pin', K(8), 6),
    ('slice', K(10), 8),
    ('crush', K(11), 8),
    ('collapse', K(12), 22),
    ('dress', K(14), 0),
    ('many', K(18), 2),
    ('king', K(20), 4),
    ('zombies', K(21), 4),
    ('terloo', K(22), 8),
    ('rally', K(23), 4),
    ('salvo', K(24), 4),
    ('frag', K(26), 7),
    ('club', K(28), 8),
    ('copter', K(28.5), 6),
    ('zap', K(29), 13),
    ('logo', K(29.5), 0),
]

def cuts():
    """(shot, first frame in the film, how many frames, first frame of the shot)"""
    at = [round(t * FPS) for _, t, _ in EDL] + [round(END * FPS)]
    return [(n, a, b - a, s) for (n, _, s), a, b in zip(EDL, at, at[1:])]

# from, to, words, size, height of their middle (of 720), kind: cap (plain), big, gold, logo. ^48 is raised.
TITLES = [
    (1.3, 3.5, 'Deep in the sea, all was calm.', 46, 610, 'cap'),
    (4.7, 6.55, 'The cod were at peace.', 46, 610, 'cap'),
    (6.95, 8.15, 'Then somebody found a gun.', 46, 610, 'cap'),
    (12.3, 14.2, 'C-DAY', 130, 595, 'big'),
    (K(3)+.1, K(4), 'THE NIGHT DROP', 96, 600, 'big'),
    (K(4)+.08, K(5), 'CODERN WARFARE', 100, 600, 'big'),
    (K(5)+.1, K(6), 'ALL GILLED UP', 100, 600, 'big'),
    (K(7)+.1, K(7)+.95, 'LIGHTS OUT', 100, 600, 'big'),
    (25.0-.35, K(10), 'CODDAYUM!', 104, 600, 'gold'),
    (K(10)+.1, K(11), 'COLD COD STEEL', 96, 600, 'big'),
    (K(11)+.35, K(12), 'FLATFISH', 104, 600, 'big'),
    (K(12)+.1, K(14), 'EVERYTHING BREAKS', 96, 600, 'big'),
    (K(18)+1.0, K(20), 'OVER 10^48 COD', 124, 330, 'big'),
    (K(18)+1.75, K(20), 'We counted.', 50, 440, 'cap'),
    (K(21)+.08, K(22), 'ZOMBIE COD', 104, 600, 'big'),
    (K(22)+.1, K(23), 'CODTERLOO', 104, 600, 'big'),
    (K(23)+.1, K(24), 'CODMARSH RALLY', 98, 600, 'big'),
    (K(24)+.25, K(26), 'DUCK. WELL, COD.', 92, 600, 'big'),
    (K(28)+.03, K(28.5), 'COD PARTY', 104, 600, 'big'),
    (K(29)+.4, K(29.5), 'DING!', 130, 600, 'gold'),
    (K(29.5)+.75, END, 'Get codded.', 84, 560, 'logo'),
    (K(29.5)+1.6, END, 'Free. In your browser. Slightly slimy.', 38, 636, 'cap'),
]
# what it says under the wardrobe, by turns, and the ranks that go by over it (from levels.js)
WARDROBE = ['LEVEL UP', 'HATS. SO MANY HATS.', 'DRESSED TO KRILL']
