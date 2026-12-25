"""Instalable (criterios de Chrome) y apertura sin conexión, con un servidor local."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f"http://localhost:{srv.server_port}/"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--no-proxy-server"]); c = b.new_context(viewport=dict(width=390, height=800)); g = c.new_page()
    err = []; g.on("pageerror", lambda e: err.append(str(e)))
    g.goto(U); g.evaluate("navigator.serviceWorker.ready.then(()=>1)"); g.reload()
    s = c.new_cdp_session(g); m = s.send("Page.getAppManifest"); assert not m["errors"], m["errors"]
    e = [x for x in s.send("Page.getInstallabilityErrors")["installabilityErrors"] if x["errorId"] != "in-incognito"]; assert not e, e
    print("ok instalable")
    g.evaluate("dispatchEvent(Object.assign(new Event('beforeinstallprompt'),{prompt(){window.pidio=1},userChoice:Promise.resolve()}))")
    g.click("#res [data-inst]"); assert g.evaluate("window.pidio") == 1; assert not g.is_visible("#res [data-inst]"); print("ok botón Instalar")
    g.click("#ajustesBtn"); assert g.is_visible("#instSin"); print("ok instrucciones en Ajustes")
    srv.shutdown(); srv.server_close(); c.set_offline(True); g.reload(); assert g.is_visible("#palabra"); print("ok abre sin conexión")
    assert not err, err; b.close()
