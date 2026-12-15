# Pruebas físicas · 19–20 diciembre 2026
Objetivo: validar en dispositivo real las funciones ya implementadas. No es una certificación. Sin servicios pagados.
| Prueba | Procedimiento | Evidencia |
|---|---|---|
| WebXR | Abrir PeopleOps en HTTPS, comprobar AR disponible, iniciar y detectar superficie | Modelo celular, navegador, captura, resultado |
| Medición | Marcar extremos de una distancia conocida, repetir 3 veces | Distancia de referencia, resultados, error |
| Captura 3D | Capturar superficie, exportar PLY y OBJ si hay profundidad/planos | Archivos y capacidades reales |
| Fotogrametría | Capturar 5–10 fotos autorizadas con solape y escala conocida | Fotos originales, calibración y distancia |
| Semántica | Cargar foto y resultados SAM3/DINOv3 correspondientes | JSON, máscara y coincidencias |
| AR territorial | Solo con controles físicos conocidos, mínimo 3 no colineales, ideal 1 comprobación | RMSE, discrepancia visual, resultado |
| Offline | Cargar aplicación antes de desconectar, comprobar visores y archivos locales | Estado de red y resultado |
| CO2 | Si el sensor está disponible y conexión verificada, importar CSV real | CSV, origen UART/manual, concentración ppm |
| LiDAR D500 | Diferido hasta recepción del equipo y prueba de conexión al celular | No simular éxito |
Para cada ensayo registrar aprobado/fallido/no disponible, fecha, dispositivo y evidencia. No usar coordenadas de referencia de maestros como puntos de control. No registrar personas sin autorización. No caminar mirando la pantalla. No subir fotografías, tokens ni pesos a repositorios públicos. No se exige ejecutar Colab para las pruebas locales. Si se necesita inferencia o reconstrucción, usar Colab gratuito sujeto a disponibilidad.

## Chat Bluetooth Android (prioridad operacional)
Dos celulares emparejados, autorizar ambos contactos, activar y desactivar Wi-Fi/datos móviles. Enviar en ambos sentidos, verificar recibos, desconectar receptor y reenviar al reactivar, comprobar historial tras reinicio, probar grupo si hay tres equipos y rechazo de no autorizados. [Protocolo detallado](android-bluetooth-chat.md). No usar información sensible.

### Mapa operacional Android
Verificar apertura de mapa local Panamá, desplazamiento/zoom, centrar, marcar/borrar y mostrar ubicación propia solo al autorizar GPS. Abrir/cerrar chat sin perder cola. Comprobar rechazo de permiso y ausencia de transmisión de ubicación. Marcadores temporales; no mapa base ni sincronización aún.

### Android 0.3
Probar linterna con permiso y apagado al salir, crear marca local, reiniciar y recuperar, compartir marca pública autorizada con contacto de prueba y verificar recibo y marca RX sin duplicados; rechazar permisos y probar sin Internet. Ambos APK de misma versión.

### Android 0.5 · experiencia visual y mapa mundial
Verificar bienvenida y cambio ES/EN completo con misma tipografía, botón texturado, retorno a mapa, búsqueda de lugares y coordenadas fuera de Panamá, desplazamiento, zoom, GPS, mapa en línea/oculto y tema nocturno/diurno. Validar legibilidad a sol y de noche, tamaños táctiles, orientación vertical/horizontal y textos sin recortes. Verificar Bluetooth, GPS y linterna sin Internet y distinguir falta de cartografía base de falta de conectividad Bluetooth. Registrar versión, capturas autorizadas y resultados.
