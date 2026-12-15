# Mototaxi Rush 3D

Prototipo v0.2 de carreras arcade inspirado en Sechura, Piura, Perú. Autor del proyecto: Gian Sandoval. El circuito es ficticio.

## Jugar localmente
Desde la carpeta del proyecto, ejecuta `python3 -m http.server 8080` y visita http://localhost:8080. Se requiere un navegador con WebGL y un servidor HTTP para los módulos ES; no abras el HTML directamente con file://. No hay dependencias externas.

Controles: WASD o flechas; espacio para nitro, P para pausa. También hay botones táctiles. Meta: 1200 m, evitando tráfico y recogiendo soles virtuales.

## Arquitectura
- `src/race.mjs`: simulación determinista, reglas y eventos, sin DOM.
- `src/renderer.mjs`: renderizado WebGL procedural.
- `src/input.mjs`: teclado y punteros.
- `src/main.mjs`: ciclo fijo a 60 Hz, HUD y estados de interfaz.
- `src/style.css`: presentación.

## Pruebas
Con Node.js 20 o posterior, ejecutar `npm test` desde la raíz del repositorio. No requiere npm install. Diez escenarios de regresión de la simulación: reinicio, aceleración, freno, dirección, nitro, choque, monedas, victoria, derrota y paso inválido. La validación visual en navegadores reales sigue pendiente (#2).

## Roadmap
- Evaluar migración gradual a TypeScript y Three.js (#1).
- Validar navegadores y móviles (#2).
- Circuito inspirado en Sechura (#3).
- Pasajeros, garaje, récords y multijugador.

Sin workflows de GitHub Actions. Licencia y despliegue pendientes.
