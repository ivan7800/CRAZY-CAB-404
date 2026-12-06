# CRAZY CAB 404 — PREMIUM ARCADE 4.0 RC.1

Recreativa de taxis independiente en Palm Bay, con motor Three.js local, cuatro vehículos originales, cinco modos, seis distritos y música sintetizada original. Candidata de desarrollo: [estado y límites de aceptación](docs/RELEASE-REPORT.md). Sin afiliación a SEGA ni recursos extraídos de videojuegos comerciales.

![Comparación del juego en el garaje, Riviera y Downtown](docs/comparison/palm-bay.jpg)

En el garaje, las flechas de selección cambian de taxi y los botones de giro muestran la carrocería desde ocho ángulos. En Ajustes puedes intercambiar turbo y derrape para teclado y mando. Los botones táctiles conservan su función indicada.

## Instalar y jugar

Node 24 (Node 22 para el juego también), npm y Python 3:

```sh
npm ci
npm run build
npm start
```

Abrir http://localhost:3000. Para distribución autónoma, abrir CRAZY-CAB-404.html, generado por la compilación. Contiene código, modelos y CSS y no necesita red. WebGL2 para 3D; fallback superior 2D cuando no está disponible. Si una política del navegador bloquea file://, usar HTTP local.

WASD/flechas: acelerar, frenar/marcha atrás y girar. Espacio: derrape. E: Dash/turbo. P/Escape: pausa. R: radio. Mando estándar: RT/LT, stick izquierdo, A turbo, X derrape, Y radio, Start pausa. Botones táctiles en pantallas compatibles.

Detente junto a un cliente y sigue la flecha/minimapa hasta el círculo verde. Tarifas, propinas, comodidad y plazos dependen del perfil. Rampas naranjas: acelera en el sentido de subida. Cinco modos: Arcade, Relajado, Paseo libre, Contrarreloj y Acrobacias. Los cuatro IDs, requisitos de desbloqueo, estadísticas, récords y guardados anteriores se conservan. El garaje permite ver también los taxis bloqueados.

## Desarrollo y comprobación

```sh
npm test
npm run validate
python3 -m pip install playwright==1.51.0
python3 -m playwright install chromium
CAB_REQUIRE_GL=1 python3 tests/browser.py
CAB_INLINE=1 CAB_REQUIRE_GL=1 python3 tests/browser.py
CAB_FORCE_2D=1 python3 tests/browser.py
python3 tests/recovery.py
python3 tests/visual_qa.py
```

En sistemas sin `chromium` global, usar `CAB_BUNDLED_CHROMIUM=1`. `CAB_INLINE=1 CAB_FILE=1` comprueba la navegación real file://; sin CAB_FILE, la prueba sirve el documento completo desde memoria con la red desactivada. No se confunden ambos resultados. Las capturas son del juego real; `?qa=1` habilita preparación determinista de escenas, sin modificar el juego normal.

`npm run build` reconstruye los GLB desde sus fuentes originales, los iconos, dist/game.js, CRAZY-CAB-404.html, la licencia local y el service worker versionado. No editar las salidas generadas. `python3 tools/build_portable.py` conserva la entrada de compilación anterior, con npm ci requerido.

## PWA y offline

Visitar por HTTPS o localhost, esperar «Sin conexión: preparado» en Ajustes y recargar sin red. La PWA usa un cache explícito con hash del contenido, sin CDN ni fuentes remotas. Las versiones nuevas se activan al cerrar las pestañas anteriores. El HTML autónomo es una distribución separada con recursos inline.

## Documentación y publicación

[Arquitectura](docs/ARCHITECTURE.md) · [dirección artística](docs/ART-DIRECTION.md) · [REA real](docs/REA-INVESTIGATION.md) · [rendimiento](docs/PERFORMANCE.md) · [QA visual](docs/VISUAL-QA.md) · [licencias](THIRD_PARTY_ASSETS.md) · [QA](QA.md).

Desarrollo en `premium/4.0`. Actions compila, prueba WebGL/2D/offline/file://, recupera contexto, genera capturas y empaqueta. Solo main tiene despliegue Pages. Sitio oficial esperado: https://ivan7800.github.io/CRAZY-CAB-404/. Una candidata con aceptación pendiente no se integra ni se publica como 4.0 final. Ver RELEASE-REPORT.md para distinguir la versión desplegada de la rama de desarrollo.
