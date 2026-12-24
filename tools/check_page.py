# GPverse · Novanta — controllo nel browser (serve: pip install playwright && playwright install chromium)
# 1) apre index.html e raccoglie gli errori della pagina; 2) apre dist/novanta.html, crea una partita e preme Avanza 10 volte.
# Uso: python3 tools/check_page.py   → stampa "[]" e "V.x.y.z <club> function []" se va tutto bene
import asyncio, os, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto((R / 'index.html').as_uri()); await pg.wait_for_timeout(1500); print(errs)
        if (R / 'dist/novanta.html').exists():
            pg2 = await b.new_page(); e2 = []; pg2.on('pageerror', lambda e: e2.append(str(e)))
            await pg2.goto((R / 'dist/novanta.html').as_uri())
            await pg2.click('#bNew'); await pg2.click('#bGo'); await pg2.click('[data-c]')
            for i in range(10): await pg2.click('#cont')
            print(await pg2.evaluate("GAME.version+' '+S.clubs.length+' '+typeof playerEvents"), e2)
        await b.close()
asyncio.run(main())
