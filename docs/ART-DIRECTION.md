# Palm Bay — Mediterranean Arcade Premium

Identidad: verano costero, recreativa original, mediterráneo y Art Déco con siluetas claras. Sin fotorrealismo ni reproducción de recursos comerciales.

| Elemento | Regla |
| --- | --- |
| Paleta | Tinta #12313c; crema #f8ecd0; taxi #ffcc4a; coral #f08768; menta #a9d8bd. Asfalto frío, arquitectura cálida, mar turquesa. |
| Vehículos | Ruedas grandes, carrocería continua con hombros redondeados, cromados contenidos. Classic: tres volúmenes retro; Rocket: techo bajo y alerón; Cruiser: descapotable coral; Phantom: hatchback menta alto. IDs y prestaciones anteriores se mantienen. |
| Personajes | Cabeza legible, ropa por perfiles, complexiones/alturas y cabello variados. Rig de extremidades con marcha, saludo, impaciencia, evasión y transiciones de subida/bajada con celebración. |
| Arquitectura | Altos: estuco/tejados y jardines; Riviera: hoteles con balcones y coronación; comercial: toldos/rótulos; Downtown: volúmenes altos, cristal y antenas; Sunset: terrazas/surf y pasteles; puerto: almacenes, contenedores, grúas, velas y faro. |
| Proporciones | Escala en metros de la simulación. Calles 18 m; manzanas 40 m; taxis menos de 5,2 × 2,6 m. Decoración dentro de manzanas o fuera del límite conducible. |
| Iluminación | Sol cálido, hemisferio frío, reflejos de entorno originales, ACES, niebla ligera. Sombras según perfil; SSAO y FXAA en HIGH/ULTRA; bloom muy moderado solo ULTRA. |
| Materiales | Pintura con clearcoat, metal diferenciado, cristal tintado transparente, caucho mate, piedra, asfalto, madera y ladrillo con mapas locales de color, normal, rugosidad y AO. No usar brillo uniforme. |
| Señalización | Nombres comerciales ficticios, contraste crema/tinta, colores de pasajeros intactos. Marcas de carril y rampas coinciden con la simulación. |
| Interfaz | Composición de cartel arcade, jerarquía tipográfica fuerte, instrumentos periféricos. Carácter deportivo sin ocultar la línea de conducción. Fuentes del sistema, sin descargas. |
| Distancia | Detalles pequeños se descartan lejos; tráfico ligero; personajes solo dentro de radio; instancias estáticas con prueba de frustum y distancia. |

## Cómo reconocer cada taxi

| Taxi | Vista delantera y lateral | Vista trasera o superior |
| --- | --- | --- |
| Golden Classic | Faros circulares con bisel y nervios, llanta radial, techo marfil | Tapa de maletero redondeada y placa PB01 |
| Blue Rocket | Nariz baja, dos filetes sobre el capó, respiraderos y seis radios | Alerón separado y luneta tendida |
| Coral Cruiser | Parabrisas corto, doble óptica y flanco marfil | Aletas ascendentes, habitáculo abierto y tapicería coñac |
| Mint Phantom | Frontal corto, techo alto, cinco radios anchos | Portaequipajes, portón y luneta casi vertical |

La fuente editable de cada carrocería contiene las estaciones de manga, hombro y cubierta en `src/vehicles/models.js`. Los pasos de rueda forman parte de la misma malla. El pabellón envuelve el coche con un mural de costa y cerámica. Sus trazos, velas y reflejos se reconstruyen localmente.

Los hitos se sitúan en manzanas existentes. De norte a sur son el campanario de Altos, el monolito Lido, el mercado cubierto, el reloj de Downtown, la caseta elevada de Sunset y el pórtico de Puerto. La lámina comparativa muestra el nivel de simplificación geométrica que sigue visible durante la conducción.

Los escaparates del nivel de calle distinguen escaparates domésticos, vestíbulos de hotel, mercado de fruta, oficinas, tienda de surf y almacén. Cada interior se pinta en una celda del atlas local y recibe la luz de la escena.
