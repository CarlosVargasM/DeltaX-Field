# DeltaX PeopleOps — sistema visual reutilizable (V29)

**Fuente de verdad:** PeopleOps V29 · OPERATIONS; rama main, commit de origen `5e3565c10b58d6dd9c374e939bc2fd19f0e060cd`. Interfaz publicada comprobada el 18-12-2026 en [PeopleOps](https://carlosvargasm.github.io/DeltaX-PeopleOps/peopleops/). El sistema conserva su identidad visual exacta sin alterar la aplicación, los motores, ni los datos. Las medidas observadas corresponden al navegador Chromium a 1363 × 936 CSS px, escala de página normal; las reglas móvil/tableta se extrajeron del CSS. No se certifica la reproducción física en Android.

## 1. Archivos y uso

- [Vista de referencia](cockpit-v29.html): catálogo interactivo de componentes sin datos operativos, con los iconos originales. 
- [Tokens JSON](cockpit-v29.tokens.json): colores, tipografía, logos, espaciados, layout, tamaños de controles, estados, gráficos, cartografía, visores, Android; apto para generar temas de otras aplicaciones.
- [Hoja CSS reutilizable](peopleops.css): clases prefijadas `dx-`, aplica dentro de `.dx-peopleops`; no altera estilos del proyecto receptor fuera de ese contenedor. Es un adaptador del diseño V29, no el código del cockpit.
- [CSS original de PeopleOps](reference/peopleops-v29.css), [Field](reference/field.css), [Parcelas](reference/parcels.css): copias byte a byte en Git de las hojas originales, conservan selectores específicos.
- [Inventario verificable de fuentes](source-inventory.json): ruta, SHA del blob, tamaño, enlace al commit de origen.
- [Icono 192 × 192](assets/deltax-icon-192.png) y [512 × 512](assets/deltax-icon-512.png): mismos blobs de origen, sin redibujar, recortar o recolorear.

Para una aplicación nueva: incorporar `peopleops.css` y los dos PNG, usar `cockpit-v29.tokens.json` para la UI nativa y documentar cualquier desviación. Conservar la separación entre presentación y lógica. No importar las funciones ni datos de PeopleOps; conservar los motores originales de cada aplicación. Si se necesita exactitud de un visor específico, consultar la fuente fijada por SHA; no sustituir su código o paleta por una aproximación.

## 2. Marca y logos

| Elemento | Especificación original |
|---|---|
| Cabecera PeopleOps | Texto **DeltaX-PeopleOps**, color #FFB44C, system-ui, 18 px, 700, tracking .04em, margen 0; no existe imagen insertada en la cabecera V29 |
| Versión | **V29 · OPERATIONS**, 10 px, peso 500, #9DE8EB, a la derecha del nombre, margen izquierdo 8 px, sin salto interno |
| DeltaX Field | Marca textual DeltaX Field, `X` en #F7D344, 1.3 rem, peso 800; texto restante #F5F3EA |
| Activos originales | Dos PNG cuadrados: 192 × 192 y 512 × 512; X dorada sobre fondo carbón, sin sombra ni texto adicional. Usar el archivo original y preservar proporción 1:1; no estirar. |
| Manifiesto web PeopleOps | standalone, fondo y tema #101820; nombre DeltaX-PeopleOps; **no declara iconos** en su manifiesto actual. |
| Manifiesto Field | standalone, fondo y tema #161615; declara los dos tamaños PNG. |
| Android | Texto DELTAX / PEOPLEOPS a 19 sp; manifiesto sin atributo android:icon específico. No atribuirle un icono nativo que no tiene. |

No se sustituye el logotipo por un dibujo nuevo. Para trasladar marca a otras aplicaciones, usar el nombre del producto con este tratamiento y el PNG original cuando se requiera un icono (favicon, PWA, acceso directo). El tamaño visible de un logo incorporado al encabezado no está definido en V29: cualquier tamaño en otro proyecto es una decisión explícita del proyecto, no una medida original.

## 3. Paleta principal (PeopleOps operacional oscuro)

| Rol | HEX |
|---|---|
| Fondo pantalla | #0C141C |
| Fondo base / laboratorio | #101820 |
| Paneles / terminal | #111E28 |
| Lienzo 3D | #0B1519 |
| Superficie flotante, pre, dialog | #17232D |
| Texto | #E4EEF3 |
| Títulos y selección activa | #FFB44C |
| Texto activo sobre ámbar | #101820 |
| Datos / indicadores | #B5E5E0 |
| Procedencia, versión, datos secundarios destacados | #9DE8EB |
| Etiquetas de campos | #B5C5D0 |
| Texto auxiliar | #A6BAC8 |
| Enlaces de procedencia | #8EDCE6 |
| Botón inactivo / acción | #263B4B |
| Texto botón | #FFFFFF |
| Borde botones | #81B0BC |
| Divisor / contorno panel | #34485A |
| Borde visor | #304650 |
| Borde mapas | #46616D |
| Borde secciones/QR | #54776C |
| Borde KPI/tarjetas | #426078 |
| Aviso | #FFCF8D |

La paleta utiliza superficies planas, bordes de 1 px y poca ornamentación. No incorporar sombras, degradados de fondo o tarjetas redondeadas grandes como si fueran parte de V29. Excepción: tablero virtual y modos específicos de visualización, definidos en sus recursos.

## 4. Tipografía y jerarquía

Fuente base nativa `system-ui` (sin cargar fuentes externas). Laboratorio: 16 px; cockpit: 13 px. Títulos de sección ámbar 14 px/700, título lateral 13 px/700. Textos procedencia 12 px/1.5; etiquetas laterales 12 px; controles compactos 11 px; notas de controles 10 px; código de metadatos 11 px; etiqueta de versión 10 px/500. Navegación en mayúsculas a 11 px/1.1 y peso 700 cuando activa; los botones nativos usan Arial 13.333 px/11 px en Chromium observado (no es una tipografía global obligatoria). KPI `strong` 1.9 rem en la vista base; números/estados cian. En móvil: navegación 9 px, etiquetas 10/11 px, encabezados de pane 12 px, procedencia 10 px. El módulo específico puede mostrar unidades y símbolos técnicos.

## 5. Layout y sistema de espaciado

- **Una pantalla**: `height:100vh; height:100dvh; overflow:hidden`; main flex vertical, ancho 100%, sin max-width, padding 8 px y gap 6 px. Cabecera fija al flujo flex (no position:fixed), min-height 34 px, borde inferior de 1 px.
- Escritorio: tres columnas `minmax(210px,245px) minmax(0,1fr) minmax(180px,220px)`, gap 6 px. Izquierda contexto territorial y recursos; centro navegación/visualización; derecha estado, procedencia y advertencias. Los laterales tienen padding 10 px y scroll local. Centro flexible, min-width/min-height 0, sin desbordar documento.
- Navegación: grid de cinco columnas iguales, gap 2 px, padding 3 px, botones rectangulares que pueden envolver texto. Una vista activa, las otras ocultas con `hidden`. La vista inicial es atmósfera/agua. Idioma ES/EN cambia las etiquetas y el atributo lang. Vistas: Atmosphere/Water, Satellites, Map, 3D Twin, Augmented Reality, Gaussian, Semantics, CO₂, Operations.
- Pane central: padding 8 px; secciones padding 8 px, margen inferior 8 px. Títulos margen 0 0 6 px. Párrafos 5 px vertical. Visor primero, canvas ocupa espacio disponible con object-fit contain; altura mínima visual 100 px. Metadatos altura máxima 72 px y controles grid cuatro columnas, gap 4 px, max-height 36%; scroll interno cuando necesario. Canvas CFD/ambiental nominal 640×400; tamaño visible responde al contenedor.
- **Tableta ≤1050 px**: dos columnas `200px minmax(0,1fr)`; estado/procedencia a toda la fila inferior, máximo 62 px, gap 10 px, padding 4×8 px; algunos rótulos largos se ocultan, no se cambian datos.
- **Móvil ≤650 px**: app flex vertical, padding 4 px, gap 3 px. Contexto arriba (etiqueta, select y botón de archivos); cajón absoluto a 35 px, alto máx. 60vh, z-index 10, padding 10 px. Centro flexible; estado abajo máx. 46 px; nav 5 columnas, fuente 9 px, padding 5×2 px. Pane padding 3 px; sección padding 4 px; visual metadata máx. 44 px; controles dos columnas y máximo 43% de altura. No scroll del documento en el cockpit; scroll interno permitido.
- **Laboratorio**: `#lab` conserva la composición de página larga original, ancho máximo 940 px, padding 20 px; título 1.6 rem, h2 1.1 rem, margen superior 28 px. No confundir con el cockpit.
- **Visor Panamá aceptado**: variante condicionada por manifest válido, no presente en la vista publicada observada. Tres botones superiores; iframe original y columna de indicadores de 215 px, gap 5 px; en móvil una columna, indicadores inferiores en tres columnas, max-height 135 px. Indicador fuerte 17 px desktop/11 px móvil. No asumir que la variante está publicada ni reescribir su renderer.

## 6. Botones y controles — tamaño exacto y estados

Valores declarados (CSS px, salvo indicado):

| Componente | Padding | Fuente | Borde/radio | Ancho |
|---|---|---|---|---|
| Botón base | 10 px | nativa | 1 px #81B0BC, radio 4 px | intrínseco |
| Idioma | 4 px 10 px | nativa | radio 4 px | intrínseco |
| Navegación escritorio | 6 px 3 px | 11 px/1.1 | 1 px #34485A, radio 0 | 1/5 del grid |
| Navegación móvil | 5 px 2 px | 9 px/1.1 | mismo | 1/5 del grid |
| Acción lateral | 10 px | nativa | radio 4 px | 100%, margen 5 px vertical, texto izq. |
| Control debajo de visor | 5 px | 11 px | radio 4 px | celda del grid, margen 0 |
| Cajón datos móvil | 5 px | 10 px | radio 4 px | intrínseco |
| Etiqueta | lateral 8 px 0 3 px; control 0 | 12/11 px | — | según contenedor |
| Select / archivos | nativos; select móvil padding 4 px | nativa o 11 px móvil | nativo | 100% del lateral/control |
| Range | nativo; ancho del grid | nativa | nativo | según grid |
| Tabla | celdas 9 px 5 px | heredada | borde inferior 1 px #34485A | 100% |
| KPI | 14 px | strong 1.9 rem | 1 px #426078, sin radio | flex 1, mínimo 120 px |
| Diálogo QR/AR | 18/16 px | heredada | 1 px #54776C, radio 8 px, backdrop #000A | min(94vw,520/640 px), máx. 90vh |

Medición de la aplicación publicada **1363×936**, sin scroll exterior (datos del navegador, no estimaciones):
 
| Elemento | Ancho × alto, CSS px |
|---|---:|
| Header | 1347 × 35 |
| Idioma EN | 40,52 × 25 |
| Botón de nav (CFD) | 170,80 × 26,09 |
| Botón lateral | 223 × 37 |
| Botón Limpiar/Reproducir (CFD) | 206 × 24 |
| Selector sitio | 223 × 19 |
| Input archivo lateral | 223 × 21 |
| Selector variable CFD | 206 × 19 |
| Slider CFD | 206 × 16 |
| Panel izq./centro/der. | 245 / 870 / 220 × 879 |
| Visor (contenedor) | 836 × 594,81 |
| Canvas renderizado | 834 × 592,81 |
| Navegación completa | 868 × 61,19 |

**No son tamaños fijos universales**: ancho intrínseco, idioma, texto, fuentes nativas y distribución afectan las medidas. Evitar fijarlos a esos píxeles en otra resolución. Activo `aria-pressed=true`: ámbar de fondo/borde, texto #101820, peso 700. Inactivo: azul gris #263B4B. V29 deja la representación disabled y el foco al navegador; las funciones deshabilitan acciones sin datos. No ocultar etiquetas necesarias ni reemplazar roles ARIA. Reutilización opcional para accesibilidad táctil: min-height 44 px, foco visible y contraste; **no es parte del tamaño histórico de los botones V29**. Field sí define altura mínima 44 px.

## 7. Componentes visuales y semántica

- Mapas: fondo esquema #172B33, contorno #46616D; mapa Panamá `clamp(320px,65vh,640px)`, cockpit min(50vh,420px); iframe anterior clamp(300px,60vh,600px). Esquema SVG 800×500. Marcador círculo radio 8 × factor, borde blanco, etiqueta 12 × factor #EDF6FA. Colores de carretera/sendero #F5B34D, puente #DDD, parcela #53B69E, agua #45BDF2, clínica #F0B1CA, alimento #FFD16A, refugio #B8A1EE, comunidad #92D0BF. Alto contraste carretera blanco/sendero #FFDE70. No confundir mapa esquemático con observación.
- Modos MapLibre/VersaTiles: muted-dark (operacional por defecto), gray, natural, toner-dark, colorful, night-red. Intensidad 15–100% (65% inicial, paso 5), símbolos 80–180% (100% inicial, paso 10). Caminos/senderos controles independientes. Filtro rojo sobre estilo operacional; no equivale a sensor nocturno. No extender fuentes ni permisos geográficos de PeopleOps a otros proyectos.
- CFD: canvas 640×400, fondo #0B1519, HSL hue 220→40 / 85% / 60% según rango. Temperatura cuadrado 4 px, punta vector 2 px; indicar variable, unidad, tiempo y simulación vs medición. Environmental Overlay: HSL 220→40 / 80% / 57%, gris #819099 fuera, púrpura #DF87FF solapado, naranja #FFB44C calidad; puntos 3 px. No cambiar escala de colores sin leyenda.
- Orbital/Gaussian/Semántica: canvas 640×400; órbita yaw −180 a 180 (25), pitch −85 a 85 (25; Gaussian 15), zoom 50–300 (100). Semántica colores #3DD9A4, #FFB44C, #69AAFF, #DF87FF, #F88E9B; solapamiento blanco, sin correspondencia #87969F. Visión 640×360, máscara alfa .27, contorno 2 px, etiqueta 14 px sans-serif. 
- Sensor CO₂: SVG viewBox 640×220, ejes #7893A3, serie #80DDD0 de 2 px, texto 10 px #E4EEF3; punto único radio 5. Estadísticas flex gap 12 px, tarjetas min 120 px.
- AR: diálogo ancho min(94vw,640 px), canvas 640×480 (máx. 48vh), HUD fijo transparente, tarjeta HUD a 8 px izquierda/derecha y 16 px abajo, padding 12 px, fondo #101820DD, borde #81B0BC, radio 8 px, máx. 44vh; cruz 24 px blanca centrada. Mostrar permisos/no disponible sin inventar detección.
- Juego: tablero 280 px, borde #54776C, gradientes temáticos propios, marcador borde #E3BD71 y hallado #84D4A2/#B8F4C9. Secciones con margen 24 px y padding 16 px; QR blanco impresión, grid responsive min 145 px, gap 12 px, tarjeta padding 12 px, imagen max 180 px. Impresión QR: dos columnas, gap 10 mm, símbolo 45 mm. Paletas originales de objetos 3D incluidas en tokens.
- Formularios, avisos, estados: `role=status`, unidades y procedencia junto al dato; valores no disponibles explícitos, **no usar 0 como sustituto**. Enlace externo para evidencia del motor, no datos locales asumidos. No imponer datos de ejemplo en producción.

## 8. Field (captura web) — tratamiento alternativo

La página raíz de PeopleOps es DeltaX Field; no es idéntica al cockpit. Mantener su variante carbón #161615, panel #22221F, texto #F5F3EA, dorado #F7D344, gris #C5C2B8, borde #5B584E. Fuente 16px/1.5 system-ui; marca 1.3 rem/800; h1 clamp(2rem,5vw,3.6rem) line-height 1.08; h2 1.25rem; label 650. Contenedor min(72rem,100%−2.5rem), margen 2.5rem auto, grid 2 columnas gap 1rem; móvil ≤720 px una columna. Panel radio .8rem, padding clamp(1rem,3vw,1.8rem). Inputs/selector/botón 44px mínimo, radio .4rem, padding .45rem .7rem; primario dorado sobre carbón 750; focus-visible 2px amarillo offset 3px; disabled opacity .58; error #FF9A83/#FFAB97. Coordenadas dos columnas, gap .75rem. Las observaciones son sensibles; esta guía no cambia su privacidad.

## 9. Android — mapa y chat nativos

`Theme.Material.NoActionBar`, una Activity, un LinearLayout vertical raíz (padding 12/8/12/12 píxeles de Android, no dp). Fondo #151C1A, texto #DFE8DC, padding de TextView 8/6/8/6 px; título 19 sp, estado 14 sp, contactos 13 sp, aviso 13 sp, historial 15 sp, pie mapa 11 sp. Mapa peso 1; chat ocultable peso 2; historial interno peso 1. Botones Android nativos (texto no todo mayúscula), grupos de ancho igual 0 + peso 1, altura WRAP_CONTENT: no hay alto, radio, fuente o color fijados explícitamente de botones. Mantener tema nativo y medir en dispositivo/densidad reales antes de prometer equivalencia px/dp.
 
Filas: [+, −, Centrar, GPS]; [Marcar, Borrar marcas, Chat]; [Linterna, Compartir marca]; chat [Emparejar, Contactos, Activar, Detener], selector destinatario, historial, compositor 1–3 líneas, Enviar por Bluetooth. Mapa local #162421, grid cada 80px #2A3B35, trazo 1 px, área #6658A56F (ARGB), contorno #93C69B 2 px, texto #E4ECD9; pin local #FFC04D, recibido #65D9EB radio 9px; GPS #60CBFF radio 11px, precisión #444BBDFF (ARGB), labels mapa 23/24 px, norte 25 px, coordenadas/escala 20 px. El color y el texto identifican origen/estado. Datos de chat y geolocalización permanecen sujetos a consentimiento.

## 10. Criterios de adopción y verificación

1. Usar la variante cockpit como referencia principal para DeltaX Intelligence Chat y demás terminales de inteligencia, y Field/Android solo para captura o terreno.
2. Mantener marca y contraste; conservar paleta semántica de cada visualizador; no aplicar el color de error a un estado normal. No cambiar el motor, el cálculo, fuentes, límites ni repositorios de datos.
3. Adoptar una pantalla, panel central dominante y controles mínimos relevantes, navegación bilingüe y estados visibles. No copiar literalmente opciones específicas de PeopleOps a productos que no las necesitan.
4. Verificar a 1440×900, 1024×768, 390×844, idioma ES/EN; medir tamaños reales, ausencia de scroll exterior y legibilidad; comprobar teclado, foco, estados disabled/active, no realizar acciones ni cargar datos al cambiar idioma. Las pruebas originales `tests/peopleops-cockpit.cjs` incluyen 1440×900 y 390×844, navegación, cajón, idioma y offline. La inspección actual midió 1363×936 escritorio real; mobile no se midió en un dispositivo físico.
5. Guardar cambios de diseño con versión, enlace y evidencia; usar tokens como referencia y declarar cambios deliberados (por ejemplo, botones táctiles más altos). No se modifica ningún motor o app en este commit.
