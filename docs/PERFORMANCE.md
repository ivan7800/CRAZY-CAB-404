# Presupuestos y medición

| Perfil | Pixel ratio máximo | Sombras | Radio de escena | Objetivo predeterminado | Presupuesto de diseño |
| --- | ---: | ---: | ---: | ---: | --- |
| LOW | 0,8 | desactivadas | 105 m | 30 FPS | ≤ 220 draw calls / ≤ 230k triángulos |
| MEDIUM | 1 | 512² | 155 m | 60 FPS | ≤ 350 calls / ≤ 450k triángulos |
| HIGH | 1,5 | 1024² + SSAO/FXAA | 240 m | 60 FPS | ≤ 750 calls / ≤ 1M triángulos |
| ULTRA | 2 | 2048² + SSAO/FXAA/bloom moderado | 300 m | 60 FPS | ≤ 850 calls / ≤ 1,2M triángulos, incluidas pasadas de postprocesado |

Son presupuestos/objetivos de diseño, no garantías. El limitador admite 30/60/120; LOW limita a 30. La simulación mantiene 60 Hz independientemente del dibujo y limita recuperación después de pausas. Las pruebas cubren refrescos 30/60/120/144 Hz. No hay promesa de 120 FPS en hardware sin medir.

SSAO usa 16 muestras y buffers a media resolución; el pase de normales no vuelve a renderizar mapas de sombras. Se usan atlas de cartelería y mapas de superficie compartidos, GLB cacheados, modelos ligeros de tráfico, frustum, límites de distancia, compactación de instancias y reutilización de buffers de efectos. Hay hasta 96 partículas y 192 marcas de derrape; no crecen con la duración de la partida. La resolución se reduce hasta 65% después de 45 envíos lentos y vuelve gradualmente después de 240 rápidos. La medida `submitMs` cubre envío CPU; no es tiempo GPU ni FPS real. La adaptación no usa esa medida como certificación de rendimiento.

Las capturas registran calls, triangles, geometries, textures y escala en docs/captures/metrics.json. El contexto es Chromium/SwiftShader, no una GPU física. La cifra de triángulos puede incluir la pasada de sombras; ULTRA tiene varias pasadas. No comparar sus cifras con LOW sin aclararlo.

Pendiente: medición con GPU en Windows 11, Linux Mint, Steam Deck, iPhone y Android; pruebas Chrome/Edge/Firefox/Safari; latencia de entrada, memoria prolongada y perfil térmico móvil. El bundle sin comprimir ronda 5,5 MB y el HTML autónomo un tamaño similar; el servidor puede aplicar compresión HTTP. Los datos se regeneran, no se afirma compresión meshopt/Draco.
