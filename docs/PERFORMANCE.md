# Presupuestos y medición

| Perfil | Pixel ratio máximo | Sombras | Radio de escena | Objetivo predeterminado | Presupuesto de diseño |
| --- | ---: | ---: | ---: | ---: | --- |
| LOW | 0,8 | desactivadas | 105 m | 30 FPS | ≤ 220 draw calls / ≤ 230k triángulos |
| MEDIUM | 1 | 512² | 155 m | 60 FPS | ≤ 350 calls / ≤ 450k triángulos |
| HIGH | 1,5 | 1024² + SSAO/FXAA | 240 m | 60 FPS | ≤ 750 calls / ≤ 1M triángulos |
| ULTRA | 2 | 2048² + SSAO/FXAA/bloom moderado | 300 m | 60 FPS | ≤ 850 calls / ≤ 1,2M triángulos, incluidas pasadas de postprocesado |

Son presupuestos/objetivos de diseño, no garantías. El limitador admite 30/60/120; LOW limita a 30. La simulación mantiene 60 Hz independientemente del dibujo y limita recuperación después de pausas. Las pruebas cubren refrescos 30/60/120/144 Hz. No hay promesa de 120 FPS en hardware sin medir.

SSAO usa 16 muestras y buffers a media resolución; el pase de normales no vuelve a renderizar mapas de sombras. Se usan atlas de cartelería y mapas de superficie compartidos, GLB cacheados, modelos ligeros de tráfico, frustum, límites de distancia, compactación de instancias y reutilización de buffers de efectos. Hay hasta 96 partículas y 192 marcas de derrape; no crecen con la duración de la partida. La resolución se reduce hasta 65% después de 45 envíos lentos y vuelve gradualmente después de 240 rápidos. La medida `submitMs` cubre envío CPU; no es tiempo GPU ni FPS real. La adaptación no usa esa medida como certificación de rendimiento.

## Resultados de la compilación d9f469281bbe0fbf

Máximos observados por columna en las 32 capturas de la matriz a 1100 × 650 y en su par móvil. Los cuadros y vehículos difieren entre perfiles.

| Perfil | Fotogramas inspeccionados | Máximo de llamadas | Máximo de triángulos |
| --- | ---: | ---: | ---: |
| LOW | 28 | 215 | 168 204 |
| MEDIUM | 1 | 326 | 368 830 |
| HIGH | 2 | 545 | 785 155 |
| ULTRA | 1 | 556 | 787 228 |

Los semáforos se agrupan en tres instancias de dibujo por tipo de pieza. La muestra de MEDIUM pasó de 369 a 326 llamadas tras esa optimización. Las cifras de HIGH y ULTRA incluyen las pasadas de sombras y posprocesado.

| Pantalla de prueba | Perfil | Búfer 3D | Llamadas | Triángulos |
| --- | --- | --- | ---: | ---: |
| 1920 × 1080 | MEDIUM | 1920 × 1080 | 328 | 391 834 |
| 2560 × 1440 | HIGH | 2560 × 1440 | 545 | 845 451 |
| 1280 × 800 | LOW | 1024 × 640 | 159 | 165 128 |
| 390 × 844 táctil | LOW | 312 × 675 | 139 | 120 356 |

`submitMs` mide el envío desde CPU. `gpuMs` conserva la última consulta de GPU válida y `observedFps` cuenta dibujos sobre tiempo transcurrido. Con SwiftShader el trabajo gráfico se ejecuta en CPU y la captura interrumpe el ritmo de dibujo. Estas observaciones no establecen los FPS sostenidos de un PC, Steam Deck o teléfono físico. Quedan abiertas las pruebas prolongadas de memoria, temperatura y latencia con mando.

La distribución contiene 5 211 636 bytes de JavaScript y 5 234 457 bytes de HTML autónomo. [Métricas por escena](captures/metrics.json) · [Mediciones por resolución](captures/device-views.json).
