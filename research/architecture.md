# Arquitectura inicial — DeltaX-PeopleOps

## Alcance de esta etapa

Motor local de solicitudes de asistencia, personas/equipos por ID sintético, asignaciones y cierre de solicitudes. No hay comunicación en red, mapas ni personas reales todavía. Las solicitudes urgentes representan prioridad administrativa, no un diagnóstico médico ni un despacho de emergencia.

## Capas previstas

- Interfaz web bilingüe y cliente móvil: visualización, captura y operación desconectada.
- Motor de coordinación: solicitudes, personal disponible, asignación, liberación y cierre; transiciones validadas y eventos sin duplicados.
- Integración TAK: los esquemas originales están en vendor/atak-civ/takproto. Se requiere compilar y validar interoperabilidad con un cliente civil de prueba; no se afirma conexión operativa.
- Persistencia privada y sincronización: diseño posterior con autenticación, autorización por organización/rol, retención limitada, cifrado y revocación de consentimiento. GitHub público no almacenará datos operacionales.
- Geografía: fuentes satelitales autorizadas, geometrías maestras, datos con procedencia y resolución; sin OpenStreetMap.
- Integración DeltaX: interfaces de solo lectura inicialmente; sin modificaciones a repositorios externos.

## Reglas del prototipo

Países SV, PE, DO, PA. Identificadores sintéticos no nominales. No se recogen coordenadas, nombres, teléfonos, ni información médica. Las asignaciones corresponden a técnicos, voluntarios o equipos de asistencia disponibles. Los cambios quedan representados por eventos de IDs únicos en memoria. No hay garantías de autorización, persistencia, integridad distribuida ni privacidad de producción.

## Pruebas

Ejecutar desde la raíz: node tests/peopleops-coordination.test.mjs.
Se verificaron 11 aserciones del mismo motor en JavaScript aislado antes del commit. No se ha ejecutado Node/CI ni prueba en navegador. No se declara certificación WFP/AFCIA.
