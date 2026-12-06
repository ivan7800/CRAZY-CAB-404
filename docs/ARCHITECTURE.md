# Arquitectura 4.0

El ejecutable principal ya no importa `gl.js` ni `world.js`: el juego completo se dibuja con `RemasteredRenderer`. Ambos archivos anteriores se conservan para las pruebas históricas de geometría, sin duplicar la simulación.

```text
src/model.js, traffic.js, customers.js, stunts.js, legends.js
  └── estado JavaScript sin Three.js, DOM ni recursos GPU
src/main.js
  ├── entrada / audio / persistencia / interfaz existentes
  ├── pasos fijos de simulación a 60 Hz
  ├── vista (eye, at, FOV) + lectura de estado
  └── rendering/renderer.js
       ├── state-adapter.js → eventos visuales a partir de cambios de estado
       ├── resources.js → GLTFLoader + caché y promesas compartidas
       ├── vehicles/models.js → modelos originales / tráfico ligero
       ├── environment/city.js → plano original + instancias / frustum / distancia
       ├── materials/library.js → materiales, grano y rótulos locales
       ├── atmosphere.js → cielo, agua, entorno, sol y sombras
       ├── characters/people.js → extremidades y animación de presentación
       └── effects/arcade.js → partículas, chispas, celebraciones y marcas con capacidad fija
```

La adaptación consiste en lectura de estado y transformaciones de actores persistentes. No copia ni vuelve a implementar tarifas, colisiones, IA o progresión. La selección de un conductor conserva su identificador y prestaciones anteriores, aunque el arquetipo visual se reconstruya.

## Propiedad de recursos

Resources es propietario de los cuatro modelos parseados. Las solicitudes simultáneas comparten una promesa; cada consumidor recibe una jerarquía clonada con geometrías/materiales compartidos. MaterialLibrary posee cachés deterministas de mapas de color, normal, rugosidad y AO, además de un atlas de rótulos; los actores y efectos pertenecen al renderizador. dispose libera GPU, entorno, postprocesado, geometrías, materiales y texturas. Los caches tienen límites naturales (4 taxis, hasta 48 representaciones para 24 vehículos, 72 peatones y 24 marcadores) y partículas/marcas tienen capacidad explícita.

La escena estática usa InstancedMesh. Cada conjunto conserva matrices fuente; las visibles se compactan por distancia y frustum cada cuatro dibujos. Se descartan detalles pequeños a distancia; peatones y tráfico tienen radios según perfil. Es LOD por densidad y distancia, no streaming de sectores desde red ni mallas esqueléticas comerciales.

## Compilación y distribución

`npm ci` instala versiones fijadas por package-lock.json. `npm run build` genera GLB originales, iconos, bundle local esbuild IIFE, HTML autónomo con CSS/código/modelos inline, licencia y service worker con hash del contenido. Los GLB están también en assets/models para inspección externa; el catálogo base64 permite parseo asíncrono sin fetch en file:// u offline. Sin CDN ni fuentes descargadas.

La PWA conserva un cache explícito de los recursos mínimos de ejecución. El HTML autónomo no registra service worker. Nunca se concatenan módulos Three.js manualmente. El HTML embebido se incorpora con callback de reemplazo para evitar que las secuencias `$&` de librerías se interpreten como sustituciones de texto.

## Fallos gráficos

Si falla WebGL2 o el contexto se pierde, se dispone el renderizador y se cambia a Overhead sobre un canvas nuevo. La simulación se pausa al perder contexto; el usuario puede continuar en 2D o pulsar Recuperar 3D. La recuperación crea recursos nuevos, conservando el estado de la partida. El navegador sin WebGL2 utiliza 2D; no se afirma soporte Three.js WebGL1.

## Límites deliberados

La interfaz sigue orquestada en main para evitar una reorganización extensa. Los módulos de simulación permanecen en sus rutas originales. Hay PBR, texturas procedurales, SSAO a media resolución, sombras, FXAA y bloom selectivo, pero no se presenta esta candidata como un paquete de arte modelado manualmente de calidad comercial. La lista detallada de aceptación pendiente está en RELEASE-REPORT.md.

## Fuentes de arte y medición de la 4.0 RC1

`vehicles/surfaces.js` construye cascos indexados con UV, tubos y agrupaciones por material. El compilador usa los mismos perfiles que las pruebas. Las ruedas y las puertas mantienen nodos independientes en glTF. El renderizador cachea los nodos animables al seleccionar el taxi y hace girar la puerta derecha durante el traslado de un cliente con el coche detenido.

`environment/architecture.js` genera arcos con hueco, cubiertas dentadas, hastiales y volúmenes curvos para las instancias de ciudad. `environment/pavilion.js` dibuja el mural y el espacio del garaje. Los peatones reconstruyen su pose a partir de la marcha de la simulación. El conductor exportado se consolida con color por vértice.

`rendering/timing.js` solicita muestras de GPU sin bloquear el dibujo. En cada intervalo admite una consulta pendiente y descarta resultados discontinuos. El contador de cuadros usa el tiempo transcurrido entre dibujos. La opción de intercambiar las acciones se guarda en `cab-action-order`; el esquema clásico se aplica a partidas anteriores.
