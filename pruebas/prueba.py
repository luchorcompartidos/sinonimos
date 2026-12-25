"""Prueba de la app con la API simulada (definiciones inventadas, no son del diccionario).
Uso: python3 pruebas/prueba.py [carpeta para capturas]"""
import json, sys, pathlib, urllib.parse
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
def ac(n, d, s=(), a=(), cat="adjetivo", uso=(), ej=()):
    return dict(meaning_number=n, category="adjective", category_labels=[cat], usage_labels=list(uso), description=d, examples=list(ej),
                synonyms_v2=[dict(word=w, kind="related", **({"label": l} if l else {})) for w, l in s], synonyms=[w for w, _ in s], antonyms=list(a))
D = {
 "alegre": [dict(lemma="alegre", senses=[
    ac(1, "Que siente contento.", [("contento, contenta", ""), ("jovial", ""), ("chocho, chocha", "usado en América"), ("pipa", "coloquial, despectivo, etc.")], ["triste"], ej=["Un chico alegre."]),
    ac(2, "Que tiene colores vivos.", [("vistoso, vistosa", "")]), ac(3, "Sin <b>sinónimos</b>.", cat="adjetivo", uso=["poco usado"])],
    locutions=[dict(expression="alegre de cascos", senses=[ac(1, "Expresión de prueba.")])])],
 "contento": [dict(lemma="contento, contenta", senses=[ac(1, "Satisfecho y feliz.", [("feliz", "")])])],
 "feliz": [dict(lemma="feliz", senses=[ac(1, "Que tiene dicha.")])],
 "corriendo": [dict(lemma="correr", senses=[ac(1, "Ir de prisa.", [("trotar", "")], cat="verbo")])],
}
pedidos = []
def api(r):
    u = urllib.parse.urlparse(r.request.url); w = urllib.parse.unquote(u.path.split("/")[-1]); pedidos.append((w, u.query))
    H = {"Access-Control-Allow-Origin": "*"}
    if w == "tope": return r.fulfill(status=429, headers=H, json=dict(ok=False, error="RATE_LIMIT_EXCEEDED", retry_after=40))
    if w == "caida": return r.abort()
    if w not in D: return r.fulfill(status=404, headers=H, json=dict(ok=False, error="NOT_FOUND", suggestions=["alegre"]))
    r.fulfill(headers=H, json=dict(ok=True, data=dict(word=w, meanings=D[w], suggestions=None)))
ok = 0
def ver(c, t):
    global ok
    assert c, "FALLÓ: " + t
    ok += 1; print("ok", t)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--no-proxy-server"])
    def nueva(**k):
        c = b.new_context(viewport=dict(width=390, height=800), permissions=["clipboard-read", "clipboard-write"], **k)
        c.route("https://sin.test/**", lambda r: r.fulfill(path=RAIZ / "index.html", content_type="text/html"))
        c.route("https://rae-api.com/**", api); c.route("https://api.github.com/**", lambda r: r.fulfill(json=[]))
        g = c.new_page(); g.errores = []; g.on("pageerror", lambda e: g.errores.append(str(e))); g.goto("https://sin.test/"); return g
    foto = lambda g, n: CAP and g.screenshot(path=str(CAP / n))
    g = nueva(); foto(g, "1-inicio.png")
    ver(g.inner_text("#verBtn") .startswith("v"), "número de versión")
    g.fill("#contexto", "Estaba muy Alegre con la noticia."); g.fill("#palabra", " ALEGRE "); g.click("text=Buscar >> nth=0")
    g.wait_for_selector(".chip[data-chip]")
    ver(g.input_value("#hueco") == "Alegre", "resalta la palabra en la frase")
    ver("Coloquiales" in g.inner_text("#res") and "Usados en América" in g.inner_text("#res"), "agrupa por uso")
    ver(g.locator("#res details b").count() >= 1 and g.locator("#res b", has_text="sinónimos").count() == 0, "escapa HTML de la fuente")
    foto(g, "2-resultado.png")
    g.click(".chip >> text=contento"); g.wait_for_selector("#hojaCuerpo .def"); ver("Satisfecho" in g.inner_text("#hoja"), "definición del sinónimo"); foto(g, "3-definicion.png")
    g.click("#hojaCuerpo .w >> text=feliz"); g.wait_for_selector("text=Que tiene dicha."); ver(g.is_visible("#hojaAtras"), "definición de una palabra de la definición")
    g.click("#hojaAtras"); g.wait_for_selector("text=Satisfecho"); g.click("text=Usar «contenta»")
    ver(g.input_value("#hueco") == "Contenta" and not g.is_visible("#hoja"), "usa el femenino y respeta la mayúscula")
    ver(g.locator("#res .chip.on").count() == 1, "marca el sinónimo usado")
    g.fill("#hueco", "Contentas"); g.click("#copiarFrase"); g.wait_for_selector("text=Copiado")
    ver(g.evaluate("navigator.clipboard.readText()") == "Estaba muy Contentas con la noticia.", "copia la frase corregida a mano"); foto(g, "4-frase.png")
    g.click("#volverBtn"); ver(g.input_value("#hueco") == "Alegre", "vuelve a la original")
    n = len(pedidos); g.click(".chip >> text=contento"); g.wait_for_selector("text=Satisfecho"); ver(len(pedidos) == n, "no repite consultas")
    g.click("text=Buscar sus sinónimos"); g.wait_for_selector("#res >> text=Satisfecho"); g.go_back(); g.wait_for_selector("#res >> text=Que siente"); ver(g.input_value("#palabra") == "alegre", "el botón Atrás vuelve a la palabra anterior")
    g.fill("#contexto", "Vino corriendo a casa"); g.click(".tk >> text=corriendo"); g.wait_for_selector("text=es una forma de"); ver(g.input_value("#hueco") == "corriendo", "toca la palabra en la frase y la busca")
    g.fill("#palabra", "alegrre"); g.press("#palabra", "Enter"); g.click("[data-ir=alegre]"); g.wait_for_selector("text=Que siente"); ver(True, "sugiere si no existe")
    g.fill("#palabra", "feliz"); g.press("#palabra", "Enter"); g.wait_for_selector("text=no da sinónimos"); ver(True, "avisa si no hay sinónimos")
    g.fill("#palabra", "tope"); g.press("#palabra", "Enter"); g.wait_for_selector("text=Se llegó al límite"); foto(g, "5-limite.png")
    g.click("text=Cargar una clave"); g.fill("#clave", "abc"); g.click("#guardar"); g.click("text=Reintentar"); g.wait_for_timeout(200); ver(pedidos[-1] == ("tope", "api_key=abc"), "límite y clave propia")
    g.fill("#palabra", "caida"); g.press("#palabra", "Enter"); g.wait_for_selector("text=no respondió"); ver(True, "servicio caído")
    ver(g.evaluate("document.documentElement.scrollWidth <= innerWidth"), "sin desborde horizontal"); ver(not g.errores, "sin errores de script " + str(g.errores))
    g = nueva(color_scheme="dark"); g.fill("#contexto", "Estaba muy alegre con la noticia."); g.fill("#palabra", "alegre"); g.press("#palabra", "Enter"); g.wait_for_selector(".chip[data-chip]"); foto(g, "6-oscuro.png")
    b.close()
print(ok, "pruebas ok")
