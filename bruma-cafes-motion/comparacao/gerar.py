"""Gera a comparação offline a partir dos arquivos locais originais, sem alterá-los."""
import argparse
import base64
import json
import mimetypes
from pathlib import Path
import re

motion = Path(__file__).resolve().parents[1]
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('destino', type=Path, nargs='?', default=motion / 'comparar.html', help='caminho completo do arquivo comparar.html')
cli.add_argument('--original', type=Path, default=motion.parent/'bruma-cafes')
cli.add_argument('--motion', type=Path, default=motion)
args = cli.parse_args()
recursos = {}


def uri(arquivo, dados=None):
    mime = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}.get(arquivo.suffix)
    mime = mime or mimetypes.guess_type(arquivo.name)[0]
    if dados is None:
        dados = arquivo.read_bytes()
    return f'data:{mime};base64,' + base64.b64encode(dados).decode('ascii')


def incluir(arquivo):
    if arquivo.suffix == '.css':
        css = arquivo.read_text(encoding='utf-8')
        css = re.sub(r"""url\(\s*['"]?((?!data:|#)[^'"\s)]+)['"]?\s*\)""",
                     lambda m: 'url("' + uri(arquivo.parent/m[1]) + '")', css)
        return uri(arquivo, css.encode())
    if arquivo.name == 'sacola.js':
        # A miniatura criada dinamicamente reutiliza o próprio recurso do catálogo.
        js = arquivo.read_text(encoding='utf-8').replace("'assets/imagens/' + id + '.webp'",
                                         """document.querySelector('[data-lote="' + id + '"] img').src""")
        return uri(arquivo, js.encode())
    return uri(arquivo)


def pagina(pasta):
    def embutir(m):
        # O crédito é um link de navegação. Não tente carregar o site como arquivo.
        if m[1].startswith('href') and m[3] == 'https://cowboydev.com.br/':
            return m[0]
        caminho = pasta / m[3].split('?')[0]
        dados = incluir(caminho)
        numero = recursos.setdefault(dados, len(recursos))
        return m[1] + m[2] + f'@@{numero}@@' + m[2]

    html = (pasta/'index.html').read_text(encoding='utf-8')
    # Mantém a ordem e defer dos scripts. Âncoras continuam dentro do srcdoc.
    html = html.replace('<head>', '<head><base href="about:srcdoc">', 1)
    return re.sub(r"""(\b(?:src|srcset|href)=)(["'])((?!#|about:|data:)[^"']+)\2""", embutir, html)


def serializar(valor):
    return json.dumps(valor, ensure_ascii=False).replace('<', r'\u003c')


paginas = [pagina(pasta) for pasta in (args.original, args.motion)]
modelo = Path(__file__).with_name('modelo.html').read_text(encoding='utf-8')
fontes = args.original/'assets/fontes'
for familia in ('dm-sans', 'fraunces'):
    modelo = modelo.replace('@' + familia + '@', uri(fontes/(familia + '.woff2')))
modelo = modelo.replace('@paginas@', serializar(paginas)).replace('@recursos@', serializar(list(recursos)))
licencas = [arq.read_text(encoding='utf-8') for arq in sorted(fontes.glob('OFL-*.txt'))]
modelo = modelo.replace('@licencas@', serializar(licencas))
args.destino.write_text(modelo, encoding='utf-8')
print(f'{args.destino} ({args.destino.stat().st_size / 1e6:.2f} MB)')
