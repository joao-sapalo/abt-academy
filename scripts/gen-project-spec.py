"""Gera src/lib/project-<nome>.ts a partir de prisma/seed-data/<pasta>/projeto.json.
Uso: python3 scripts/gen-project-spec.py redes REDES_PROJECT project-redes
"""
import json, sys
pasta, const, ficheiro = sys.argv[1:4]
d = json.load(open(f'prisma/seed-data/{pasta}/projeto.json', encoding='utf-8'))
ori = [{'key': o['letra'], 'label': f"{o['letra']}. {o['titulo']}", 'note': (f"{o['paraQuem']}. {o['atencao']}" if o.get('atencao') else f"{o['paraQuem']}.").replace('..', '.')} for o in d['orientacoes']]
fields = [{'key': f['key'], 'label': f['label'], 'help': f['help'], 'min': f['min']} for f in d['fields']]
lv = lambda r: ' · '.join(f"{k.capitalize()} {v['pontos']}" for k, v in r.get('descritores', {}).items())
rub = [{'key': r['key'], 'max': r['max'], 'label': r['label'], 'check': r['check'] + (' (' + lv(r) + ')' if r.get('descritores') else '')} for r in d['rubric']]
assert sum(r['max'] for r in rub) == 100, sum(r['max'] for r in rub)
intro = '**' + d['title'] + '.** ' + d['descricao'] + '\n\n' + '\n'.join(f"{e['ordem']}. {e['titulo']}" for e in d['etapas']) + '\n\n' + '\n'.join('- ' + x for x in d['regras']) + '\n\n> ' + d['principio']
ts = f"import type {{ ProjectSpec }} from './project';\n\n// Gerado por scripts/gen-project-spec.py a partir de prisma/seed-data/{pasta}/projeto.json.\nexport const {const}: ProjectSpec = " + json.dumps({'intro': intro, 'orientations': ori, 'fields': fields, 'rubric': rub}, ensure_ascii=False, indent=2) + ";\n"
open(f'src/lib/{ficheiro}.ts', 'w', encoding='utf-8').write(ts)
print(ficheiro, len(fields), [r['max'] for r in rub])
