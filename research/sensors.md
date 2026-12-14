# Integración DeltaX CO₂

Se inspeccionó el exportador CSV y el lector UART existentes en [DeltaX-CO2](https://github.com/CarlosVargasM/DeltaX-CO2). No se modificó ese repositorio ni se duplicó su controlador de hardware. PeopleOps importa el archivo exportado: timestamp,co2_ppm,co2_mass_kg,source,cooperative_id. Conserva en memoria únicamente fecha, ppm y fuente declarada (MANUAL o UART 0x86), omite masa e ID de cooperativa. Ordena cronológicamente y muestra última lectura, promedio aritmético de muestras (no promedio ponderado por tiempo), mínimo, máximo, total y gráfico. No hay valores precargados; no se transmiten ni persisten las lecturas. La procedencia del CSV no se autentica. El archivo debe ajustarse al formato simple del exportador actual.

No constituye una evaluación de exposición, emisiones, créditos o distribución espacial de CO₂. La conexión física se realiza en DeltaX-CO2 y aún no está verificada aquí. PeopleOps no controla el sensor ni ofrece captura continua remota. Pendientes sensores adicionales, cámaras e integración en vivo. 14 comprobaciones del importador y agregación ejecutadas en JavaScript aislado. Se añadió prueba de importación local al navegador CI; resultado pendiente para este commit.

CI anterior: https://github.com/CarlosVargasM/DeltaX-PeopleOps/actions/runs/49186325892 completó validación y navegador con éxito.
