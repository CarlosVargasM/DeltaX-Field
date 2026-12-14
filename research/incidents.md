# Emergencias y verificación de interfaz

Simulación local de registro, recepción, atención y cierre de incidentes (inundaciones, incendios, interrupción de acceso, asistencia médica y escasez de agua). Cuatro países, Panamá predeterminado en la demo. Prioridad administrativa, no triaje clínico. Sin comunicación con servicios de emergencia, datos personales, ubicación de personas ni alertas reales. Historial sintético recuperable por localStorage; no cifrado ni sincronizado.

12 comprobaciones de lógica ejecutadas en JavaScript aislado. Se corrigió el alcance de render() en demo.mjs para actualizar los módulos bilingües al cambiar de idioma. Se incorpora tests/peopleops-browser.cjs, para probar controles nocturnos del mapa esquemático, incidentes, recursos, traducción, persistencia y funcionamiento desconectado. No prueba teselas externas, WebGL de Panamá ni TAK Server. Ejecución CI pendiente.
