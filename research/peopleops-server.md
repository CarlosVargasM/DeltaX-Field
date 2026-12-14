# DeltaX-PeopleOps Server — objetivo confirmado 14 de diciembre de 2026

Servidor propio, administrado por DeltaX, dentro de este repositorio. TAK Server es referencia de arquitectura y de interoperabilidad, no un servicio externo obligatorio. Se estudiará la reutilización de componentes originales con sus licencias; los diez esquemas originales TAK ya están en vendor/atak-civ. El servidor inicial es implementación propia Node.js, no un fork operativo ni una implementación compatible TAK todavía.

## Primera etapa

API HTTP local de demostración: GET /health, POST /events, GET /events?after=0. Autenticación con tokens distintos por cliente, asignación de país configurada del lado servidor, validación de eventos sintéticos, separación de países, identificación única, deduplicación y recuperación incremental por cursor. Solo admite check-in sintético, solicitud de asistencia, confirmación y lectura sintética de CO₂. No acepta coordenadas ni mensajes libres. Almacenamiento en memoria por defecto; persistencia SQLite local opcional mediante PEOPLEOPS_DB_PATH. No se envían alertas ni datos reales. Escucha exclusivamente 127.0.0.1; no exponer a redes.

Ejecutar Node 24. Configurar PEOPLEOPS_DEMO_CLIENTS como JSON de objetos id, country, token (tokens aleatorios de al menos 32 caracteres, distintos; no almacenar en GitHub). Ejecutar node server/index.mjs. Pruebas: node --test tests/peopleops-server*.test.mjs. 14 comprobaciones de lógica ejecutadas en entorno JavaScript aislado. La prueba HTTP entre tres clientes fue aprobada por GitHub Actions 49280436234.

## Fases pendientes

Autenticación de producción y permisos por organización, almacenamiento persistente de producción, sincronización y cola offline, conexión web y móvil, red local y nube propia, mensajes, geolocalización consentida, interop CoT/TAK con clientes reales y revisión de licencias por componente. No desplegar con datos reales antes de estas validaciones. No se modificaron otros repositorios.

## Segunda etapa — persistencia local

SQLite mediante node:sqlite (Node 24), sin dependencias externas. PEOPLEOPS_DB_PATH debe apuntar a un archivo local fuera del árbol público del proyecto. El modo sin variable conserva el almacenamiento en memoria. Una instancia de servidor por archivo. El directorio privado debe configurarse con permisos apropiados; el servidor intenta restringir el archivo a 0600. SQLite conserva los eventos mediante una inserción transaccional antes de confirmar al cliente. Al reiniciar se valida y reconstruye el historial, la deduplicación y los cursores. Los errores de almacenamiento no se confirman y retornan 503. No se almacenan tokens. El límite de la demo permanece en 10000 eventos. No es una base de datos cifrada, distribuida ni de producción. Solo eventos sintéticos. No publicar la base ni exponer el puerto.

15 comprobaciones de lógica de persistencia verificadas en JavaScript aislado. La prueba HTTP/SQLite con tres arranques del servidor fue aprobada por GitHub Actions 49288651808.

## Tercera etapa — TLS y roles

HTTPS con TLS 1.2 como mínimo, certificado y clave propios suministrados por archivos locales PEOPLEOPS_TLS_CERT y PEOPLEOPS_TLS_KEY. El proceso ejecutable exige TLS por defecto; HTTP solo mediante PEOPLEOPS_ALLOW_INSECURE_LOCAL=1 para pruebas en loopback. No se generan ni publican certificados operativos ni credenciales. El servidor continúa escuchando exclusivamente 127.0.0.1. Se mantienen tokens por cliente y separación por país. Cuatro roles iniciales: coordinator (todos los tipos existentes), field (disponibilidad, asistencia, confirmación), sensor (solo lectura ambiental sintética), observer (solo consulta). Todos pueden consultar eventos del país asignado. Para compatibilidad los clientes de pruebas sin rol se consideran coordinator; en producción se exigirá un rol explícito y permisos por organización. No es autenticación mutua por certificados, rotación de credenciales ni autorización de producción. SQLite no se cifra con TLS.

15 comprobaciones de roles realizadas en JavaScript aislado. Prueba HTTPS con certificado temporal generado por OpenSSL, verificación de confianza y rechazos por rol incorporada al CI; aún no hay resultado de ejecución. No existe un servicio desplegado ni acceso externo.
