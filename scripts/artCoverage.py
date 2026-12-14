"""Generate a local, self-contained inspection sheet for the story's art coverage."""
from argparse import ArgumentParser
from base64 import b64encode
from html import escape
from pathlib import Path
import json

NAMES = {"vaelen": "Велен", "vespera": "Веспера", "astral": "Звёздные острова"}
STYLE = """
*{box-sizing:border-box}body{max-width:83rem;margin:auto;padding:1rem;background:#1a1e2b;color:#eee2cd;font:16px/1.6 system-ui}
a{color:#ebc57d}nav a{margin-right:1em}table{width:100%;border-collapse:collapse;line-height:1.35}
th,td{text-align:left;padding:.45rem;border-bottom:1px solid #525366}th[scope=row]{font-weight:550}
small,code{overflow-wrap:anywhere}code{color:#bfc3d3} .art{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:1rem}
figure{margin:0}figure img{display:block;width:100%;height:auto;border-radius:.2rem}figcaption{padding:.35rem 0}
.obs{background:#292c40;padding:.6rem 1rem;border-radius:.2rem}details{margin-top:1em}summary{cursor:pointer}
.mark{color:#ebce9a;font-size:.88rem}h1,h2,h3{font-family:Georgia,serif}section{margin:2rem 0}
"""
HEAD = """<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>Vaelen Loom · карта игровых рисунков</title><style>""" + STYLE + "</style>"


def src(public, url):
    f = public / url.lstrip("/")
    if not f.is_file() or f.suffix != ".webp":
        raise RuntimeError(f"Нет WebP: {f}")
    # Original, not a reconstruction; no outgoing calls from the sheet.
    return "data:image/webp;base64," + b64encode(f.read_bytes()).decode()


def counts(scenes):
    return sum(bool(s.get("dedicated")) for s in scenes), sum(bool(s.get("shared")) for s in scenes)


def render(doc, public):
    total = doc["summary"]
    rows = ["<h1>Карта игровых рисунков Vaelen Loom</h1>",
            f"<p class=obs>Проверено {total['scenes']} сюжетных узлов. "
            f"{total['readyFiles']} имеют собственный новый лист, {total['sharedScenes']} используют новый общий лист своей локации. "
            "Остальные показывают резервную графику. Видны спойлеры, спрятанные под заголовками.</p>",
            "<nav>" + " ".join(f'<a href="#{key}">{name}</a>' for key, name in NAMES.items()) + "</nav>"]
    actual = set()
    for world in doc["worlds"]:
        ident = world["id"]
        scenes = world["scenes"]
        dedicated, shared = counts(scenes)
        rows.extend([f'<section id="{ident}"><h2>{NAMES[ident]}</h2>',
                     f'<p>{len(scenes)} узлов: {dedicated} собственных листов, {shared} совместных, '
                     f'{len(scenes)-dedicated-shared} резервных.</p>',
                     '<details><summary>Посмотреть новые листы</summary><div class="art">'])
        for scene in scenes:
            path = scene.get("dedicated")
            if not path:
                continue
            if path in actual:
                raise RuntimeError(f"Новый лист дублируется: {path}")
            actual.add(path)
            name = escape(scene["location"])
            rows.append(f'<figure><img loading="lazy" src="{src(public, path)}" alt="{name}">'
                        f'<figcaption>{name}<br><code>{escape(scene["id"])}</code></figcaption></figure>')
        rows.extend(['</div></details><details><summary>Ведомость всех узлов</summary>',
                     '<table><thead><tr><th>Место и идентификатор</th><th>Вид кадра</th></tr></thead><tbody>'])
        for scene in sorted(scenes, key=lambda x: (x["location"], x["id"])):
            display = "Оригинал" if scene.get("dedicated") else "Общий лист этой локации" if scene.get("shared") else "Резерв"
            path = scene.get("dedicated") or scene.get("shared") or scene["fallback"]
            rows.append(f'<tr><th scope="row">{escape(scene["location"])}<br><code>{escape(scene["id"])}</code></th>'
                        f'<td><span class="mark">{display}</span><br><code>{escape(path)}</code></td></tr>')
        rows.append('</tbody></table></details></section>')
    if len(actual) != total["readyFiles"]:
        raise RuntimeError("Итог листов не совпадает с ведомостью")
    return HEAD + "\n".join(rows) + "\n</html>"


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--inventory", type=Path, default=Path("docs/art/INVENTORY.json"))
    p.add_argument("--public", type=Path, default=Path("public"))
    p.add_argument("--out", type=Path, required=True)
    opt = p.parse_args()
    opt.out.parent.mkdir(parents=True, exist_ok=True)
    opt.out.write_text(render(json.loads(opt.inventory.read_text()), opt.public), encoding="utf-8")
    print(opt.out.name, opt.out.stat().st_size)
