# Evaluación inicial de fuentes ATAK

13 de diciembre de 2026. Revisión directa de los repositorios oficiales; los ZIP adjuntos no se pudieron inspeccionar.

| Componente | Evidencia original | Uso civil previsto |
|---|---|---|
| takproto | [Esquemas](https://github.com/TAK-Product-Center/atak-civ/tree/9f6893dd657feacc35ec5de03dad721c2e44170e/takproto) | Intercambio de eventos georreferenciados y contactos consentidos; importación inicial de esquemas |
| takcot | [Documentación y ejemplos](https://github.com/TAK-Product-Center/atak-civ/tree/9f6893dd657feacc35ec5de03dad721c2e44170e/takcot) | Interoperabilidad de eventos; revisión posterior |
| commoncommo | [Código](https://github.com/TAK-Product-Center/atak-civ/tree/9f6893dd657feacc35ec5de03dad721c2e44170e/commoncommo) | Comunicaciones; evaluar dependencia nativa y seguridad |
| plugin-examples | [Ejemplos](https://github.com/TAK-Product-Center/atak-civ/tree/9f6893dd657feacc35ec5de03dad721c2e44170e/plugin-examples) | Importación/exportación, cartografía propia, sensores y visualización 3D; evaluar ejemplos civiles |
| TAK Server | [Módulos](https://github.com/TAK-Product-Center/Server/tree/main/src) | Evaluar autenticación, permisos y sincronización; no instalado |

Ambos repositorios tienen licencia GPL v3 en su raíz. Conservar licencia y avisos, comprobar licencias de dependencias antes de integrar. El repositorio PeopleOps es público: no introducir datos personales ni secretos. No usar OpenStreetMap. La comunicación real y los permisos deben validarse antes de cualquier despliegue. No se declara cumplimiento de WFP/AFCIA.

## Limpieza pendiente
No se encontró evidencia suficiente del repositorio que recibió la fusión de Field; ningún archivo heredado se ha eliminado. No tocar otros repositorios. No modificar el historial Git.
