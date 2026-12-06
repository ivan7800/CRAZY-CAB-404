# Texturas originales

Las texturas se construyen determinísticamente en `src/materials/library.js` con Canvas local: color, normal, rugosidad y oclusión de asfalto/estuco/madera/ladrillo; un atlas compartido de rótulos ficticios. El juego incluye el algoritmo en el bundle y no descarga estas imágenes.

`python3 tests/visual_qa.py` exporta los PNG reales de la biblioteca antes de tomar las capturas. Son recursos originales del proyecto, sin fuentes externas ni IA generativa. El atlas tiene 16 celdas de 512 × 128 dentro de una imagen de 2048 × 512. Los mapas de superficie son de 128 × 128, repetidos en coordenadas mundiales para mantener la escala del grano.

Los mapas normal, roughness y AO son datos lineales; las imágenes de color y los rótulos usan sRGB. No aplicar sRGB a mapas de datos al importarlos en otro programa. Los PNG exportados sirven para inspección/intercambio; las salidas de referencia se regeneran en QA.

La 4.0 añade `shopfront-atlas.png`, con seis ilustraciones de 512 × 256 sobre una hoja de 1536 × 512. La fuente editable en `src/materials/shopfronts.js` compone los objetos de cada interior, los montantes y el reflejo del cristal.
