# QA visual — Remastered 3.0 RC.1

Capturas **reales**, producidas por Playwright/Chromium/WebGL2 (SwiftShader), sin imágenes conceptuales ni sustitución del frame por una ilustración. `tests/visual_qa.py` registra errores JavaScript y errores de consola/shaders, prepara escenas mediante `?qa=1`, espera dibujos reales y detiene únicamente la presentación para capturar. Las escenas preparadas de turbo, salto y derrape no se anuncian como un playthrough manual. El reloj de FPS mostrado corresponde a renderizado por software, no a hardware de consumo.

Matriz final de 27 capturas: Actions [47524317203](https://github.com/ivan7800/CRAZY-CAB-404/actions/runs/47524317203), commit 4e19a0c, runtime `8efea938bfe8c12b`. Todos los controles de navegador de esa revisión pasaron.

## Comparación

| Ultra Edition 2.0 | Remastered 3.0 RC.1 |
| --- | --- |
| ![Ultra real](baseline/ultra-2.0.png) | ![Remastered real](captures/comparison-high-nico.png) |

Ambas comparan el punto de partida con Nico y el perfil HIGH, a 1100 × 650. La base se capturó en Chromium local; se identifica el origen de la matriz final en captures/metrics.json. Los navegadores/entornos pueden diferir, por lo que no se deducen comparaciones de FPS ni colorimetría calibrada.

La nueva versión mejora la continuidad de carrocerías, transparencia/interiores, reflejos, fachada modular, escaparates, toldos, vegetación y jerarquía del HUD. Conserva la red de calles. La repetición de manzanas y la simplificación de rostros/siluetas aún son perceptibles. No basta para certificar el objetivo artístico 9,5/10.

## Matriz de capturas

- [Título](captures/title.png), [garaje](captures/garage.png) y taxis [Classic](captures/taxi-mara.png), [Rocket](captures/taxi-nico.png), [Cruiser](captures/taxi-lola.png), [Phantom](captures/taxi-kai.png).
- Distritos: [Altos](captures/district-altos.png), [Riviera](captures/district-riviera.png), [comercial](captures/district-comercial.png), [Downtown](captures/district-downtown.png), [Sunset](captures/district-sunset.png), [puerto](captures/district-puerto.png).
- [Costa](captures/coast.png), [tráfico](captures/traffic.png), [peatones](captures/pedestrians.png), [rampa](captures/ramp.png), [salto](captures/jump.png), [derrape](captures/drift.png), [turbo](captures/turbo.png), [recogida/HUD](captures/pickup.png), [resultados](captures/results.png).
- Perfiles [MEDIUM](captures/profile-medium.png), [HIGH](captures/profile-high.png), [ULTRA](captures/profile-ultra.png); las escenas de distrito usan LOW.
- [Menú móvil](captures/mobile-menu.png) y [HUD táctil](captures/mobile-hud.png), viewport 390 × 844 con contexto móvil/táctil emulado. No es una captura de un iPhone o Android físico.

La comparación navegable está en [visual-comparison.html](visual-comparison.html). Descargar el repositorio y abrirla localmente, o servirlo con npm start.

## Hallazgos y correcciones

1. Normales invertidas de tapas de carrocería: corregidas; se comprobaron modelos cargados y sus siluetas.
2. Pilares delanteros con inclinación opuesta al parabrisas: corregidos, con pilares traseros y cabina transparente.
3. Asfalto con grano de escala excesiva: UV de superficies en coordenadas mundiales.
4. Horizonte de conos y terreno visible como borde abrupto: sustituido por crestas continuas y muro/rail norte.
5. Demasiadas llamadas de personajes distantes: representación instanciada de menor detalle.
6. Modelos GLB sin flags de sombras después de exportación: restaurados al parsear el modelo; sombras de contacto en todos los perfiles.
7. Contador ULTRA que mostraba solo la última pasada: reset explícito y suma de las pasadas del compositor.
8. Framing móvil del garaje: elevado para separar el taxi de las opciones.
9. Materiales cacheados sin recepción de sombras tras LOW → HIGH: recompilación al cambiar la capacidad de sombras.
10. Normales de frondas canceladas por caras duplicadas: corregidas, con doble cara en el material.
11. Escaleras, toldos y bancos separados del corredor de evasión peatonal, manteniendo el plano y las colisiones originales.
12. Marina: cotas de cascos corregidas respecto al agua, explanada para contenedores, pilotes y bases de faro/garaje prolongados bajo la línea de agua.
13. Fundaciones sobre pendiente: elevación de plataforma por extremos y escaleras, dentro de manzanas sólidas.

## Límites residuales

La iluminación estilizada y los modelos procedurales siguen requiriendo refinamiento artístico. El puerto y zonas densas necesitan medición de GPU real. El rig es jerárquico simple, con embarque/bajada/celebración y sin expresiones faciales ni apertura detallada de puertas. No se declaran resueltos los objetivos de arte final, playthrough completo, compatibilidad física y rendimiento por dispositivo. Consultar RELEASE-REPORT.md.
