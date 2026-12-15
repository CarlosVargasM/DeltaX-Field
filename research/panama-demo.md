# Panamá — visualización vectorial de OpenStreetMap

Excepción autorizada exclusivamente para la demostración panameña. La vista tradicional incrustada se reemplaza por MapLibre GL JS y estilos vectoriales de VersaTiles, basados en datos de OpenStreetMap. Estilos: muted-dark (predeterminado), gray, natural, toner-dark, colorful. El selector cambia estilo sin sustituir la fuente de datos; admite navegación y centrado de Ciudad de Panamá. Se mantiene la atribución y se limita la navegación a una caja regional panameña (no equivale a una frontera exacta).

Fuentes técnicas:
- https://docs.versatiles.org/guides/use_tiles_versatiles_org
- https://docs.versatiles.org/basics/frontend.html
- https://shortbread-tiles.org/styles/
- https://www.openstreetmap.org/copyright

La biblioteca, estilos y teselas se cargan del servidor público de demostración de VersaTiles solo al abrir el mapa. No se cachean teselas para operación offline; no se envían registros de personas ni se superponen las capas sintéticas de El Salvador. El resto de países no cambia. El proveedor no garantiza disponibilidad; sus dependencias alojadas pueden cambiar. Pendiente comprobar en navegador los cinco estilos, conectividad y WebGL. No es todavía un mapa integrado con TAK ni una capa satelital.

Se añadieron controles de visualización nocturna compartidos con el visor local; véase night-visibility.md.

## Fase 18 · demostración integrada

Panel selector de tres IDs canónicos del piloto EarthEngine: PA-BIOMUSEO-01, PA-PNM-01, PA-ANCON-01. Verificados metadatos de los 3 artefactos CFD-numeric archivados en ejecución EarthEngine 49564719013 (IDs 16893052950,16891712851,16892717571, no expirados al consultar); esto no verifica contenido por sí solo. Panel enlaza ejecución original, carga vista JSON CFD del sitio, exige coincidencia de scenario_id y territorial_input; incorpora reproducción temporal de frames con pausa. Capa EarthEngine exige ID y hash de DB, se transfiere a visor existente solo con gemelo declarado del mismo sitio y registro activo; no infiere pertenencia ni convierte datos sintéticos. Gemelo/registro/capa se mantienen en memoria y estados se actualizan; no carga automática de datos reales ni publica archivos. Reutiliza AR y visor orbital. No hay modelo 3D real de los tres sitios ni validación física todavía; pruebas del 19–20 dic documentadas aparte. Fase 17 CI 49575196617 aprobada; fase 18 CI pendiente. Sin cambios en otros repositorios ni bases centrales.

## Corrección de interfaz: una pantalla

La URL principal ahora monta un único panel de altura de pantalla, selector y archivos de sitio a la izquierda, visualización activa central, procedencia y estados a la derecha. Navegación dentro del mismo documento sin recarga ni enlaces entre módulos; escritorio/móvil, sin desplazamiento del documento. Móvil conserva selector y accesos y muestra archivos bajo control. Formularios extensos tienen desplazamiento interno. Se reutilizan nodos y motores existentes; no se duplican datos. Vista lineal original solo para regresión diagnóstica con #lab, no en la interfaz predeterminada. Pruebas nuevas a 1440x900 y 390x844; CI pendiente. Los resultados de campo todavía no están precargados.

## Instrucción de ejecución 15 dic 2026: integración original, 10 m

EarthEngine run 49631103809: Biomuseo rejected vertical convergence after 15, 7.5, 3.75 m (water velocity 62.356%, rain column 46.698%, wind 10 m 9.916% relative RMS; threshold 5%). No fallback to archived 60 m. Native CFD promotion requires all three original full HTML viewers, 10 m horizontal mesh, converged vertical screening, numeric acceptance, original terrain provenance, exact SHA and browser checks before publication. The accepted-viewer loader activates only after a complete manifest exists. This is partial integration code, not validation of the physical simulations or the 19 steps. Existing laboratory functionality preserved. No satellite re-download.
