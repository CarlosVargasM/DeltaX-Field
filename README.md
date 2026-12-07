# DeltaX-Field
Aplicación de recopilación y verificación de información en terreno, con funcionamiento sin conexión a Internet. Registra productores, cultivos, encuestas, fotografías, coordenadas, metadatos, condiciones ambientales y evidencias

## Aplicación

Sirve este directorio con `python3 -m http.server 8150` y abre `http://localhost:8150`. Selecciona el país y sigue los requisitos de carga de la interfaz. El procesamiento se realiza en el navegador.

Para trabajar sin conexión, abre primero la aplicación desde localhost o un sitio HTTPS con conexión y permite que el navegador prepare la caché. Conserva el mismo navegador y origen. Descarga respaldos JSON con regularidad. El almacenamiento local está sujeto a la cuota y a las políticas del navegador.

Para verificar evidencias, usa el mismo código de sitio que la propiedad `parcela` del GeoJSON de DeltaX-GeoVerify. Selecciona el país y exporta el CSV para GeoVerify. Conserva el respaldo JSON que contiene las fotos y observaciones originales. El CSV solo incluye el código, la referencia y las coordenadas.

Importa un respaldo JSON exportado desde DeltaX Field para recuperar observaciones y fotos en otro dispositivo. La importación funciona sin conexión, valida el respaldo completo y conserva las observaciones locales. Volver a importar el mismo respaldo omite los duplicados.

## Captura GPS opcional

El botón de ubicación solicita autorización explícita del dispositivo. Guarda coordenadas, precisión horizontal estimada y fecha de captura; al editar las coordenadas se descarta la precisión previa. Los respaldos y la exportación para GeoVerify conservan esos datos sin modificar observaciones antiguas. No se geolocaliza automáticamente ni se acredita ubicación de una fotografía. El almacenamiento continúa siendo local; para GPS se requiere un contexto compatible (HTTPS o localhost) y permiso del usuario. Pendiente validar en dispositivos y probar importación, exportación y caché sin conexión.
