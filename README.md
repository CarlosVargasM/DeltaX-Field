# DeltaX-Field
Aplicación de recopilación y verificación de información en terreno, con funcionamiento sin conexión a Internet. Registra productores, cultivos, encuestas, fotografías, coordenadas, metadatos, condiciones ambientales y evidencias

## Validación local de observaciones sintéticas

Con Python 3.11 o posterior, `validate_observation(record)` en
`field_observation.py` recibe un diccionario y devuelve los errores por campo.
Si el registro es válido devuelve `{}`. Los campos adicionales se permiten.

| Campo | Regla |
| --- | --- |
| `producer_id` | Identificador del productor como texto no vacío. |
| `crop` | Cultivo como texto no vacío. |
| `latitude` | Latitud numérica en grados, de −90 a 90 inclusive. |
| `longitude` | Longitud numérica en grados, de −180 a 180 inclusive. |
| `observed_at` | Fecha y hora en formato `YYYY-MM-DDTHH:MM:SS` con `Z` o un desplazamiento `±HH:MM`. Admite de uno a seis decimales de segundo. |

Las pruebas usan datos sintéticos y se ejecutan sin conexión ni dependencias externas.

```sh
python3 -B -m unittest -v
```

## Aplicación web de captura

Abre la aplicación desde GitHub Pages o sirve el directorio local con
`python3 -B -m http.server 8765 --bind 127.0.0.1 --directory docs` y abre
`http://127.0.0.1:8765/`. La interfaz adaptable ofrece captura, validación,
filtro por origen y descarga JSON, en español e inglés.

Es una PWA estática. Tras una primera carga satisfactoria, el service worker
guarda los recursos estáticos para uso sin conexión. Los registros viven en
memoria y se pierden al recargar o cerrar la pestaña. La app no envía registros,
usa geolocalización ni almacena registros en el navegador. La descarga
predeterminada omite identificadores y coordenadas. Una descarga completa local
requiere confirmación. El JSON conserva el origen de cada registro y la versión
del esquema. El cultivo y la fecha sí se incluyen en la descarga predeterminada.

Los registros demo son sintéticos y los ingresados manualmente se identifican
como capturas locales sin verificación externa. La interfaz muestra el método,
la fecha y el estado de confianza. Esta etapa usa exclusivamente fixtures
sintéticos. El filtro opera por origen. El alcance actual cubre una observación
por registro y deja pendientes persistencia, permisos territoriales, mapas,
estadísticas históricas y proyecciones.

### Motor y fuentes

- `docs/engine.mjs` implementa validación de texto, comparación numérica de
  intervalos cerrados y validación de fecha mediante expresión regular y reglas
  del calendario gregoriano. Usa un perfil de fecha compatible con el
  validador Python, con hasta seis decimales y segundos de 00 a 59. La exportación
  proyecta una lista explícita de campos. El motor es independiente de la UI y
  no llama a motores comerciales, servicios ni bibliotecas.
- Las referencias primarias son [RFC 3339, §5.6](https://www.rfc-editor.org/rfc/rfc3339#section-5.6)
  para el formato temporal, [ECMAScript](https://tc39.es/ecma262/) para módulos
  y JSON, y las especificaciones del W3C de [Service Workers](https://w3c.github.io/ServiceWorker/)
  y [Web App Manifest](https://w3c.github.io/manifest/) para caché e instalación.
  Se usan como referencias, sin incorporar código ni textos de esas fuentes.
  No se agregan datasets, tipografías ni recursos externos.
- GitHub Pages sirve los archivos estáticos de `docs/`. El código Python se
  conserva como implementación y prueba local independiente. La documentación
  de GitHub Pages está en el [repositorio GitHub Docs](https://github.com/github/docs)
  bajo CC BY 4.0.

### Reproducción de pruebas

- `python3 -B -m unittest -v` con Python 3.12.
- `node --test tests/engine.test.mjs` con Node 24.
- Con el servidor local en marcha, instala Playwright 1.62.1 (Apache-2.0,
  solo pruebas), ejecuta `npx playwright install chromium` y comprueba la
  interfaz con `node tests/browser.cjs http://127.0.0.1:8765/`.
  `CHROMIUM_PATH` permite indicar un navegador ya instalado y
  `SCREENSHOT_PATH` guarda una captura de la demo sintética. El mismo script
  admite la URL de Pages para comprobar el sitio publicado.
