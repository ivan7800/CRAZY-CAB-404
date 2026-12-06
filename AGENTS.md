# CRAZY CAB 404

- Instalar con `npm ci`; ejecutar `npm run build`, `npm test`, `npm run validate`.
- `npm start` sirve la raíz en 0.0.0.0:3000. No usar CDN.
- El juego se genera en dist/game.js y CRAZY-CAB-404.html. No editar esos archivos manualmente.
- Los GLB originales se generan desde src/vehicles/models.js. Conservar IDs mara, nico, lola y kai y claves de localStorage existentes.
- No alterar model/traffic/customers/stunts/legends/audio/music para solucionar problemas visuales sin pruebas de regresión justificadas.
- `python3 tests/browser.py`: modular y offline; `CAB_INLINE=1` prueba el documento autónomo sin red; `CAB_FILE=1 CAB_INLINE=1` añade navegación file:// si el navegador del entorno la permite; `CAB_FORCE_2D=1` fuerza fallback.
- `python3 tests/visual_qa.py` produce capturas reales en docs/captures. No reemplazarlas por imágenes conceptuales.
- ?qa=1 habilita únicamente utilidades explícitas de pruebas; no se activa en la URL de juego normal.
- Trabajar en premium/4.0 para la edición 4.0; no force push. No integrar main ni desplegar una candidata con gates pendientes. No declarar GOLD ni certificar hardware sin evidencia.
