# R3-00 — investigación verificable

Fecha: 2026-12-05. Base real: `main` / `afb96e89e55dd5e5aa1ded25a2b1a9484d523bcb`. Rama previa: `rea/visual-audit` / `f190e7d09db5061ea259892ef5433df254f718d6`.

## Herramienta y evidencias

`command -v rea` no encontró instalación global. Se leyó README.md, AGENTS.md, docs/getting-started/cli.md y docs/ci-analysis.md de https://github.com/morluto/rea. Se ejecutó realmente la versión fijada `rea-agents@7.0.0` mediante npm exec, con Node 24.22.3. No se realizó setup, registro MCP, ejecución de binarios comerciales ni análisis de recursos de terceros.

Antes de repetir la investigación se comprobaron Actions:

- [REA 47516287905](https://github.com/ivan7800/CRAZY-CAB-404/actions/runs/47516287905): failure. El análisis sí llegó a su fase terminal; falló la proyección posterior. El workflow introducía la envoltura resumida `{summary,evidence_bundle,delivery}` como Evidence inline; no era el documento Evidence completo.
- [main 47515826469](https://github.com/ivan7800/CRAZY-CAB-404/actions/runs/47515826469): success, incluida publicación Pages.

Comandos ejecutados sobre una copia de **main**, excluyendo node_modules y cambios de desarrollo:

```sh
git archive main src index.html style.css package.json | tar -x -C /workspace/work/rea-target
npm exec --cache /workspace/work/npm-cache --yes --package=rea-agents@7.0.0 -- rea --help
npm exec --cache /workspace/work/npm-cache --yes --package=rea-agents@7.0.0 -- rea analyze-javascript-application /workspace/work/rea-target --json --full-output
npm exec --cache /workspace/work/npm-cache --yes --package=rea-agents@7.0.0 -- rea analyze-javascript-application /workspace/work/rea-target --json --full-output --detail summary --evidence_output /workspace/work/rea-complete.bundle.json
npm test
CAB_REQUIRE_GL=1 CAB_SCREENSHOT=/workspace/work/baseline.png python3 tests/browser.py
```

La primera ejecución entregó un resumen válido, pero no pudo retener el documento completo por falta de un directorio escribible en `/home/agent/.cache`. La segunda utilizó una ruta explícita autorizada y guardó los 38.387.890 bytes del bundle. Se conserva comprimido en `docs/evidence/rea-complete.bundle.json.gz`, junto a ambos resultados originales y stderr. No se interpreta el resumen como evidencia completa.

Resultados de REA: 14 archivos relevantes; 12 JavaScript parseados; 84.231 bytes de texto; 24.242 nodos AST; 229 findings; 0 fallos de parseo. Cobertura de aplicación completa dentro del artefacto seleccionado; cobertura semántica **unknown**, 10.287 relaciones/incógnitas semánticas. Los 229 findings son observaciones estáticas, no 229 defectos. Las importaciones estáticas no demuestran ejecución. REA no evalúa arte, FPS ni jugabilidad.

## Investigación del código y comprobación dinámica

| Subsistema de main | Evidencia y decisión |
| --- | --- |
| Simulación / ciclo | `model.step`, pasos fijos en `performance.fixedSteps`; conservar. La física no importa renderizador ni DOM. |
| IA y colisiones | `traffic.js`, `blocked`, plano explícito de 36 manzanas; conservar circuitos, dimensiones, pendientes y predicado de colisión. |
| Pasajeros / economía | Seis perfiles, 24 STOPS, tarifas, propinas y comodidad en customers/model; conservar. |
| Saltos / acrobacias | Cuatro RAMPS, ocho atajos, combos y suspensión en stunts; conservar. |
| Modos / guardado | Cinco modos y cuatro IDs `mara/nico/lola/kai`; progreso v1 y claves `cab-*`; conservar sin migración destructiva. |
| Renderizado | `gl.js` WebGL1, un buffer estático intercalado y generación completa de actores en CPU en cada dibujo; sustituir en el ejecutable principal. Conservar código anterior como referencia y pruebas históricas. |
| Geometría / shaders | `world.js`: primitivas, color por vértice, pseudo materiales por comparación de color. Acopla construcción de actores con representación; sustituir por instancias/modelos persistentes y materiales PBR. |
| Cámara | Seguimiento calculado en main, sin barrido de obstáculos; conservar interfaz de vista, añadir barrido conservador y opciones de movimiento. |
| Audio / entradas / persistencia | Web Audio local y controles teclado, táctil y gamepad; conservar. |
| PWA | Cache explícita versionada y sin CDN; recompilar lista alrededor del bundle local y comprobar recarga offline. |
| HTML autónomo | Concatenación manual de módulos; sustituir por esbuild fijado y script IIFE inline. |
| Recursos / memoria | Antes no había propietario de recursos GPU completo. Añadir Resources, caché GLB, liberación de geometrías/materiales/texturas y recuperación con canvas nuevo. |

Línea base ejecutada: **86/86 pruebas Node** y **Chromium WebGL + recarga offline PASS**. Captura real: `docs/baseline/ultra-2.0.png`. La captura muestra repetición de fachadas, vehículos facetados, ausencia de sombras proyectadas y personajes de primitivas. Esa evaluación es inspección visual humana/asistida, no una puntuación numérica de REA.

## Límites

REA se usó para investigación de la línea base, no se afirma que certificó el nuevo motor. El análisis completo no identifica por sí mismo fugas, problemas gráficos o compatibilidad de hardware. Las pruebas de navegador y capturas se documentan aparte. No se observaron mando físico, dispositivos móviles reales ni GPUs de consumo.
