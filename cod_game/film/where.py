"""What differs from one computer to another: where the working files go, and what draws the picture."""
import os, sys

def _home():
    return '/tmp/cod-film' if sys.platform.startswith('linux') else os.path.join(os.path.expanduser('~'), 'cod-film')

WORK = (os.environ.get('COD_FILM_WORK') or _home()).replace('\\', '/')  # forward slashes do on Windows too, and JavaScript wants them

# A server has no graphics chip, so there the processor draws everything. A Mac or a PC has one: COD_FILM_GL=swiftshader does without it.
GL = os.environ.get('COD_FILM_GL') or {'darwin': 'metal', 'win32': 'd3d11'}.get(sys.platform, 'swiftshader')

def browser():
    """What to start Chromium with. The full one, out of sight, where there is a graphics chip: the small headless one may not use it."""
    args = ['--use-gl=angle', f'--use-angle={GL}', '--ignore-gpu-blocklist']
    return dict(args=[*args, '--enable-unsafe-swiftshader']) if GL == 'swiftshader' else dict(args=[*args, '--enable-gpu'], channel='chromium')

def browsers():
    """How many at once. Without a graphics chip, one for each core."""
    return max(1, int(os.environ.get('COD_FILM_BROWSERS') or (min(4, os.cpu_count() or 1) if GL == 'swiftshader' else 3)))

CHIP = "()=>{const g=document.createElement('canvas').getContext('webgl2'),x=g&&g.getExtension('WEBGL_debug_renderer_info');return g?String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)):'no WebGL2'}"
