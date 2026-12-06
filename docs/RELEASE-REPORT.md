# Premium Arcade 4.0 RC1

Base de desarrollo `c52e80ad364b9fca4cd7521067f57938692b4cdc`. La revisión se presenta en [PR 3](https://github.com/ivan7800/CRAZY-CAB-404/pull/3). La aceptación artística y las mediciones de hardware quedan abiertas.

## Resultado de la auditoría

En 3.0, las cuatro carrocerías escalaban la misma sección transversal. El acabado estático eliminaba las UV al unir mallas, los habitáculos del tráfico eran cajas y las extremidades cercanas eran cápsulas rígidas. Las seis filas de manzanas compartían la misma planta y la misma composición de ventanas. El garaje ocultaba parte del coche detrás de la interfaz según la relación de aspecto. Los recursos de la rama se pueden comparar con el ejecutable de partida en [la lámina y sus imágenes originales](comparison/).

Se evaluó Blender, disponible en el entorno. Se escogieron perfiles de chapa y geometría editables en JavaScript para que una instalación limpia de npm regenere exactamente los GLB. Los arcos, hastiales y fachadas siguen el sistema de instancias del motor. El tráfico reutiliza las dimensiones de las clases existentes y los modelos lejanos simplifican mallas y materiales. La revisión mantuvo el trazado y las reglas de carrera.

## Evaluación visual y técnica

| Categoría | Objetivo | Evidencia y trabajo de aceptación |
| --- | ---: | --- |
| Dirección artística | 9,5 | Garaje costero y seis interiores de escaparate originales. Evaluar la identidad durante una sesión completa. |
| Modelado de taxis | 9,5 | Cuatro GLB con estaciones de carrocería, pasos de rueda, UV, cabinas y llantas propias. El acabado de faros y juntas sigue siendo estilizado. |
| Arquitectura | 9,5 | Arcadas con hueco, balcones, cubiertas y seis hitos. En algunas avenidas aún se reconocen módulos simétricos repetidos. |
| Materiales | 9,0 | Chapa con clearcoat, cromados, cristal y mapas de superficie. Comparar reflejos en distintas pantallas. |
| Iluminación | 9,5 | Entorno con bandas de reflexión y sombras graduadas por perfil. LOW tiene menos separación entre planos. |
| Personajes | 9,0 | Mandíbula, cejas, nariz, cabello, ropa y accesorios. Los primeros planos muestran los límites de la malla de rostro. |
| Animaciones | 9,0 | Articulación de rodilla y codo, brazos de saludo y puertas durante transferencias. El embarque sigue una trayectoria interpolada y necesita revisión de contacto pie/suelo. |
| Efectos gráficos | 9,5 | Destellos sobre el agua, señal de freno y capturas reales de salto, derrape y turbo. Verificar confort y respuesta en pantalla física. |
| Interfaz | 9,5 | Giro del garaje, instrumentos con contraste y acciones intercambiables. Verificar manejo prolongado con mando físico. |
| Optimización | 9,0 | LOD de tráfico, color por vértice, semáforos en tres lotes y medición asíncrona de GPU. Faltan 60/120 Hz y consumo térmico en hardware. |
| Coherencia visual | 9,5 | Garaje, taxis, seis distritos y HUD comparten paleta y señalética. La comparación conserva posición, resolución y perfil. |

Las cifras de la tabla son metas del encargo. Los resultados reproducibles están en [QA](../QA.md), [rendimiento](PERFORMANCE.md) y [QA visual](VISUAL-QA.md). La fusión queda condicionada a la aceptación de estas limitaciones.
