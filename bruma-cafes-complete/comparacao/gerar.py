"""Gera um HTML autônomo para comparar as três lojas Bruma, sem alterar suas fontes."""
import argparse
import base64
import json
import mimetypes
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit


complete = Path(__file__).resolve().parents[1]
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('destino', type=Path, nargs='?', default=complete / 'comparar.html')
cli.add_argument('--original', type=Path, default=complete.parent / 'bruma-cafes')
cli.add_argument('--motion', type=Path, default=complete.parent / 'bruma-cafes-motion')
cli.add_argument('--complete', type=Path, default=complete)
args = cli.parse_args()
pastas = [caminho.resolve() for caminho in (args.original, args.motion, args.complete)]
destino = args.destino.resolve()
if (destino.suffix.lower() != '.html' or destino.name in ('index.html', 'modelo.html')
        or any(pasta in destino.parents for pasta in pastas[:2])):
    cli.error('Escolha outro arquivo .html para a saída, fora das lojas anteriores.')

# Imagens e fontes iguais nas três lojas ocupam uma única entrada no arquivo.
recursos = {}
tipos = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml'}


def registrar(dado):
    return '@@' + str(recursos.setdefault(dado, len(recursos))) + '@@'


def uri(arquivo):
    tipo = tipos.get(arquivo.suffix) or mimetypes.guess_type(arquivo.name)[0]
    if not tipo:
        raise ValueError(f'Formato desconhecido em {arquivo}')
    return f'data:{tipo};base64,' + base64.b64encode(arquivo.read_bytes()).decode('ascii')


def pagina(pasta, indice):
    def incluir(referencia, base=pasta):
        if referencia.startswith(('#', 'data:')):
            return referencia
        url = urlsplit(referencia)
        if url.netloc or url.scheme:
            raise ValueError(f'Recurso externo em {base}: {referencia}')
        arquivo = (base / unquote(url.path)).resolve()
        if pasta not in arquivo.parents:
            raise ValueError(f'Recurso fora da loja: {arquivo}')
        if arquivo.suffix == '.css':
            css = arquivo.read_text(encoding='utf-8')
            css = re.sub(r"""url\(\s*['"]?([^'")]+?)['"]?\s*\)""",
                         lambda m: 'url("' + incluir(m[1], arquivo.parent) + '")', css)
            return registrar(('text/css', css))
        if arquivo.suffix == '.js':
            js = arquivo.read_text(encoding='utf-8')
            # As duas primeiras sacolas montam o caminho a partir do nome do lote.
            js = js.replace("'assets/imagens/' + id + '.webp'",
                            """document.querySelector('[data-lote="' + id + '"] img').src""")
            js = re.sub(r"""(?<=['"`])(?:\./)?assets/[\w./-]+\.(?:webp|avif|svg|png|jpe?g)(?=['"`])""",
                        lambda m: incluir(m[0]), js)
            return registrar(('text/javascript', js))
        return registrar(uri(arquivo)) + (f'#{url.fragment}' if url.fragment else '')

    def atributo(m):
        nome, aspas, caminho = m.groups()
        # Preserve o crédito sem permitir recursos remotos na página autônoma.
        if nome.startswith('href') and caminho == 'https://cowboydev.com.br/':
            return m[0]
        if nome.startswith('srcset') and not caminho.startswith('data:'):
            caminho = re.sub(r'(^|,\s*)([^,\s]+)', lambda item: item[1] + incluir(item[2]), caminho)
        else:
            caminho = incluir(caminho)
        return nome + aspas + caminho + aspas

    html = (pasta / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r"""(?<=\s)((?:src|href|srcset|poster)\s*=\s*)(['"])(.+?)\2""", atributo, html)
    # As âncoras ficam no iframe. Cada versão mantém sua própria sacola em memória.
    cabeca = ('<head><base href="about:srcdoc">'
              f'<script>Object.defineProperty(window,"localStorage",{{value:parent.sacolas[{indice}]}})</script>')
    return html.replace('<head>', cabeca, 1)


def serializar(valor):
    return json.dumps(valor, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


paginas = [pagina(pasta, i) for i, pasta in enumerate(pastas)]
licencas = dict.fromkeys(arquivo.read_text(encoding='utf-8')
                         for pasta in pastas for arquivo in sorted((pasta / 'assets').rglob('OFL*.txt')))
modelo = Path(__file__).with_name('modelo.html').read_text(encoding='utf-8')
for fonte in ('dm-sans', 'fraunces'):
    modelo = modelo.replace('@' + fonte + '@', uri(pastas[0] / 'assets/fontes' / (fonte + '.woff2')))
modelo = modelo.replace('@licencas@', serializar(list(licencas)))
modelo = modelo.replace('@paginas@', serializar(paginas)).replace('@recursos@', serializar(list(recursos)))
destino.write_text(modelo, encoding='utf-8')
print(f'{destino} ({destino.stat().st_size / 1e6:.2f} MB)')
