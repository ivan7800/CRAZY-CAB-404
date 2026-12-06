# QA visual · Premium Arcade 4.0 RC1

Se ejecutaron dos distribuciones completas en Chromium con WebGL2 y SwiftShader. El juego de partida corresponde a `c52e80a`. La compilación de la RC tiene el identificador `d9f469281bbe0fbf`.

![Garaje y calles, antes y después](comparison/palm-bay.jpg)

Las seis imágenes originales de [la comparación](comparison/) se tomaron a 1100 × 650, en LOW y con movimiento reducido. Las dos versiones usan los mismos conductores, posición, orientación y ángulo de exposición. La simulación sigue avanzando hasta congelar el fotograma, por lo que algún peatón o coche de tráfico puede encontrarse en otro punto. Los parámetros se conservan en [poses.json](comparison/poses.json).

## Inspección

| Escena | Qué se ve y qué queda pendiente |
| --- | --- |
| [Golden Classic](captures/taxi-mara.png) y [Blue Rocket](captures/taxi-nico.png) | La vista de tres cuartos distingue la parrilla y la cubierta alta de Mara del capó bajo y las ópticas alargadas de Nico. Se corrigió el ángulo inicial, que ocultaba el frontal. |
| [Coral Cruiser](captures/rear-lola.png) y [Mint Phantom](captures/rear-kai.png) | Se distinguen el habitáculo abierto y las aletas del descapotable, y el techo elevado con portaequipajes del compacto. |
| [Riviera](captures/district-riviera.png) y [Downtown](captures/district-downtown.png) | Se ven los objetos dentro de los escaparates a través de las arcadas. La repetición de algunas plantas y alineaciones sigue siendo visible. |
| [Pasajeros](captures/pedestrian-close.png) y [tráfico](captures/traffic.png) | La ropa y la marcha se leen de cerca. Los rasgos siguen muy esquemáticos y la entrada al taxi requiere aceptación visual en movimiento. |
| [Salto](captures/jump.png), [derrape](captures/drift.png) y [turbo](captures/turbo.png) | La escena conserva vía, taxi e indicadores durante las maniobras. Las poses preparadas sirven para examinar los fotogramas. |
| [1440p](captures/screen-1440p.jpg) y [móvil](captures/screen-touch.jpg) | Capturas del compositor a la resolución indicada. En móvil se inyectaron pulsación y liberación táctiles en el acelerador y se observó velocidad superior a 5 km/h. |

La [matriz de 32 fotogramas](captures/metrics.json) incluye seis distritos, dos ángulos por taxi, garaje, costa, HUD, resultados, maniobras y perfiles. Terminó con cero errores registrados. El [recorrido de pantallas](captures/device-views.json) añade cuatro vistas independientes. La validación de iluminación, puesta en escena, animación y fluidez en una sesión larga sigue abierta.
