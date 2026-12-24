"""Gera a comparação das três lojas Bruma para uso offline ou para hospedagem."""
import argparse
import base64
import hashlib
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
cli.add_argument('--publicar', type=Path, metavar='PASTA',
                 help='Criar o comparador web em uma pasta vazia, mantendo a versão offline.')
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


CARREGADOR_OFFLINE = r'''const recursos = @recursos@;
const embutir = texto => texto.replace(/@@(\d+)@@/g, (_, i) => recursos[i]);
// O gerador lista as dependências de cada folha de estilo ou script antes do próprio arquivo.
recursos.forEach((dado, i) => {
  if (Array.isArray(dado)) {
    const [tipo, fonte] = dado;
    recursos[i] = 'data:' + tipo + ';charset=utf-8,' + encodeURIComponent(embutir(fonte)).replaceAll("'", '%27');
  }
});
const paginas = (@paginas@).map(embutir);'''


def ler(pasta, caminho):
    arquivo = (pasta / caminho).resolve(strict=True)
    if pasta not in arquivo.parents:
        raise ValueError(f'Recurso fora da loja: {arquivo}')
    return arquivo.read_bytes()


def publicar_loja(pasta, indice, nome, arquivos, origens):
    """Reúne os recursos de cada loja sem mudar a ordem dos estilos e scripts."""
    html = ler(pasta, 'index.html').decode()
    for tipo, padrao in (
        ('css', r'<link rel="stylesheet" href="([\w-]+\.css)">'),
        ('js', r'<script defer src="([\w-]+\.js)"></script>'),
    ):
        urls = re.findall(padrao, html)
        if not urls:
            raise ValueError(f'Faltam referências de {tipo} em {pasta.name}.')
        caminho = f'{nome}.{tipo}'
        blocos = [ler(pasta, url).decode() for url in urls]
        if tipo == 'css':
            css = '\n'.join(blocos).replace('assets/fontes/', 'fontes/')
            # Os elementos picture adicionados abaixo ficam sem caixa de layout.
            css = css.replace('.origem>img', '.origem>picture>img')
            css = css.replace('.mundo:nth-child(2)', '.cenario>picture:nth-child(2)>.mundo')
            arquivos[caminho] = (css + '\npicture.responsivo{display:contents}\n').encode()
        else:
            js = '\n;\n'.join(blocos)
            js = js.replace("'assets/imagens/' + id + '.webp'",
                            """document.querySelector('[data-lote="' + id + '"] img').src""")
            arquivos[caminho] = js.encode()
        html = re.sub(padrao, lambda m: m[0].replace(m[1], caminho) if m[1] == urls[0] else '', html)

    def guardar(caminho, saida):
        dados = ler(pasta, 'assets/' + caminho)
        if arquivos.setdefault(saida, dados) != dados:
            raise ValueError(f'Recursos compartilhados diferentes: {caminho}')

    for fonte in ('dm-sans', 'fraunces', 'instrument-serif', 'instrument-serif-italic'):
        caminho = f'fontes/{fonte}.woff2'
        guardar(caminho, caminho)
    for familia in ('dm-sans', 'fraunces', 'instrument-serif'):
        caminho = f'fontes/OFL-{familia}.txt'
        guardar(caminho, caminho)
    for icone in re.findall(r'href="assets/([\w-]+\.svg)"', html):
        guardar(icone, icone)
        html = html.replace('assets/' + icone, icone)

    def fonte_avif(base, original, media):
        origem = origens.get(base)
        variantes = (f'avif/{base}-mini.avif', f'avif/{base}.avif')
        if (not origem or hashlib.sha256(original).hexdigest() != origem['sha256']
                or not all((pastas[2] / 'assets' / url).is_file() for url in variantes)):
            print(f'Usando WebP atualizado em {nome}: {base}.webp')
            return ''
        for url in variantes:
            arquivos[url] = ler(pastas[2], 'assets/' + url)
        mini, grande = origem['mini'], origem['grande']
        escala = 0.5 if base in ('mantiqueira', 'caparao', 'cerrado') else 1
        return (f'<source type="image/avif"{media[0] if media else ""} '
                f'srcset="{variantes[0]} {mini}w, {variantes[1]} {grande}w" '
                f'sizes="{int(300 * escala)}px" data-escala="{escala}">')

    def foto(m):
        tag, caminho, base = m[0], m[1], m[2]
        original = ler(pasta, 'assets/' + caminho)
        reserva = f'imagens/{base}.webp'
        # Uma loja pode trocar uma foto sem obrigar as outras a fazer o mesmo.
        if arquivos.setdefault(reserva, original) != original:
            reserva = f'imagens/{nome}-{base}.webp'
            arquivos[reserva] = original
        tag = tag.replace('assets/' + caminho, reserva)
        media = re.search(r' media="[^"]+"', tag)
        fonte = fonte_avif(base, original, media)
        if media or base == 'serra':
            # A serra já usa picture com três enquadramentos.
            return fonte + tag
        if 'data-grao=' in tag and base != 'mantiqueira':
            tag = tag.replace('<img ', '<img fetchpriority="low" ')
        return '<picture class="responsivo">' + fonte + tag + '</picture>'

    html = re.sub(r'<(?:source|img)\b[^>]*?src(?:set)?="assets/((?:imagens/)?([\w-]+)\.webp)"[^>]*>', foto, html)
    if 'assets/' in html:
        raise ValueError(f'Referência sem destino em {pasta.name}.')
    # A sacola de cada versão é independente e só dura até recarregar a comparação.
    sacola = ('<script>if(window.frameElement && parent.sacolas)'
              f' Object.defineProperty(window,"localStorage",{{value:parent.sacolas[{indice}]}})</script>')
    arquivos[nome + '.html'] = html.replace('</head>', sacola + '\n</head>', 1).encode()
    return 'assets/' + nome + '.html'


