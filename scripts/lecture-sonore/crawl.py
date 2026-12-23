"""Relève les phrases lues (texte prononcé + empreinte) de tous les parcours guidés des simulations données.
Usage : python3 crawl.py <port> <sortie.json> <id> [<id> ...]
Prérequis : site construit avec VITE_CRAWL=1 et servi sur le port (voir README.md).
Deux chargements indépendants ; on ne garde que les phrases présentes aux deux (les autres = textes variables : voix du navigateur)."""
import asyncio, json, re, sys
from playwright.async_api import async_playwright

import os
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else "/opt/pw-browsers/chromium")

async def phrases_sim(browser, port, sim):
    pg = await browser.new_page(viewport={"width": 1100, "height": 900})
    out = {}
    try:
        await pg.goto(f"http://localhost:{port}/?sim={sim}", wait_until="networkidle")
        await pg.wait_for_timeout(800)
        tab = pg.get_by_role("button", name="Parcours guidé", exact=True)
        if await tab.count(): await tab.first.click(); await pg.wait_for_timeout(300)
        labels = await pg.eval_on_selector_all("button", "els=>els.map(e=>e.innerText.trim())")
        parcours = [l for l in labels if re.match(r"^\d+\.\s", l)]
        for idx in (range(len(parcours)) if parcours else [None]):
            if idx is not None:
                await pg.get_by_role("button", name=parcours[idx]).first.click(); await pg.wait_for_timeout(400)
            if await pg.evaluate("typeof window.__crawl") != "object": continue
            n = await pg.evaluate("window.__crawl.n")
            for k in range(n):
                await pg.evaluate(f"window.__crawl.aller({k})"); await pg.wait_for_timeout(120)
                for ph in await pg.evaluate("window.__crawl.phrases()"): out[ph["h"]] = ph["parle"]
                ind = pg.get_by_role("button", name=re.compile(r"Indice"))
                if await ind.count() and await ind.first.is_enabled():
                    await ind.first.click(); await pg.wait_for_timeout(120)
                    for ph in await pg.evaluate("window.__crawl.phrases()"): out[ph["h"]] = ph["parle"]
    finally:
        await pg.close()
    return out

async def main(port, sortie, ids):
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox"])
        for sim in ids:
            a = await phrases_sim(b, port, sim); c = await phrases_sim(b, port, sim)
            fixes = {h: t for h, t in a.items() if h in c}
            res[str(sim)] = {"fixes": fixes, "variables": len(set(a) ^ set(c))}
            print(sim, "phrases fixes", len(fixes), "variables", res[str(sim)]["variables"], flush=True)
        await b.close()
    json.dump(res, open(sortie, "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    asyncio.run(main(int(sys.argv[1]), sys.argv[2], [int(x) for x in sys.argv[3:]]))
