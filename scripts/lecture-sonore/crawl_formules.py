"""Relève, pour les phrases qui retombent sur « voir la formule écrite », le texte affiché (\\uE000 = formule) et le contenu linéarisé de chaque formule.
Usage : python3 crawl_formules.py <port> <sortie.json> <id> [<id> ...]  (même prérequis que crawl.py)"""
import asyncio, json, re, sys
from playwright.async_api import async_playwright
import os
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else "/opt/pw-browsers/chromium")
JS = r"""
() => {
  const lin = n => {
    if (n.nodeType === 3) return n.nodeValue.trim();
    if (n.nodeType !== 1) return '';
    const t = n.nodeName.toLowerCase(), c = Array.from(n.childNodes).filter(x => x.nodeType === 1 || x.nodeValue.trim());
    const f = i => c[i] ? lin(c[i]) : '';
    if (t === 'mfrac') return '(' + f(0) + ')/(' + f(1) + ')';
    if (t === 'msub') return f(0) + '_' + f(1);
    if (t === 'msup') return f(0) + '^' + f(1);
    if (t === 'msubsup') return f(0) + '_' + f(1) + '^' + f(2);
    if (t === 'msqrt') return '√(' + c.map(lin).join('') + ')';
    if (t === 'annotation' || t === 'annotation-xml') return '';
    return c.map(lin).join(t === 'mrow' || t === 'math' ? '' : ' ');
  };
  const blocs = Array.from(document.querySelectorAll('[data-lecture]'));
  const res = [];
  const ph = window.__crawl.phrases();
  const pre = [];
  blocs.forEach(b => {
    let texte = ''; const maths = [];
    const aller = n => {
      if (n.nodeType === 3) { texte += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      const t = n.nodeName.toLowerCase();
      if (t === 'math') { texte += '\uE000'; maths.push(lin(n)); return; }
      if (['svg','script','style','button','input'].includes(t) || n.getAttribute('aria-hidden') === 'true') return;
      n.childNodes.forEach(aller);
    };
    aller(b);
    pre.push({ texte, maths });
  });
  ph.forEach(p => {
    if (!window.__tout && !/\uE000/.test(p.texte) && !/voir la formule/.test(p.parle)) return;
    for (const b of pre) {
      const i = b.texte.indexOf(p.texte);
      if (i < 0) continue;
      const avant = (b.texte.slice(0, i).match(/\uE000/g) || []).length;
      const dans = (p.texte.match(/\uE000/g) || []).length;
      res.push({ texte: p.texte, parle: p.parle, formules: b.maths.slice(avant, avant + dans), h: p.h });
      return;
    }
    res.push({ texte: p.texte, parle: p.parle, formules: null, h: p.h });
  });
  return res;
}
"""
async def une(browser, port, sim):
    pg = await browser.new_page(viewport={"width": 1100, "height": 900}); out = {}
    try:
        await pg.goto(f"http://localhost:{port}/?sim={sim}", wait_until="networkidle"); await pg.evaluate("window.__tout=%s" % ("true" if __import__("os").environ.get("TOUT") else "false")); await pg.wait_for_timeout(800)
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
                for r in await pg.evaluate(JS): out[r["h"]] = r
                ind = pg.get_by_role("button", name=re.compile(r"Indice"))
                if await ind.count() and await ind.first.is_enabled():
                    await ind.first.click(); await pg.wait_for_timeout(120)
                    for r in await pg.evaluate(JS): out[r["h"]] = r
    finally: await pg.close()
    return out
async def main(port, sortie, ids):
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox"])
        for s in ids:
            res[str(s)] = await une(b, port, s); print(s, len(res[str(s)]), flush=True)
        await b.close()
    json.dump(res, open(sortie, "w"), ensure_ascii=False, indent=1)
if __name__ == "__main__":
    asyncio.run(main(int(sys.argv[1]), sys.argv[2], [int(x) for x in sys.argv[3:]]))
