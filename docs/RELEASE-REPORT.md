# CRAZY CAB 404 — REMASTERED 3.0 RC.1

Estado: **candidata de desarrollo, no GOLD**. Base: main afb96e89e55dd5e5aa1ded25a2b1a9484d523bcb. Rama: remastered/3.0. No se autoriza una valoración 9,5/10 por número de archivos o pruebas.

## Implementado

- Three.js 0.180.0 local como motor completo de juego y garaje; sin CDN.
- Cuatro GLB originales con siluetas distintas, interiores, conductores, materiales, ruedas y dirección visual. IDs y prestaciones conservados.
- Ciudad reconstruida usando el plano anterior: seis distritos, 24 destinos, ocho atajos y cuatro rampas.
- Fachadas con profundidad, balcones, comercios/toldos, terrazas, palmeras curvas, marina y horizonte continuo.
- PBR con mapas de color/normal/rugosidad/AO, atlas de rótulos, reflejos de entorno, cielo/agua, ACES, niebla, sombras, SSAO/FXAA en HIGH/ULTRA y bloom moderado en ULTRA.
- Peatones articulados con marcha, saludo, impaciencia, evasión y transiciones de recogida/entrega; LOD por distancia; tráfico ligero con berlinas, compactos y minibuses.
- HUD y menús nuevos, garaje con vista previa de bloqueados, créditos, accesibilidad y preferencias persistentes.
- Cuatro perfiles, limitador hasta 120 Hz, simulación fija conservada, instancias, frustum y efectos con memoria acotada.
- PWA versionada y HTML autónomo compilado de forma reproducible.
- Fallback 2D y recuperación real tras pérdida de contexto.

## Conservación funcional

No se han modificado model.js, traffic.js, customers.js, stunts.js, legends.js, audio.js ni music.js respecto a la base. Las pruebas anteriores se mantienen. Todos los modos, economía, perfiles, récords, progresión, desbloqueos, música, controles e identificadores anteriores continúan. Esto es evidencia de conservación del código, complementada por regresión Node y navegador; no sustituye un playthrough manual completo.

## Validación observada

- Línea base: 86/86 Node y Chromium WebGL/offline.
- Candidata: 96/96 Node, validador de recursos/licencias/distribución, npm audit sin vulnerabilidades.
- Chromium modular WebGL + recarga offline: PASS.
- HTML autónomo con red desactivada: PASS. file:// bloqueado por política administrativa del Chromium local, no por una excepción JavaScript del juego; el gate separado de CI para file:// ha pasado.
- Fallback forzado: PASS.
- Pérdida de contexto, continuación 2D, reconstrucción 3D y partida v1 previa: PASS.
- Matriz de 27 capturas reales sin errores de página/consola: ver VISUAL-QA.md y captures/metrics.json. Ejecución completa [47524317203](https://github.com/ivan7800/CRAZY-CAB-404/actions/runs/47524317203), commit 4e19a0c, runtime 8efea938bfe8c12b.

## Aceptación aún pendiente

La versión no se presenta como final comercial. Hay límites artísticos y técnicos concretos:

- Carrocerías, rostros y entornos siguen siendo arte procedural estilizado y requieren una aceptación visual más exigente; no se certifica el salto artístico solicitado como 9,5/10.
- El rig es jerárquico simple; hay embarque, desembarque y celebración, pero no expresiones faciales ni apertura detallada de puertas.
- SSAO y los mapas PBR están integrados. Los recursos procedurales no usan compresión de modelos especializada ni streaming desde red; la ciudad acotada usa culling de instancias y LOD por densidad/distancia.
- Tráfico conserva circuitos y dimensiones/colisiones aproximadas; no se añaden rutas ni cruces peatonales autónomos. Los minibuses visuales respetan las dimensiones aproximadas del tráfico anterior.
- FPS, sensación de conducción, mando físico y calidad de audio pendientes de hardware real. No se afirma compatibilidad física completa con la lista de plataformas.
- GitHub Actions y Pages deben verificarse sobre el commit publicado. Un despliegue verde de la base no valida la candidata.

## Publicación

RC.1 puede integrarse y publicarse después de que los gates obligatorios y la inspección de capturas de la revisión final estén superados. La denominación GOLD permanece reservada para una aceptación artística y física suficiente; no se asigna una puntuación arbitraria. La versión desplegada y sus comprobaciones se registran en la [PR de publicación](https://github.com/ivan7800/CRAZY-CAB-404/pull/1) y en [Actions](https://github.com/ivan7800/CRAZY-CAB-404/actions). La URL de juego es https://ivan7800.github.io/CRAZY-CAB-404/ y la comparación visual está en docs/visual-comparison.html. No force push.
