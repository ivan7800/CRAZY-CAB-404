# CRAZY CAB 404 — REMASTERED 3.0 RC.1

Estado: **candidata de desarrollo, no GOLD**. Base: main afb96e89e55dd5e5aa1ded25a2b1a9484d523bcb. Rama: remastered/3.0. No se autoriza una valoración 9,5/10 por número de archivos o pruebas.

## Implementado

- Three.js 0.180.0 local como motor completo de juego y garaje; sin CDN.
- Cuatro GLB originales con siluetas distintas, interiores, conductores, materiales, ruedas y dirección visual. IDs y prestaciones conservados.
- Ciudad reconstruida usando el plano anterior: seis distritos, 24 destinos, ocho atajos y cuatro rampas.
- Fachadas con profundidad, balcones, comercios/toldos, terrazas, palmeras curvas, marina y horizonte continuo.
- PBR, texturas procedurales originales, reflejos de entorno, cielo, agua, ACES, niebla, sombras y bloom moderado en ULTRA.
- Peatones articulados, saludo y marcha, LOD por distancia; tráfico de menor coste.
- HUD y menús nuevos, garaje con vista previa de bloqueados, créditos, accesibilidad y preferencias persistentes.
- Cuatro perfiles, limitador hasta 120 Hz, simulación fija conservada, instancias, frustum y efectos con memoria acotada.
- PWA versionada y HTML autónomo compilado de forma reproducible.
- Fallback 2D y recuperación real tras pérdida de contexto.

## Conservación funcional

No se han modificado model.js, traffic.js, customers.js, stunts.js, legends.js, audio.js ni music.js respecto a la base. Las pruebas anteriores se mantienen. Todos los modos, economía, perfiles, récords, progresión, desbloqueos, música, controles e identificadores anteriores continúan. Esto es evidencia de conservación del código, complementada por regresión Node y navegador; no sustituye un playthrough manual completo.

## Validación observada

- Línea base: 86/86 Node y Chromium WebGL/offline.
- Candidata: 91/91 Node, validador de recursos/licencias/distribución, npm audit sin vulnerabilidades.
- Chromium modular WebGL + recarga offline: PASS.
- HTML autónomo con red desactivada: PASS. file:// bloqueado por política administrativa del Chromium local, no por una excepción JavaScript del juego; CI tiene un gate separado para file://.
- Fallback forzado: PASS.
- Pérdida de contexto, continuación 2D, reconstrucción 3D y partida v1 previa: PASS.
- Matriz de capturas reales: ver VISUAL-QA.md y captures/metrics.json. Los resultados se actualizan con la revisión final.

## Aceptación aún pendiente

La versión no se presenta como final comercial. Hay límites artísticos y técnicos concretos:

- Carrocerías, rostros y entornos siguen siendo arte procedural estilizado y requieren una aceptación visual más exigente; no se certifica el salto artístico solicitado como 9,5/10.
- No hay personajes esqueléticos de producción ni animación detallada de puertas, embarque/desembarque o expresiones faciales.
- No hay SSAO de pantalla completo, mapas de normales pintados, compresión de modelos especializada ni streaming de sectores. Hay sombras de contacto, sombreado PBR y LOD por densidad/distancia.
- Tráfico conserva circuitos y dimensiones/colisiones aproximadas; no se añaden rutas, cruces peatonales autónomos ni autobuses de tamaño incompatible con los colliders.
- FPS, sensación de conducción, mando físico y calidad de audio pendientes de hardware real. No se afirma compatibilidad física completa con la lista de plataformas.
- GitHub Actions y Pages deben verificarse sobre el commit publicado. Un despliegue verde de la base no valida la candidata.

## Publicación

La rama de desarrollo y una PR borrador son el destino de revisión de RC.1. No integrar main ni desplegar la remasterización mientras los gates o la aceptación anterior sigan pendientes. El sitio oficial puede seguir sirviendo Ultra 2.0; eso no se registra como publicación de 3.0. No force push.
