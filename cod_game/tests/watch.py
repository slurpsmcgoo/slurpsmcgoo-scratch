"""Watch bots play in a phone-sized browser, and say what went wrong: errors, slow frames, and whether the end came.

  python3 tests/watch.py city 120 '{"mode": "teams", "cods": 16, "guns": "all"}'      arena, seconds, rules

Needs what film/ needs (film/README.md). Nothing is drawn, so that it runs at full speed without a graphics chip: for pictures use film/make.py try."""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ARENA, SECONDS = (sys.argv[1] if len(sys.argv) > 1 else 'city'), int(sys.argv[2]) if len(sys.argv) > 2 else 60
RULES = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {'mode': 'teams', 'cods': 16, 'guns': 'all'}
BEFORE = """localStorage.setItem('cod-intro', '1'); globalThis.__codServer = '';
for (const k of ['drawElementsInstanced', 'drawArraysInstanced', 'drawElements', 'drawArrays']) WebGL2RenderingContext.prototype[k] = () => {};
window.seen = { frames: 0, slowest: 0 }; const ask = requestAnimationFrame.bind(window);
window.requestAnimationFrame = (f) => ask((t) => { const from = performance.now(); f(t); seen.frames++; if (seen.frames > 60) seen.slowest = Math.max(seen.slowest, Math.round(performance.now() - from)); });"""
START = """async ([map, rules]) => { const S = await import('./sim.js'), R = await import('./rules.js'), r = R.cleanRules({ tour: 0, ...rules });
  window.__cod.show(S.createGame({ map, rules: r, bots: r.cods, level: 'hard', seed: 3, ghost: true })); }"""
NOW = "(() => { const g = __cod.game(); return { ...seen, seconds: Math.round(g.t), codded: g.ents.reduce((n, e) => n + e.lost, 0), teams: g.teams, won: !!g.winner, menu: !document.getElementById('menu').hidden }; })()"


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def log_message(self, *a): pass
    def copyfile(self, source, out):
        try: super().copyfile(source, out)
        except ConnectionError: pass  # the film, which was skipped


async def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
        p = await (await b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)).new_page(); p.set_default_timeout(120000)
        wrong = []; p.on('pageerror', lambda e: wrong.append(str(e.stack)[:400])); p.on('console', lambda m: m.type == 'error' and 'Failed to load' not in m.text and wrong.append(m.text[:400]))
        await p.add_init_script(BEFORE); await p.goto(f'http://127.0.0.1:{server.server_port}/index.html')
        await p.wait_for_function("!document.body.classList.contains('loading')"); await p.evaluate("document.getElementById('dive').click(); setTimeout(() => document.getElementById('film-skip').click(), 400)"); await p.evaluate(START, [ARENA, RULES])
        await p.wait_for_timeout(SECONDS * 1000); now = await p.evaluate(NOW); print(json.dumps(now))
        if now['won'] and not now['menu']: wrong.append('It was won, and nobody was told.')
        for w in dict.fromkeys(wrong): print(f'{wrong.count(w)} times: {w}')
        await b.close(); sys.exit(bool(wrong))

asyncio.run(main())
