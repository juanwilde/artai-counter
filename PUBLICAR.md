# Publicar versiones del contador

Los usuarios reciben un `.zip`. Al abrir la app con internet, comprueba si hay
una versión nueva y muestra un aviso con el botón **Descargar**. Sin internet no
hace nada y funciona igual.

Todo vive en este repo (`juanwilde/artai-counter`, público):
- `version.json` en `main`: lo que consulta la app al abrirse.
- Las **Releases**, con el `.zip` adjunto.

Enlace fijo de descarga (siempre la última versión):
https://github.com/juanwilde/artai-counter/releases/latest/download/artai-counter.zip

No hace falta configurar nada: la Action usa su propio token.

## Publicar una versión

1. GitHub > `juanwilde/artai-counter` > **Actions** > **Publicar versión** > **Run workflow**.
2. Escribe la versión (`X.Y.Z`, mayor que la actual) y, opcionalmente, las
   novedades (salen en el aviso de la app).
3. La Action:
   - sube `APP_VERSION` en `counter.js`, los `?v=` de `counter.html` y
     `version.json`, y hace commit `Release vX.Y.Z` + tag en `main`
     (haz `git pull` después);
   - genera `artai-counter.zip` (HTML, CSS, JS, logo y `LEEME.txt`) y crea la
     Release con él.

El aviso puede tardar hasta ~5 minutos en aparecer (caché de GitHub).

Funciona desde cualquier sistema (Windows, Mac, el móvil): solo hace falta el
navegador.

**Qué número usar:** el tercero para arreglos (1.4.0 → 1.4.1), el segundo para
novedades (1.4.1 → 1.5.0).

## Para los usuarios

Las instrucciones van dentro del zip en `LEEME.txt`. Lo importante:
- Abrir `counter.html` con Chrome o Edge.
- Para actualizar, descomprimir el zip nuevo **encima de la misma carpeta**.
- El historial se guarda en el navegador: exportar el Excel antes de actualizar
  y al terminar cada competición.

## Probar el paquete en local (opcional, Mac/Linux)

`.github/release/build.sh 1.5.0` sube la versión en los archivos y genera
`dist/artai-counter.zip`. Ojo: modifica `counter.js` y `counter.html`; deshaz
con `git checkout counter.js counter.html` si solo era una prueba.
