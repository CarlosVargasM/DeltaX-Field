# Demo comunitaria y marcador CoT

Ruta de prueba: docs/peopleops/index.html. Servir docs con python3 -m http.server 8765 --directory docs y abrir http://localhost:8765/peopleops/. Los datos de población y necesidades son sintéticos, no resultados de San Carlos Dos. No se suman categorías que pueden superponerse. La cobertura de una categoría con cero necesidades es indeterminada (null). Las cifras de atención son independientes de la prueba de asignación y no cambian al cerrar la solicitud.

El motor permite asignar, liberar y cerrar una solicitud de agua en memoria. La UI ofrece ES/EN y exporta localmente un marcador de servicio ficticio, nunca ubicaciones de personas. No existe conexión con TAK Server. No se registra ni transmite información real. No hay persistencia ni mapa en esta etapa.

Referencia original: [Marker - Spot.cot](https://github.com/TAK-Product-Center/atak-civ/blob/9f6893dd657feacc35ec5de03dad721c2e44170e/takcot/examples/Marker%20-%20Spot.cot) y [XSD](https://github.com/TAK-Product-Center/atak-civ/blob/9f6893dd657feacc35ec5de03dad721c2e44170e/takcot/xsd/Marker%20-%20Spot.xsd). Se emplea el formato XML del ejemplo y los campos documentados en cotevent.proto; la implementación del generador es propia. Pendiente validación XSD y prueba de importación en ATAK-CIV; no se afirma interoperabilidad comprobada.

Pruebas: node tests/peopleops-community.test.mjs. 15 aserciones ejecutadas en JavaScript aislado antes de publicar el código. Pendiente ejecutar el archivo con Node, probar navegador y validar importación CoT. No se declara cumplimiento WFP/AFCIA.
