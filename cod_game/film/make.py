#!/usr/bin/env python3
"""Films the intro. From cod_game/:

  python3 film/make.py check              is everything here, and what draws the picture?
  python3 film/make.py setup              a copy of the game to film, the title font and the sounds
  python3 film/make.py try pin 3 17 40    quick look: those frames of a shot, side by side in try.jpg (or several: try pin:3,17 slice:20)
  python3 film/make.py render pin slice   film those shots in full (no names: every shot not filmed yet)
  python3 film/make.py build              words, sound and cut: writes intro.mp4, and storyboard.jpg

Everything it makes along the way is in $COD_FILM_WORK (/tmp/cod-film, or cod-film in your home folder on a Mac or in Windows)."""
import asyncio, base64, functools, http.server, os, pathlib, shutil, subprocess, sys, tarfile, threading, time

if os.name == 'nt' and not sys.flags.utf8_mode:  # or it would read the files in the old Windows alphabet
    sys.exit(subprocess.run([sys.executable, '-X', 'utf8', *sys.argv], env={**os.environ, 'PYTHONUTF8': '1'}).returncode)

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from cut import FPS, cuts
from where import CHIP, GL, WORK, browser, browsers
FONT = '@fontsource/baloo-2@6.0.3'


def copy_game():
    import hooks
    to = f'{WORK}/game'; shutil.rmtree(to, ignore_errors=True); os.makedirs(to)
    for f in os.listdir(GAME):
        if f.endswith(('.js', '.html', '.mp3', '.png')): shutil.copy(f'{GAME}/{f}', to)
    main = hooks.apply(open(f'{GAME}/main.js').read()); open(f'{to}/main.js', 'w').write(main)
    shutil.copy(f'{HERE}/rig.js', to)
    look = hooks.apply_gl(open(f'{GAME}/gl.js').read()); open(f'{to}/gl.js', 'w').write(look)


def setup():
    copy_game()
    if not os.path.exists(f'{WORK}/font.ttf'):
        from fontTools.ttLib import TTFont
        os.makedirs(f'{WORK}/font', exist_ok=True)
        name = subprocess.run([shutil.which('npm') or 'npm', 'pack', FONT], cwd=f'{WORK}/font', capture_output=True, text=True, check=True).stdout.split()[-1]
        with tarfile.open(f'{WORK}/font/{name}') as t: t.extractall(f'{WORK}/font', filter='data')
        f = TTFont(f'{WORK}/font/package/files/baloo-2-latin-800-normal.woff2'); f.flavor = None; f.save(f'{WORK}/font.ttf')
    os.makedirs(f'{WORK}/sfx', exist_ok=True)
    subprocess.run(['node', '--input-type=module', '-e', f'''
import {{ writeFileSync }} from 'node:fs'; import * as V from '{pathlib.Path(GAME, 'voice.js').as_uri()}';
const save = (n, b) => {{ const d = Buffer.from(b, 'base64'); writeFileSync('{WORK}/sfx/' + n + (d.slice(0, 4).toString() === 'RIFF' ? '.wav' : '.mp3'), d); }};
for (const k of ['VOICE', 'GUNS', 'SHOTGUN']) for (const [n, b] of Object.entries(V[k])) if (typeof b === 'string') save(k + '_' + n, b);
save('SLAP', V.SLAP); save('DAYUM', V.DAYUM);'''], check=True)
    print('ready in', WORK)


def source(name):
    """A shot, after the file it says it starts from, if it does: // @scene is shots/_scene.js."""
    js = open(f'{HERE}/shots/{name}.js').read(); first = js.split('\n', 1)[0]
    return (open(f'{HERE}/shots/_{first[4:].strip()}.js').read() if first.startswith('// @') else '') + js


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}  # Windows may have its own idea
    def log_message(self, *a): pass


