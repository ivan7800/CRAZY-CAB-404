# CRAZY CAB 404 — Ultra Edition 2.0.0-rc.1

Prototipo independiente de conducción arcade de taxis, código y recursos geométricos originales. Sin assets, música, código ni marcas del juego de referencia. No afiliado a SEGA.

## Jugar
- Abrir `CRAZY-CAB-404.html` directamente en Edge, Chrome o Firefox. No necesita instalar nada. WebGL para 3D; vista superior 2D si WebGL no está disponible. Si el navegador bloquea funciones de archivos locales, utilizar un servidor HTTP.
- Para desarrollo: `python -m http.server 8080` (Windows/Linux) y abrir `http://localhost:8080`.
- Teclado: WASD/flechas; E turbo, Espacio derrape, P/Escape pausa. Mando estándar RT/LT, stick izquierdo, A/X; botones táctiles.
- Detente en el círculo de color de un cliente, sigue flecha/minimapa y detente en el verde. Consigue propinas por esquivas cercanas y derrapes mientras progresas hacia el destino; los golpes reducen la comodidad. Arcade 180 s, relajado 300 s, paseo libre sin límite global. Los clientes sí tienen límite individual.

## Publicación
Repositorio `ivan7800/CRAZY-CAB-404`, rama `main`. Settings > Pages > Build and deployment > Source > GitHub Actions. Ejecutar el workflow Quality and Pages si no arranca automáticamente. Requiere que Pages esté habilitado y acceso de escritura. URL esperada: https://ivan7800.github.io/CRAZY-CAB-404/ (workflow R09 completado correctamente; RC.1 pendiente de ejecución).

## Arquitectura
`src/legends.js` conductores, desafíos y progresión; `src/music.js` composiciones y eventos; `src/audio.js` síntesis Web Audio; `src/stunts.js` rampas, saltos y combos; `src/customers.js` perfiles, ofertas, economía y valoración; `src/traffic.js` tráfico, señales y peatones; `src/model.js` simulación independiente, `src/gl.js` renderizador WebGL 1 original, `src/world.js` geometría y objetos, `src/fallback.js` vista superior 2D, `src/main.js` controles/interfaz/audio, `tools/build_portable.py` compilación HTML sin dependencias externas.

## QA
`npm test` con Node 22. Prueba Chromium opcional: instalar Playwright (`python -m pip install playwright`), instalar navegador (`python -m playwright install chromium`), ejecutar `python tests/browser.py`. Para documento autónomo sin servidor: `CAB_INLINE=1 python tests/browser.py` (PowerShell: `$env:CAB_INLINE='1'; python tests/browser.py`).

## Palm Bay R02
36 manzanas distribuidas en seis distritos diseñados mediante un plano explícito: Altos de Riviera, Riviera, Centro comercial, Downtown, Sunset y Puerto de Palm Bay. Ocho atajos norte-sur atraviesan manzanas; están marcados en amarillo en el minimapa. 24 destinos conectados por la red de calles. Desnivel de 0 a 18 m con pendientes continuas. La resistencia de la pendiente afecta ligeramente a la velocidad. Los muelles decorativos quedan fuera del área conducible. La flecha apunta al objetivo, no calcula indicaciones giro a giro; el tiempo y tarifa usan distancia por la red principal, sin contar los atajos. La malla 3D es geométrica original, no arte final.

## QA y limitaciones
- `npm test`: 16/16 pruebas correctas (Node). Incluye conectividad de todos los destinos mediante flood-fill de 1 m, conducción simulada por cada atajo, límites, pendientes, malla finita y regresión de carreras.
- `CAB_INLINE=1 python tests/browser.py`: Chromium en vista 2D, inicio, aceleración, pausa, reanudación, menú y paseo libre sin errores JS.
- No se ha comprobado renderizado 3D real, rendimiento FPS, mando físico, móvil ni campaña manual completa. El entorno no habilita WebGL. R05 añade saltos balísticos, inclinación amortiguada de carrocería y rampas; no es una simulación independiente de cuatro ruedas. R07 añade una banda sonora instrumental sintetizada; pendiente escucha y mezcla en hardware real. Los peatones patrullan aceras sin cruzar calles. Los vehículos siguen seis circuitos fijos, sin adelantamiento autónomo ni rutas calculadas en tiempo real. Los recursos geométricos requieren pulido artístico adicional.
- Se mantiene JS/WebGL sin dependencias externas. No se ejecutó REA ni se analizó el binario comercial original; se consultaron las pautas de REA como referencia para verificación y separación de evidencias.

## R03 Living City
24 vehículos en seis circuitos cerrados de carril derecho, tres carrocerías, 25 cruces con fases alternas y 72 peatones animados con reacción de evasión. La simulación y las vistas 3D/2D comparten estado. Los semáforos regulan el tráfico IA; el jugador conserva libertad arcade. Las pruebas nuevas cubren separación, continuidad, semáforos, seguimiento, aceras y pausa.

## R04 Crazy Customers
Seis perfiles (habitual, con prisa, turista, aventurero, VIP y mensajero), ofertas estables identificadas por color, destinos especiales VIP dentro de los 24 existentes, plazos y tarifas diferenciados, comodidad, propinas por progreso, límite del 65% de tarifa para propinas, valoración por carrera y clase final S–D. Las colisiones a velocidad alta penalizan comodidad con intervalo de protección. El sistema es determinista; no usa cuentas, dinero real ni servidor. Las animaciones individuales y el ajuste manual de dificultad quedan pendientes.

