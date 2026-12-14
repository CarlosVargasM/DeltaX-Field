# Panamá — visualización vectorial de OpenStreetMap

Excepción autorizada exclusivamente para la demostración panameña. La vista tradicional incrustada se reemplaza por MapLibre GL JS y estilos vectoriales de VersaTiles, basados en datos de OpenStreetMap. Estilos: muted-dark (predeterminado), gray, natural, toner-dark, colorful. El selector cambia estilo sin sustituir la fuente de datos; admite navegación y centrado de Ciudad de Panamá. Se mantiene la atribución y se limita la navegación a una caja regional panameña (no equivale a una frontera exacta).

Fuentes técnicas:
- https://docs.versatiles.org/guides/use_tiles_versatiles_org
- https://docs.versatiles.org/basics/frontend.html
- https://shortbread-tiles.org/styles/
- https://www.openstreetmap.org/copyright

La biblioteca, estilos y teselas se cargan del servidor público de demostración de VersaTiles solo al abrir el mapa. No se cachean teselas para operación offline; no se envían registros de personas ni se superponen las capas sintéticas de El Salvador. El resto de países no cambia. El proveedor no garantiza disponibilidad; sus dependencias alojadas pueden cambiar. Pendiente comprobar en navegador los cinco estilos, conectividad y WebGL. No es todavía un mapa integrado con TAK ni una capa satelital.

Se añadieron controles de visualización nocturna compartidos con el visor local; véase night-visibility.md.