def publicar(modelo, pasta):
    if pasta.exists() and (not pasta.is_dir() or any(pasta.iterdir())):
        cli.error('Use uma pasta de publicação nova ou vazia.')
    arquivos = {}
    origens = json.loads(ler(pastas[2], 'assets/avif/origens.json'))
    paginas = [publicar_loja(pastas[i], i, nome, arquivos, origens)
               for i, nome in enumerate(('original', 'motion', 'complete'))]
    for fonte in ('dm-sans', 'fraunces'):
        modelo = modelo.replace('@' + fonte + '@', 'assets/fontes/' + fonte + '.woff2')
    metas = """<link rel="canonical" href="https://cowboydev.com.br/bruma/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="Bruma Cafés · Compare três versões da loja">
<meta property="og:description" content="Explore os lotes de Minas Gerais e teste o guia de preparo nas três lojas de demonstração.">
<meta property="og:url" content="https://cowboydev.com.br/bruma/">
<meta property="og:image" content="https://cowboydev.com.br/bruma/assets/imagens/serra.webp">
<link rel="preload" as="font" type="font/woff2" href="assets/fontes/fraunces.woff2" crossorigin>"""
    modelo = modelo.replace('@metas@', metas).replace('@atributo@', 'src')
    modelo = modelo.replace('@licencas@', '[]').replace('@carregador@', 'const paginas = ' + serializar(paginas) + ';')
    for caminho, dados in arquivos.items():
        alvo = pasta / 'assets' / caminho
        alvo.parent.mkdir(exist_ok=True, parents=True)
        alvo.write_bytes(dados)
    (pasta / 'index.html').write_bytes(modelo.encode())
    print(f'Publicação da Bruma gerada em {pasta} ({len(arquivos) + 1} arquivos).')


def offline(modelo):
    paginas = [pagina(pasta, i) for i, pasta in enumerate(pastas)]
    licencas = dict.fromkeys(arquivo.read_text(encoding='utf-8')
                             for pasta in pastas for arquivo in sorted((pasta / 'assets').rglob('OFL*.txt')))
    for fonte in ('dm-sans', 'fraunces'):
        modelo = modelo.replace('@' + fonte + '@', uri(pastas[0] / 'assets/fontes' / (fonte + '.woff2')))
    modelo = modelo.replace('@metas@', '').replace('@atributo@', 'srcdoc')
    modelo = modelo.replace('@licencas@', serializar(list(licencas))).replace('@carregador@', CARREGADOR_OFFLINE)
    modelo = modelo.replace('@paginas@', serializar(paginas)).replace('@recursos@', serializar(list(recursos)))
    destino.write_text(modelo, encoding='utf-8')
    print(f'{destino} ({destino.stat().st_size / 1e6:.2f} MB)')


modelo = Path(__file__).with_name('modelo.html').read_text(encoding='utf-8')
if args.publicar:
    publicar(modelo, args.publicar)
else:
    offline(modelo)
