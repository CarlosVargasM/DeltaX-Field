# DeltaX PeopleOps — sistema de diseño reutilizable (identidad natural)

**Referencia principal:** aplicación móvil Android PeopleOps, pantalla de bienvenida clara con logotipo DeltaX de hoja verde, seleccionada por el propietario el 18 de diciembre de 2026. Se verificó el diseño leyendo el APK original `DeltaX-PeopleOps-v0.15-AFCIA.apk`; su clase `WelcomeActivity` contiene los valores nativos y el JPEG de textura. La versión 0.10 también contiene la misma pantalla y geometría principal. No se confunde con el cockpit oscuro web V29, que se conserva como referencia secundaria.

**Objetivo:** usar esta identidad visual en otras aplicaciones DeltaX, sin importar la lógica Bluetooth, GPS, mapas, datos ni motores de PeopleOps.

## Archivos
- [Vista de referencia](index.html) — bienvenida interactiva ES/EN; el botón abre un aviso de muestra, no ejecuta operaciones.
- [Tokens JSON](tokens.json) — especificación estructurada para Android, web u otros frameworks.
- [CSS reutilizable](peopleops-mobile.css) — adaptador web aislado mediante `.dx-natural`.
- [Logo DeltaX original](assets/deltax-logo.jpg) · [icono original](assets/deltax-icon.png) · [textura original](assets/leaf-texture.jpg). Extraídos byte a byte, sin redibujar ni recolorear.
- [Inventario de procedencia](mobile-source-inventory.json) — nombres, tamaños, SHA-256 y clases verificadas.
- [Cockpit V29 secundario](cockpit-v29.md) · [vista](cockpit-v29.html) · [tokens](cockpit-v29.tokens.json) · [CSS](peopleops.css). Este formato oscuro no es la identidad natural principal.

## 1. Marca
| Elemento | Valor original verificado |
|---|---|
| Logotipo | JPEG 240 × 110 px, DeltaX negro/verde, hoja y lema integrados: Agtech · Carbon Credits · Green Finance |
| Contenedor bienvenida | Ancho del contenido, 114 dp de altura, margen superior 18 dp, `FIT_CENTER`, no recortar ni deformar |
| Tamaño intrínseco | 2,1818:1; altura de 114 dp implica ancho aprox. 248,73 dp si hay espacio |
| Icono original | PNG 192 × 192 px, X negra/verde y hoja, fondo claro |
| Nombre producto | PEOPLEOPS, alineado a la izquierda; reemplazar por el nombre de la aplicación receptora, conservar tratamiento |
| Accesibilidad | Texto alternativo DeltaX — Agtech · Carbon Credits · Green Finance |

No eliminar el lema, ni sustituir el logo por X dorada o por un dibujo generado. Para un favicon se utiliza el icono original cuadrado, no un recorte del logo horizontal.

