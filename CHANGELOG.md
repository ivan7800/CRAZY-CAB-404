# 4.0.0-rc.1 — Premium Arcade (2026-12-06)

- Cuatro carrocerías por secciones de chapa, huecos de rueda, cabinas y puertas articuladas, lunas, llantas por vehículo, inscripciones geométricas y conductores sentados. Los cuatro GLB incluyen UV.
- Nueve variantes visuales de tráfico con dos niveles de detalle. Peatones con perfiles faciales, vestuario y articulación en rodillas y codos.
- Pabellón visitable en el garaje, mural marítimo original, giro manual, fachadas de arcos abiertos, nuevos remates de cubierta y seis hitos situados dentro de las manzanas.
- Perfiles de rendimiento con consulta GPU asíncrona cuando está disponible. Ajuste de controles, referencias de comparación entre versiones y captura cercana de un peatón del juego.

# 3.0.0-rc.1 — Remastered (2026-12-05)

- Three.js r180 local sustituye al renderizador del ejecutable completo, conservando simulación, IA, audio, progresión e IDs anteriores.
- Mapas PBR originales, atlas de rótulos, SSAO/FXAA, transiciones de pasajeros, chispas/aterrizajes/celebraciones y menús con mando.
- Cuatro GLB originales, ciudad modular de seis distritos, materiales PBR, reflejos, sombras, cielo/mar, personajes articulados, efectos acotados y cámara con barrido conservador.
- Título, HUD, garaje 3D con vista previa de bloqueados, ajustes de accesibilidad y cuatro perfiles gráficos.
- Compilación reproducible, PWA versionada y HTML autónomo inline; fallback y recuperación de contexto.
- Investigación REA realmente ejecutada y retenida; regresiones, capturas reales y gates de distribución.
- RC de desarrollo, no GOLD. Aceptación artística, hardware físico y publicación final pendientes; consultar docs/RELEASE-REPORT.md.

# Changelog

## Ultra Edition 2.0.0-rc.1
- Atmospheric sky and per-pixel material lighting, procedural road/glass/sea effects.
- Refined taxis, original storefront signs, balconies, foliage, street furniture, pedestrians and arcade effects.
- Restyled HUD, speed dial, chase camera, quality-dependent detail, versioned offline cache and stricter WebGL CI.


## R10 — Complete Edition (1.0.0-rc.1)
- Proportional analog acceleration/braking; finite input guard.
- Incremental free-mode record persistence without duplicate ride counts.
- Explicit raster PWA icons, updated cache, audio filter cleanup, reduced traffic allocations.
- Browser release gate for modular/offline and standalone modes; RC pending acceptance.


## R09 — Performance Edition (0.9.0)
- Static mesh chunks and frustum rejection, distance-limited dynamic meshes, reusable GPU buffer, fixed-step simulation, reduced HUD and idle render rates.
- Three graphics presets, FPS display, standard gamepad pause/radio and directional pad, fullscreen and WebGL loss fallback.
- Versioned offline service worker and installable web manifest; Pages copies PWA files.


## R08 — Taxi Legends (0.8.0)
- Four original drivers and distinct taxi colors, chassis and handling; two initial and two unlockable.
- Ordered eight-checkpoint time trial and timed stunt challenge, independent local records and progression.
- Integrated garage selector, unlock requirements, challenge HUD and shared 3D/2D checkpoint markers.


## R07 — Palm Bay FM (0.7.0)
- Four original 32-bar instrumental arrangements, automatic station rotation, manual next track, independent persisted volumes.
- Web Audio engine, wind, drift and action effects; bounded voices and pause/mute scheduling.
- No external audio assets, network or copied commercial songs. Audible mix validation pending.


## R06 — Dreamcast Premium (0.6.0)
- Original faceted vehicle meshes, polygonal tires, refined glass and lamps, warm directional and cool ambient lighting, fog and geometric contact shadows.
- Triangular palm fronds, architectural details, storefronts, coastal boats and distant hills.
- Speed-dependent FOV, boost and drift geometry, revised arcade HUD and menu styling.
- Physics and routes unchanged; GPU and browser acceptance pending.


## R05 — Crazy Stunts (0.5.0)
- Four authored ramp surfaces, ballistic jump and landing logic, air steering, damped pitch/roll and drift slip.
- Fresh-press dash, independent stunt score, timed combo multiplier, HUD and jump tips.
- Shared ramp markers in 2D and minimap; airborne pickup/delivery prevented.
- 43/43 V8 source tests passed; browser and CI pending.


## R04 — Crazy Customers (0.4.0)
- Six passenger profiles, persistent colored offers and VIP landmark preference.
- Variable fares, deadlines, comfort, damage cooldown, capped progress-based stunt tips, itemized receipt and class S–D.
- HUD and both renderers share customer state. 33/33 V8 source tests passed; browser and CI pending.


## R03 — Living City (0.3.0)
- 24 vehicles, six continuous loops, 25 phased intersections, obstacle yielding and three body styles.
- 72 animated sidewalk pedestrians with taxi avoidance.
- Shared 3D/2D signals and actors; fixed passenger head elevation on hills.
- 23/23 synchronous source tests passed via V8 adapter; physical GPU/browser validation pending.


## R02 — Palm Bay Premium (0.2.0)
- Hand-authored 36-block layout, six named districts and eight drive-through shortcuts.
- 24 destinations (nine added); rotating passenger replacements and fares/time budgets based on main-road route lengths.
- Continuous terrain, 0–18 m elevation; grade resistance, elevated actors and tracking camera.
- Distinct villas, market stalls, towers, hotels, garages, port warehouses, plazas, parks, four piers and lighthouse.
- Shared collision layout, 2D fallback and minimap; shortcut markers and district/elevation HUD.
- 16 Node tests pass and Chromium inline 2D smoke test passes. GPU visual verification pending.
- R01 remains unchanged; no external assets or dependencies introduced.

## R01 — Arcade Engine (0.1.0)
- Original WebGL engine, 36 blocks, 15 destinations, 18 traffic cars, three modes, fares and tips, boost/drift, local records and controls.
