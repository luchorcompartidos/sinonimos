# DESARROLLO — Sinónimos

> Se carga solo en cada chat (lo importa `CLAUDE.md`). Corto y solo lo vigente. Lo terminado va a `CHANGELOG.md`.

## 1. Ficha rápida
| Campo | Valor |
|---|---|
| App | Sinónimos |
| Repo | luchorcompartidos/sinonimos |
| URL publicada | https://luchorcompartidos.github.io/sinonimos/ |
| Tipo | Web HTML + PWA (instalable) |
| Estado | Prototipo |
| Última versión (Release) | v0.0.2 — 2026-12-25 |
| Se conecta con | rae-api.com (no oficial) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |
| Guías del repo home que aplican | ESTANDAR-VERSIONES.md; GUIA-TECNICA.md: «Entorno de Claude para probar» y «Web instalable (PWA)» |

## 2. Etapa actual
**Etapa 1 — Búsqueda, sinónimos y definiciones**
- Objetivo: validar la fuente y tener una versión que funcione.
- En curso: Claude la probó publicada con datos reales («alegre», «contento», «corriendo»); falta la prueba del usuario.

## 3. Pendientes (en orden: el primero es la próxima tarea)
1. Prueba del usuario (v0.0.2) — listo cuando: instala la app en el celular, busca palabras reales, prueba un sinónimo en una frase y ve definiciones desde el celular.
2. Frase: conservar el reemplazo ya puesto al tocar otra palabra (hoy vuelve a la original) — listo cuando: se pueden cambiar dos palabras de la misma frase y copiarla con las dos.
3. Etapa 2, contexto avanzado: elegir tono (formal, coloquial, técnico, uso argentino) y ordenar los significados según la frase, sin IA.
4. Etapa 2, palabras sin sinónimos en la RAE: sumar una fuente abierta, siempre marcada como «no RAE».
5. Etapa 2: favoritos e historial.
6. Sumar la app a Mi Panel (planilla «Accesos») y a `mapa-apps.md` del repo home.

## 4. Decisiones vigentes
- 2026-12-25 Se hace en dos etapas; contexto por reglas y marcas del diccionario, sin IA.
- 2026-12-25 No se copia el diccionario: se consulta cada palabra en el momento, con enlace a dle.rae.es. En el dispositivo quedan solo las ya consultadas (200 como máximo, 30 días).
- 2026-12-25 No se ajusta solo género, número ni conjugación: la palabra resaltada en la frase se corrige a mano.

## 5. Datos técnicos de esta app
- Archivos principales: `index.html` (app + bloque de versión del estándar), `sw.js` (plantilla del repo home), `manifest.webmanifest`, `icono-*.png`.
- API: `GET https://rae-api.com/api/words/{palabra}`; especificación en `/openapi.json`. Verificado el 2026-12-25: permite uso desde otra web (CORS) en 200 y 404; acepta conjugaciones y plurales (devuelve el lema). La respuesta real trae campos que la especificación no lista (`lemma`, `sub_meaning`, `usage_labels`, `category_labels`, `kind`).
- Límites: sin clave 10/min y 100/día; con clave gratuita 60/min y 5.000/día (`?api_key=`; la carga el usuario en Ajustes, localStorage `sin_clave`; no se sube al repo).
- Cómo se publica: push a `main` → GitHub Pages («Deploy from a branch»).
- Cómo se prueba: `python3 pruebas/prueba.py [carpeta de capturas]` (Playwright, API simulada) y `python3 pruebas/prueba-pwa.py` (instalable y sin conexión).
- Releases: según `ESTANDAR-VERSIONES.md` del repo home.
