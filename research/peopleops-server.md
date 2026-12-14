# DeltaX-PeopleOps Server — objetivo confirmado 14 de diciembre de 2026

Servidor propio, administrado por DeltaX, dentro de este repositorio. TAK Server es referencia de arquitectura y de interoperabilidad, no un servicio externo obligatorio. Se estudiará la reutilización de componentes originales con sus licencias; los diez esquemas originales TAK ya están en vendor/atak-civ. El servidor inicial es implementación propia Node.js, no un fork operativo ni una implementación compatible TAK todavía.

## Primera etapa

API HTTP local de demostración: GET /health, POST /events, GET /events?after=0. Autenticación con tokens distintos por cliente, asignación de país configurada del lado servidor, validación de eventos sintéticos, separación de países, identificación única, deduplicación y recuperación incremental por cursor. Solo admite check-in sintético, solicitud de asistencia, confirmación y lectura sintética de CO₂. No acepta coordenadas ni mensajes libres. Almacenamiento en memoria, se pierde al apagar. No se envían alertas ni datos reales. Escucha exclusivamente 127.0.0.1; no exponer a redes.

Ejecutar Node 24. Configurar PEOPLEOPS_DEMO_CLIENTS como JSON de objetos id, country, token (tokens aleatorios de al menos 32 caracteres, distintos; no almacenar en GitHub). Ejecutar node server/index.mjs. Pruebas: node --test tests/peopleops-server*.test.mjs. 14 comprobaciones de lógica ejecutadas en entorno JavaScript aislado. La prueba HTTP entre tres clientes se agregó a CI pero aún no se ejecutó en este turno.

## Fases pendientes

TLS y autenticación robusta, permisos por organización y rol, almacenamiento persistente, sincronización y cola offline, conexión web y móvil, red local y nube propia, mensajes, geolocalización consentida, interop CoT/TAK con clientes reales y revisión de licencias por componente. No desplegar con datos reales antes de estas validaciones. No se modificaron otros repositorios.
