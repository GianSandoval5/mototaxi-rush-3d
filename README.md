# Mototaxi Rush 3D

Prototipo v0.1 de carreras arcade inspirado en Sechura, Piura, Perú. Escenario ficticio, no es una reconstrucción de calles reales. Autor del proyecto: Gian Sandoval.

## Jugar
Abre `index.html` en un navegador con WebGL. No requiere dependencias, conexión a Internet, compilación ni GitHub Actions. Alternativamente, sirve esta carpeta con `python3 -m http.server 8080` y visita `http://localhost:8080`.

- A / D o flechas izquierda/derecha: dirección.
- W / flecha arriba: acelerar.
- S / flecha abajo: frenar.
- Espacio: nitro (se recarga automáticamente).
- P: pausa. En pantallas táctiles, usa los botones.
- Llega a 1 200 metros sin perder toda la integridad. Recoge monedas virtuales y esquiva el tráfico.

## Arquitectura inicial
HTML, CSS y JavaScript sin dependencias; renderizado WebGL con mallas tridimensionales procedurales, cámara de seguimiento, iluminación direccional y niebla. El estado de juego se actualiza en el bucle de animación. La física es arcade, no simulación física real.

## Roadmap
- v0.2: separar motor gráfico, simulación y UI; pruebas unitarias; migración a TypeScript/Three.js si se decide.
- v0.3: modelos GLTF propios y referencias geográficas autorizadas; circuitos, rivales y sonido.
- v0.4: modo pasajeros, garaje y récords locales.
- v0.5: persistencia y multijugador; evaluar Firebase.

No incluye workflows de GitHub Actions. El despliegue y una licencia open source explícita quedan pendientes de decisión.
