# Remastered 3.0 RC.1 — QA

Línea base main afb96e8: 86/86 pruebas Node y Chromium modular WebGL/offline PASS. La investigación real de REA y los resultados originales están en docs/REA-INVESTIGATION.md y docs/evidence.

Candidata: 96/96 Node. Incluye las 86 regresiones anteriores, eventos de recogida/entrega sin mutación de estado, navegación de menús con mando, normales de vegetación, carga real de los cuatro GLB, cache asíncrona/recursos compartidos, integridad de modelos, articulaciones, siluetas, identidades de partidas, animación de personajes, cuatro perfiles y pasos fijos con 120 Hz. El validador comprueba Three.js fijado, licencia, cache PWA, integridad/frescura de distribución y HTML inline. npm audit: 0 vulnerabilidades observadas.

Pruebas Chromium ejecutadas:

- Modular WebGL, selección de conductores/perfiles, teclado, pausa/reanudación, modos, PWA y recarga offline: PASS.
- Documento autónomo completo con la red desactivada: PASS.
- Fallback 2D forzado y controles/modos/offline: PASS.
- Pérdida real de contexto WebGL, continuación 2D y reconstrucción 3D, con guardado v1 de Lola: PASS.

El navegador local bloquea file:// por política administrativa. No se intenta cambiar esa política ni se declara ese caso validado localmente; la prueba file:// independiente del workflow sí se ha observado en verde sobre la candidata.

Las capturas y su inspección están en docs/VISUAL-QA.md. La prueba visual registra errores de página y errores de consola para detectar fallos de shaders además de capturar imágenes. Escenas preparadas no certifican un playthrough. No se han observado GPUs físicas, dispositivos iPhone/Android, Steam Deck, Windows 11/Linux Mint ni mandos físicos. WebKit/Firefox, mezcla de audio, calidad artística final y rendimiento térmico siguen pendientes.

La auditoría adversarial corrigió recepción de sombras al cambiar de perfil, congelación de animación en pausa, normales de hojas, versionado integral del cache PWA, normales de las tapas de carrocería, pilares inclinados, sustitución de `$&` en la generación del HTML, carga de modelos cacheada, límites de partículas/marcas, coste de peatones lejanos y recuperación de GPU. Ver RELEASE-REPORT.md para limitaciones residuales. Ninguna puntuación artística se deduce del número de pruebas.

CI 47523233137 identificó una pérdida de contexto durante compilación de shaders: createShader devolvía null y shaderSource detenía el callback antes de programar el siguiente frame. Se programa la continuidad al principio del callback y se comprueba la pérdida usando la instancia que estaba dibujando, conservando el fallback y descartando eventos tardíos del canvas retirado. Los errores que no correspondan a pérdida de contexto no se silencian. La prueba de recuperación continúa siendo obligatoria.
