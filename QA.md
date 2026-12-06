# Premium Arcade 4.0 RC1 · QA

## Compilación y simulación

`npm ci`, `npm run build`, `npm test` y `npm run validate` se ejecutaron sobre la distribución local. Pasaron 100 pruebas Node. Entre ellas hay regresiones para la geometría y las UV de los cuatro GLB distribuidos, los materiales de freno y las bisagras, los nueve estilos de tráfico con LOD, las normales de arquitectura, la flexión de rodilla y los resultados discontinuos de las consultas de GPU. Se conservan las pruebas de las veinte combinaciones de conductor y modo, de las tarifas, de la progresión, de la circulación y de los trucos.

El [workflow de la compilación jugable](https://github.com/ivan7800/CRAZY-CAB-404/actions/runs/47664712283) pasó la verificación de WebGL, PWA sin conexión, HTML autónomo, fallback 2D, guardados y recuperación de contexto. El despliegue en Pages se reserva a main. También se completaron las cuatro capturas de dispositivo mediante el compositor de Chromium 158, con eventos táctiles emulados.

## Reproducir con Chromium

```sh
CAB_REQUIRE_GL=1 python3 tests/browser.py
CAB_INLINE=1 CAB_REQUIRE_GL=1 python3 tests/browser.py
CAB_INLINE=1 CAB_FILE=1 CAB_REQUIRE_GL=1 python3 tests/browser.py
CAB_FORCE_2D=1 python3 tests/browser.py
python3 tests/recovery.py
python3 tests/visual_qa.py
python3 tests/device_views.py
```

El primer recorrido arranca con WebGL, conduce, pausa, navega por modos y recarga la PWA sin conexión. Las siguientes ejecuciones prueban el documento inline aislado, la navegación directa por archivo y el fallback 2D. La recuperación parte de una partida v1 con Lola desbloqueada, pierde contexto, conduce en 2D y reconstruye el 3D dos veces.

Para reproducir la comparación se necesita Pillow además de Playwright. Desde una copia limpia de la RC se puede usar un segundo worktree.

```sh
git worktree add --detach ../cab-base c52e80ad364b9fca4cd7521067f57938692b4cdc
python3 tests/compare_releases.py ../cab-base
```

[Informe visual](docs/VISUAL-QA.md) · [Mediciones](docs/PERFORMANCE.md) · [Aceptación por categoría](docs/RELEASE-REPORT.md).