## R05 Crazy Stunts
Cuatro rampas naranjas en atajos. Para saltar, circula a 12 m/s (43,2 km/h) o más en el sentido de subida. E o A activa Dash con nueva pulsación y recarga de cuatro segundos; Espacio o X y giro activan derrape con deslizamiento. Puntos de estilo separados de la caja, combos de cinco segundos con multiplicador máximo x2, giros aéreos y propinas de salto sujetas al límite R04. El coche mantiene colisiones de edificios aun en el aire; puede superar tráfico si tiene suficiente altura. Sin recogidas ni entregas en vuelo. No hay suspensión por rueda ni volteretas completas. El uso del turbo en una rampa puede acabar en aterrizaje duro. Validación manual de sensación, gráficos y rendimiento pendiente.

## R06 Dreamcast Premium
Dirección low-poly arcade original: carrocerías facetadas, parabrisas inclinados, ruedas poligonales, palmeras con hojas triangulares, escaparates, detalles de fachadas, barcos y horizonte costero. Iluminación direccional cálida y ambiente frío, niebla atmosférica, sombras de contacto geométricas (sin mapas de sombras), efectos geométricos de turbo y derrape, FOV dinámico e interfaz arcade. No requiere recursos externos. Se conserva la física y el trazado; fallback 2D funcional anterior. Validación visual física y rendimiento pendientes; no es una certificación de calidad comercial.

## R07 Palm Bay FM
Cuatro composiciones instrumentales originales de 32 compases (Redline Avenue, Concrete & Sunshine, Pacific Switchback, Last Fare at Sunset), con arreglos de bajo, guitarra sintetizada, melodía y percusión. Rotación automática; R o botón FM cambia de tema. Música 25% y efectos 45% por defecto, ajustes locales independientes y silencio general. Motor, viento y derrape continuos, señales de turbo, salto, aterrizaje, impacto y pasajeros. Web Audio local, sin descargas ni muestras externas. La síntesis se parece a instrumentos eléctricos pero no es una grabación de guitarras reales. Escucha y ajuste de mezcla pendientes.

## R08 Taxi Legends
Mara Cruz (Golden Classic) y Nico Vega (Blue Rocket) disponibles desde el principio; Lola Santos (Coral Cruiser) tras 3 carreras; Kai Romero (Mint Phantom) tras 8 carreras o un desafío ganado. Cuatro carrocerías/colores, aceleración, velocidad, giro y frenada diferenciados. Contrarreloj: ocho controles en orden, 150 segundos. Acrobacias: 450 puntos, al menos un salto limpio y un derrape, 120 segundos. Sin pasajeros en desafíos. Récords por conductor y modo, progresión guardada en localStorage; los turnos cronometrados deben terminar, paseo libre se guarda al volver al menú. No requiere cuenta ni servidor. Modelos y dificultad pendientes de aceptación visual y manual.

## R09 Performance Edition
Calidad Baja/Media/Alta con objetivos 30/60/60 FPS y resolución escalada; no garantiza esos FPS. Malla estática agrupada por celdas, descarte conservador de frustum, actores por distancia, buffer dinámico reutilizable, simulación fija 60 Hz y HUD a ~12 Hz. En menú/pausa objetivo 12 FPS; pestaña oculta no dibuja. Mando estándar RT/LT, stick o cruceta, A turbo, X derrape, Y radio, Start pausa; Fallback 2D al perder WebGL. Pantalla completa si el navegador la admite. PWA: visita HTTPS online primero y espera «Sin conexión: preparado», después usa instalar/añadir a inicio del navegador si está disponible. Cache versionada del juego, actualizaciones activadas al cerrar pestañas anteriores. HTML autónomo sigue funcionando sin instalar. Validación física en Windows/Linux/Steam Deck/móvil pendiente.

## R10 — Complete Edition RC.1
Cierre funcional de las diez fases. Gatillos analógicos proporcionales, guardado incremental de paseo libre sin duplicar carreras al salir, iconos PWA PNG de 192/512 generados con `python tools/build_icons.py`, desconexión de filtros de audio y nueva puerta de calidad Chromium modular/offline y HTML autónomo. Para servir localmente, genera los iconos y ejecuta `python -m http.server 8080`. El workflow genera iconos y HTML y ejecuta las pruebas antes de desplegar. La versión es candidata, no GOLD certificado: requiere validar rendimiento, controles físicos, calidad audiovisual y equilibrio de desafíos. No se usa un binario de terceros ni se ejecuta REA.

CI uses Ubuntu 24.04 explicitly for compatibility with the pinned Playwright version and its bundled Chromium. All three browser checks must pass before Pages deployment; no gate is bypassed.

## Ultra Edition — visual overhaul
WebGL 1 retained: atmospheric sky/clouds, sun and fog, per-pixel lighting, procedural asphalt/glass/sea shading, four detailed taxi silhouettes, original geometric storefront lettering, balconies, palms and street furniture, richer animated people and effects, redesigned HUD and chase camera. Geometry format and simulation unchanged. Quality controls shader detail and actor range; no external assets, runtime packages or CDN. Still stylized procedural geometry, not photorealistic; no shadow maps or skeletal animation. Physical GPU performance and visual acceptance pending. CI requires real WebGL context (software Chromium acceptable), forced 2D and offline checks, and exports a screenshot.
