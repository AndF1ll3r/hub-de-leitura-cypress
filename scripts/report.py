"""Gera um relatório público sem logs, dados de requisições ou capturas."""
from datetime import datetime, timezone
from html import escape
from pathlib import Path
from os import getenv
import xml.etree.ElementTree as ET

rows = []
counts = dict(Aprovado=0, Falhou=0, Ignorado=0)
for file in sorted(Path("reports").glob("*.xml")):
    for case in ET.parse(file).iter("testcase"):
        status = "Aprovado"
        if case.find("failure") is not None or case.find("error") is not None:
            status = "Falhou"
        elif case.find("skipped") is not None:
            status = "Ignorado"
        counts[status] += 1
        name = escape(case.get("name", "Sem nome"))
        seconds = float(case.get("time") or 0)
        rows.append(f'<tr><td>{name}</td><td class="{status}">{status}</td><td>{seconds:.2f} s</td></tr>')

if not rows:
    raise SystemExit("Nenhum teste encontrado nos arquivos JUnit.")

title = escape(getenv("GITHUB_REPOSITORY", Path.cwd().name).split("/")[-1])
revision = escape(getenv("GITHUB_SHA", "local")[:8])
date = datetime.now(timezone.utc).strftime("%d/%m/%Y • %H:%M UTC")
summary = f"{len(rows)} testes · {counts['Aprovado']} aprovados · {counts['Falhou']} falhas · {counts['Ignorado']} ignorados"
print(summary)
Path("public").mkdir(exist_ok=True)
Path("public/index.html").write_text(f"""<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Resultados | {title}</title>
<style>
body{{font:16px/1.5 system-ui;color:#16304a;margin:5% auto;padding:0 4%;max-width:960px;overflow-wrap:anywhere}}
small,.Aprovado{{color:#006951;font-weight:bold}}.Falhou{{color:#ac202d}}.Ignorado{{color:#895800}}
p{{background:#e8f4f3;padding:16px;border-radius:8px}}table{{width:100%;border-collapse:collapse}}
td,th{{text-align:left;padding:12px 5px;border-bottom:1px solid #d5dfe4}}td:last-child{{white-space:nowrap}}
</style><small>CYPRESS / {revision} · {date}</small><h1>{title}</h1><p>{summary}</p>
<table><tr><th>Cenário</th><th>Resultado</th><th>Tempo</th></tr>{''.join(rows)}</table></html>""", encoding="utf-8")
