# =====================================================================
#  Memorias de Peón · PRUEBAS AUTOMÁTICAS
#  Uso, desde la carpeta de la app:   python3 pruebas/probar.py
#  Abre el navegador, pulsas «Empezar las pruebas» y dice qué va bien y qué falla. Ctrl+C para parar.
#  La app se sirve en este ordenador SIN cuenta ni nube y con datos de muestra (datos-prueba.json):
#  no toca los datos de nadie. No necesita instalar nada, solo Python 3.
# =====================================================================
import http.server, mimetypes, re, sys, threading, webbrowser
from pathlib import Path
from urllib.parse import unquote, urlsplit

AQUI = Path(__file__).resolve().parent
RAIZ, PUERTO = AQUI.parent, 8770   # y 8771 y 8772, para pasar tres partes a la vez en /tres
mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('application/wasm', '.wasm')
BIENVENIDA = '=== Ana\nHola, Ana: este es el mensaje de prueba.\n'


def archivo(ruta):
    """El contenido de una dirección: / son las pruebas y /app/ la app, puesta en modo sin cuenta."""
    if ruta in ('/', '/index.html'):
        return (AQUI / 'index.html').read_bytes(), 'text/html'
    if ruta == '/tres':
        return (AQUI / 'tres.html').read_bytes(), 'text/html'
    if not ruta.startswith('/app/'):
        return None
    nombre = ruta[5:] or 'index.html'
    if nombre == 'datos-regalo.json':
        return (AQUI / 'datos-prueba.json').read_bytes(), 'application/json'
    if nombre == 'bienvenidas.txt':
        return BIENVENIDA.encode(), 'text/plain'
    f = (RAIZ / nombre).resolve()
    if RAIZ not in f.parents or not f.is_file():
        return None
    datos = f.read_bytes()
    if nombre == 'js/modo.js':
        datos, n = re.subn(rb'export const REGALO = \w+;', b'export const REGALO = true;', datos)
        if n != 1:   # sin esto se abriría con cuenta y nube: mejor no servir nada
            print('js/modo.js ha cambiado: no se puede asegurar el modo sin cuenta. No se sirve.')
            return None
    if nombre == 'sw.js':
        datos = re.sub(rb"'mdp-(?:regalo-)?([\d.]+)'", rb"'mdp-regalo-\1'", datos, count=1)
    return datos, mimetypes.guess_type(nombre)[0] or 'application/octet-stream'


class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        r = archivo(unquote(urlsplit(self.path).path))
        datos, tipo = r or (b'No existe', 'text/plain')
        if tipo.startswith('text/') or tipo == 'application/json':
            tipo += '; charset=utf-8'
        self.send_response(200 if r else 404)
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(len(datos)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(datos)

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PUERTO), H)
    for n in (1, 2):
        threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PUERTO + n), H).serve_forever, daemon=True).start()
    if '--sin-abrir' not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(f'http://127.0.0.1:{PUERTO}/')).start()
    print(f'Pruebas en http://127.0.0.1:{PUERTO}/ o, más rápido, http://127.0.0.1:{PUERTO}/tres  (Ctrl+C para terminar)')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print('\nFin.')