## 2. Paleta canónica (ARGB Android opaco → HEX web)
| Uso | HEX |
|---|---|
| Fondo crema/papel y barras del sistema | #FAF9F1 |
| Texto principal, título, textos ES/EN sin selección | #23372A |
| Texto secundario y pie | #4B5F4D |
| ES/EN activo | #314D34 |
| Borde ES/EN inactivo | #BBC5B3 |
| Texto de botón activo y CTA | #FFFFFF |
| CTA alternativo si falla la textura | #31532B |
| Overlay CTA sobre la textura | #203816 (40% opacidad, Android #66203816) |
| Ripple CTA al pulsar | blanco (26,7%, Android #44FFFFFF) |

La captura comprimida tiene pequeñas variaciones cromáticas. Los colores canónicos son los del código, no los muestreados de la imagen.

## 3. Tipografía y composición
| Elemento | Familia Android | Tamaño | Tratamiento |
|---|---|---:|---|
| PEOPLEOPS | sans-serif-medium | 14 sp | peso medio, tracking 0,12 em, alineado start y centrado vertical |
| Selector ES/EN | Button con fuente de sistema | 13 sp | sin conversión automática a mayúsculas; texto visible ES/EN |
| Título de 3 líneas | serif normal | 37 sp | centrado, multiplicador interlínea 0,98, espacio extra 0, saltos explícitos |
| Descripción | sans-serif normal | 16 sp | centrada, interlínea nativa + 4 dp, padding 2/20/2/8 dp (izq./arriba/der./abajo) |
| CTA | Typeface.DEFAULT bold | 16 sp | centrado, blanco, sin convertir a mayúsculas |
| Pie | Typeface.DEFAULT normal | 11 sp | centrado, padding superior 12 dp |

Android usa fuentes genéricas del sistema, no un archivo tipográfico incluido. La adaptación web usa Roboto/Noto Sans y Noto Serif/Georgia con fallbacks. No se afirma que Georgia sea la fuente exacta de Android. Los TextView incluyen `includeFontPadding=true`. En web se aproximan las métricas de altura de línea nativa; conservar el ajuste del usuario (sp en Android).

## 4. Medidas nativas exactas de los controles
| Control | Ancho | Alto | Radio | Otros |
|---|---:|---:|---:|---|
| ES / EN | 52 dp | 48 dp | 16 dp | borde 1 dp, separación 6 dp, padding horizontal 10 dp |
| CTA | ancho disponible | 60 dp | 16 dp | padding horizontal 10 dp; textura original 220 × 64 px estirada a su caja; overlay |
| Cabecera | ancho disponible | 48 dp | — | nombre flexible a izquierda, selector a derecha |
| Logo | ancho disponible | 114 dp | — | margen superior 18 dp, centrado |
| Área de bienvenida | 100% | viewport o contenido si desborda | — | margen interno 24 dp horizontal, 16 dp arriba, 24 dp abajo |

En el screenshot de 698 × 1536 px se observan márgenes de ~45 px, selectores de ~98 × 90 px y CTA de ~608 × 113 px. Estas cifras físicas son coherentes con las medidas dp del APK (escala de la imagen ~1,88), no se deben fijar en píxeles físicos en teléfonos distintos.

## 5. Layout y comportamiento
1. Pantalla vertical de fondo uniforme, desplazable si no cabe el contenido; `ScrollView.fillViewport=true`.
2. Cabecera con nombre del producto y los dos controles de idioma, sin menú técnico.
3. Marca centrada, sin estirar ni recortar.
4. Espaciador flexible con peso 1; tres líneas serif y descripción centradas.
5. Segundo espaciador flexible con peso 1: distribuyen por igual el espacio disponible de pantalla.
6. CTA ancho completo de textura natural verde, flecha a la derecha del texto; pie de capacidades pertinente a cada aplicación.
7. Preferencia de idioma persistente, valor inicial según idioma del dispositivo (inglés si en, español en otro caso). La acción original abre MainActivity y finaliza WelcomeActivity. La galería solo muestra un aviso, no inicia componentes operativos.

El sistema de Android controla hora, notificaciones, navegación y sus iconos. No se copian ni publican datos de la captura personal.

## 6. Variante Android operativa (separada)
Los siguientes controles fueron verificados en `MainActivity` del mismo APK; no confundir con el cockpit web V29 ni aplicar el modo oscuro a la bienvenida.

| Elemento | Valor original |
|---|---|
| Logo cabecera | 116 × 54 dp, FIT_CENTER, etiqueta PEOPLEOPS 11 sp |
| Margen raíz | 6 dp horizontal, 5 dp vertical |
| Botón operativo general | alto mínimo 48 dp, fuente 13 sp bold, padding 4 dp, radio 9 dp, borde 1 dp |
| Normal | fondo #243A2D, borde #45614B, texto #E5F1F0 |
| Activo | fondo #3D6942, borde #B8D58B, texto #FFFFFF |
| Ripple operativo | Android #446F9F62 |
| Herramienta | alto 50 dp, ancho repartido equitativamente, margen 2 dp |
| Botón de campo | alto 66 dp, ancho repartido equitativamente, margen 3 dp; icono original dibujado por ToolGlyph 22 × 22 dp, separación icono-texto 2 dp, texto 12 sp |
| Etiqueta | color RGB(223,232,220) #DFE8DC; padding de código en px nativos 8 horizontal y 6 vertical |

Estos valores son de los métodos reutilizables de estilo, no una auditoría visual de cada pantalla/modal de la versión Android. El esquema V29 permanece documentado por separado.

## 7. Adaptación a otras aplicaciones DeltaX
- Conservar el fondo, marca original, selector ES/EN, jerarquía tipográfica, textura CTA y medidas lógicas. Adaptar nombre, título, descripción, acción y pie a las funciones reales de cada aplicación.
- Importar `peopleops-mobile.css`, `tokens.json` y archivos de `assets/` con sus rutas. Usar la clase raíz `.dx-natural.dx-welcome`. Para Android, mapear directamente dp/sp.
- Usar vistas operativas según la necesidad funcional de cada proyecto. No imponer nuevos límites, modificar motores ni cambiar repositorios ajenos durante este rescate.
- En web, el CSS adapta las dimensiones dp a CSS px nominales, el radio y paleta son exactos, las fuentes y su line-height son aproximaciones. En pantallas de menos de 340 CSS px se reduce el título para evitar desbordamiento (decisión de adaptación web, no original Android).
- El archivo de referencia está basado en la app original, no en una recreación del logotipo desde la captura.