async def film(jobs):
    """jobs: [(shot, how many frames, which to keep, folder)]"""
    from playwright.async_api import async_playwright
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=f'{WORK}/game'))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        left = sorted(jobs, key=lambda j: -j[1])  # the longest first, in a few browsers at once (where.py)

        async def work():
            b = await pw.chromium.launch(**browser())
            while left:  # a page each: what a shot looks like must not depend on those before it
                name, frames, keep, out = left.pop(0)
                p = await (await b.new_context(viewport=dict(width=1280, height=720), bypass_csp=True)).new_page(); p.set_default_timeout(300000)
                wrong = []; p.on('pageerror', lambda e: wrong.append((e.stack or str(e))[:500]))
                await p.add_init_script("window.FILM=true;{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;Date.now=()=>1.8e12}globalThis.__codServer='';for(const [k,v] of Object.entries({'cod-alone':'1','cod-look':'2','cod-map':'flats','cod-intro':'1'}))localStorage.setItem(k,v)")
                await p.goto(f'http://localhost:{server.server_port}/'); await p.wait_for_function("!document.body.classList.contains('loading')")
                await p.evaluate("()=>{document.body.classList.remove('gated')}")
                await p.add_script_tag(url='/rig.js', type='module'); await p.wait_for_function('!!window.F')
                shutil.rmtree(out, ignore_errors=True); os.makedirs(out); began = time.time()
                await p.evaluate("()=>{window.CAM=window.SCENE=window.EACH=null;window.NOGUN=true}")
                try: await p.evaluate('async()=>{' + source(name) + '\n}')
                except Exception as x: print(f'{name}: {str(x)[:500]}', flush=True); await p.context.close(); continue
                for i in range(frames):
                    d = await p.evaluate("([i,step,want])=>{window.EACH?.(i*step,i);if(window.BUMP){window.BUMP=false;FILMUPD(1/60)}const n=step*(window.RATE?.(i*step)??1);if(!want&&i){FILMUPD(n);return ''}FILMSTEP(n);return document.querySelector('#view').toDataURL('image/jpeg',.95)}", [i, 1 / FPS, i in keep])
                    if i not in keep: continue  # the first is always drawn: that is when the arena is built, and the floor cleaned
                    if d and await p.evaluate('!!window.PAGE'): await p.screenshot(path=f'{out}/{i:04d}.jpg', type='jpeg', quality=95)  # the shot wants the page too, not only what is drawn on the canvas
                    elif d: open(f'{out}/{i:04d}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
                print(f'{name}: {len(keep)} frames in {time.time() - began:.0f} s', *wrong[:2], await p.evaluate('window.say') or '', flush=True)
                await p.context.close()
            await b.close()

        await asyncio.gather(*(work() for _ in range(min(len(left), browsers()))))


async def chip():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b = await pw.chromium.launch(**browser()); p = await b.new_page(); what = await p.evaluate(CHIP); await b.close(); return what


def check():
    """Everything it needs, and whether the graphics chip is really used."""
    bad = 0
    for name in ('ffmpeg', 'node', 'npm'):
        at = shutil.which(name); bad += not at; print(f'{name}: {at or "MISSING"}')
    for name in ('playwright', 'PIL', 'numpy', 'fontTools', 'brotli'):
        try: __import__(name); print(f'{name}: yes')
        except ImportError: bad += 1; print(f'{name}: MISSING (pip install -r film/requirements.txt)')
    try: what = asyncio.run(chip())
    except Exception as x: what = None; bad += 1; print(f'Chromium: does not start (python -m playwright install chromium)\n{str(x)[:400]}')
    if what:
        print(f'drawn by: {what}')
        if GL != 'swiftshader' and any(q in what.lower() for q in ('swiftshader', 'llvmpipe', 'basic render')): bad += 1; print('That is the processor, not the graphics chip, so it will be slow. See "On your own computer" in film/README.md.')
    print('working files:', WORK, '| browsers at once:', browsers()); sys.exit(bool(bad))


def sheet(files, out, wide=5, w=360, h=203):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (w * wide, h * ((len(files) + wide - 1) // wide)))
    for i, (f, say) in enumerate(files):
        q = Image.open(f).convert('RGB').resize((w, h)); d = ImageDraw.Draw(q); d.rectangle((0, 0, 8 + 7 * len(say), 15), fill=(0, 0, 0)); d.text((4, 2), say, fill='yellow'); im.paste(q, (i % wide * w, i // wide * h))
    im.save(out, quality=82)


def build():
    out = f'{WORK}/out'; shutil.rmtree(out, ignore_errors=True); n = sum(c[2] for c in cuts()); half = n // 2
    run = [subprocess.Popen([sys.executable, f'{HERE}/titles.py', str(a), str(b), out]) for a, b in ((0, half), (half, n))]
    if any(r.wait() for r in run): sys.exit(1)
    subprocess.run([sys.executable, f'{HERE}/sound.py'], check=True)
    pics = ['-framerate', str(FPS), '-i', f'{out}/%05d.jpg']; code = ['-c:v', 'libx264', '-preset', 'slower', '-b:v', '1080k', '-maxrate', '2400k', '-bufsize', '4800k', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '90']
    ff = ['ffmpeg', '-y', '-v', 'error']; log = ['-passlogfile', f'{WORK}/pass']
    subprocess.run([*ff, *pics, *code, '-pass', '1', *log, '-an', '-f', 'mp4', os.devnull], check=True)
    subprocess.run([*ff, *pics, '-i', f'{WORK}/mix.wav', *code, '-pass', '2', *log, '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', f'{GAME}/intro.mp4'], check=True)
    board = [(f'{out}/{at + int(length * q):05d}.jpg', f'{(at + int(length * q)) / FPS:.1f} s {name}') for name, at, length, _ in cuts() for q in ((.12, .3, .5, .7, .92) if length > 150 else (.3, .75))]
    sheet(board, f'{HERE}/storyboard.jpg', 6, 300, 169)
    print(f'{os.path.getsize(f"{GAME}/intro.mp4") / 1e6:.1f} MB')


if __name__ == '__main__':
    what, names = (sys.argv[1] if len(sys.argv) > 1 else ''), sys.argv[2:]
    if what == 'check': check()
    elif what == 'setup': setup()
    elif what == 'try' and names:
        if ':' not in names[0]: names = [f'{names[0]}:{",".join(names[1:]) or "3,15,30,45"}']
        want = [(n, [int(v) for v in f.split(',')]) for n, f in (q.split(':') for q in names)]; copy_game()
        asyncio.run(film([(n, max(k) + 1, k, f'{WORK}/try/{n}') for n, k in want])); sheet([(f'{WORK}/try/{n}/{i:04d}.jpg', f'{n} {i}') for n, k in want for i in k if os.path.exists(f'{WORK}/try/{n}/{i:04d}.jpg')], f'{WORK}/try.jpg'); print(f'{WORK}/try.jpg')
    elif what == 'render':
        done = lambda n, l: os.path.isdir(f'{WORK}/shots/{n}') and len(os.listdir(f'{WORK}/shots/{n}')) >= l
        jobs = [(n, s + l, range(s, s + l), f'{WORK}/shots/{n}') for n, _, l, s in cuts() if (n in names if names else not done(n, l))]
        copy_game(); asyncio.run(film(jobs))
    elif what == 'build': build()
    else: print(__doc__)
