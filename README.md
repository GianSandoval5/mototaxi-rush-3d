# Mototaxi Rush 3D

Versión candidata 1.0.0-rc.1 de carreras arcade 3D inspiradas en el norte del Perú. Proyecto creado por Gian Sandoval. Los circuitos son ficticios.

## Jugar localmente
Desde la carpeta del proyecto, ejecuta `python3 -m http.server 8080` y visita http://localhost:8080. Se requiere un navegador con WebGL y un servidor HTTP para los módulos ES; no abras el HTML directamente con file://. El nuevo renderizador carga Three.js 0.170.0 desde jsDelivr; si falla, se intenta el motor WebGL anterior. Se necesita Internet para el motor nuevo.

Controles: WASD o flechas; espacio para nitro, P para pausa y C para cambiar de cámara. También hay botones táctiles. Meta: 1200 m, evitando tráfico y recogiendo soles virtuales.

## Arquitectura
- `src/race.mjs`: simulación determinista, reglas y eventos, sin DOM.
- `src/renderer.mjs`: renderizado WebGL procedural, modelos y escenarios.
- `src/world.mjs`: zonas ficticias y seguimiento suavizado de cámara.
- `src/input.mjs`: teclado y punteros.
- `src/main.mjs`: ciclo fijo a 60 Hz, HUD y estados de interfaz.
- `src/style.css`: presentación.

## Pruebas
Con Node.js 20 o posterior, ejecutar `npm test` desde la raíz del repositorio. No requiere npm install. Doce aserciones de mundo/cámara y diez escenarios de regresión de la simulación: reinicio, aceleración, freno, dirección, nitro, choque, monedas, victoria, derrota y paso inválido. La validación visual en navegadores reales sigue pendiente (#2).

## Circuito v0.3
Tres zonas consecutivas de 400 m: Barrio San Martín, Centro de Sechura y Camino a la costa. Los nombres son referencias culturales; la geometría y la ruta son imaginarias y no representan un mapa real. Modelo de mototaxi procedural con techo curvo escalonado, cabina, conductor y luces. HUD con barra de nitro y cámara suavizada. No hay modelos GLTF ni texturas fotográficas todavía.

## Mejoras v0.4
Materiales procedurales de asfalto, estuco y pavimento; iluminación direccional y ambiental, reflejos aproximados en metal y pintura, sombras suaves de contacto bajo vehículos y cielo en degradado. Dos cámaras en tercera persona (centrada y lateral). Sin texturas fotográficas ni modelos GLTF todavía. El botón de cámara también funciona en pantallas táctiles. Validación visual en dispositivos reales pendiente.

## Motor v0.5
Three.js con perspectiva real, materiales PBR aproximados, sombras dinámicas, modelos originales procedurales de mototaxi con techo curvo, ruedas toroidales y carrocería biselada, edificios con ventanas en relieve y palmeras. El motor anterior queda como respaldo. La etiqueta del HUD identifica el motor activo. No son modelos fotorealistas ni GLTF. No se ha verificado todavía en navegador real.

## Roadmap
- Evaluar migración gradual a TypeScript y Three.js (#1).
- Validar navegadores y móviles (#2).
- Circuito inspirado en Sechura (#3).
- Pasajeros, garaje, récords y multijugador.

Sin workflows de GitHub Actions. Licencia y despliegue pendientes.

## Hotfix v0.5.1
Reconciliación global de dedos activos en iOS, prioridad a la última dirección pulsada, limpieza al ocultar/rotar la página y estilos sin estados táctiles pegados. Importaciones y CSS versionados para evitar mezclar archivos cacheados; etiqueta de motor y versión, inicio bloqueado hasta cargar el renderizador, tiempo máximo de carga del CDN. Pruebas de lógica de entrada sin DOM; validación táctil real pendiente.

## v0.6 — Experiencia de carrera
Tres rivales de ritmo simulado (no tienen física de colisiones con el jugador), posición, cronómetro, récords locales de tiempo/monedas/posición al ganar. Sonido sintetizado de motor, monedas y choques mediante Web Audio; se activa por gesto y puede silenciarse. Doce comprobaciones nuevas de lógica. Sin backend ni ranking global. Pruebas visuales/táctiles y audio en dispositivos reales pendientes.

## v0.7 — HUD competitivo
Posición destacada 1–4, aviso de adelantamiento, distancia restante, barra de progreso dividida en tres zonas y minimapa del recorrido lineal con los cuatro corredores y carriles aproximados. Rojo con borde blanco: jugador; azul, verde y amarillo: rivales. Avisos al entrar en Centro/Costa y a 200 m de meta. El minimapa es esquemático, no GPS ni plano real. Diecinueve aserciones nuevas de lógica; pendiente comprobación visual en dispositivos reales.

## v0.8 — Circuito curvo
Five smooth bends, continuous road/sidewalk meshes in Three.js, decorative side streets and crosswalks, camera looking ahead, vehicles and collectibles following the same arc-length route. The live minimap follows the new route. Lane-based arcade steering automatically follows the track; side streets are decorative, not navigable. Legacy WebGL remains a straight fallback with its own straight minimap. Original procedural models, not a geographic reconstruction or GLTF assets. 22 isolated course assertions; visual GPU validation pending.

## v0.9 — Firebase
Google por popup, acceso anónimo opcional y vinculación de invitado con Google si la cuenta no existe. El juego local no requiere Firebase. Récord privado en `users/{uid}/records/sechura`; se guarda solo una carrera completada iniciada con la misma cuenta, con transacción para conservar mejores marcas. Los resultados pendientes quedan en el dispositivo por UID; pulsa Sincronizar para reintentar. No se importan los récords locales anteriores automáticamente, ni se publican clasificaciones. Los datos son declarados por el cliente y no son una prueba antitrampas. Analytics no está activado en el código.

### Despliegue
Desde la raíz del repo, con Firebase CLI autenticada en tu cuenta: `npm run build:hosting`, después `firebase deploy --only firestore:rules,hosting --project mototaxi-rush-3d`. Revisar las reglas antes de sustituir las existentes. El build copia únicamente index.html y src/ a dist. Para probar en GitHub Pages, publicar primero las reglas desde Firebase Console. El acceso con Google puede requerir Safari/Chrome en vez de un navegador integrado. No usar credenciales de administrador en el cliente. Pruebas de reglas en emulador y conexión real pendientes.

## v0.10 — Garaje por UID
Seis pinturas cosméticas gratuitas; selección local separada por UID y opción explícita para guardar/recargar `users/{uid}/garage/settings` con campo `uid`. Los récords privados anteriores siguen en `users/{uid}/records/sechura` sin migración. Los nuevos récords locales se separan también por UID; no se importan automáticamente los antiguos récords locales globales para evitar asignarlos a otra cuenta. Los datos de invitado no autenticado quedan en su propio espacio local. Las reglas nuevas deben publicarse antes de usar el garaje en nube. No hay compras ni economía confiable todavía. Doce aserciones de catálogo y aislamiento de claves pasaron en JavaScript aislado. Pruebas del emulador y navegador pendientes.

## v0.11 — Vida en las calles
Mototaxis procedurales con brazos, espejos, faro y ruedas con radios animados; oscilación visual de suspensión y leve inclinación al girar; peatones decorativos animados en veredas, tiendas con letreros originales en español y postes renovados. El motor Three.js mantiene la pintura seleccionada y la simulación de carrera sin cambios. Son modelos procedurales, no GLTF ni fotorealistas. Los peatones no entran a la calzada ni tienen colisiones. 14 aserciones de movimiento y detalles ejecutadas en JavaScript aislado. Prueba visual y rendimiento móvil pendientes.

## v0.12 — Circuitos y menú
Tres variantes ficticias de 1200 m: Sechura, Paita y Catacaos, con curvas, tráfico, nombres de zonas y luz/cielo distintos, y geometrías urbanas compartidas. Práctica con los mismos rivales sin registrar resultados. Récords privados por UID y circuito; el documento histórico de Sechura y su clave local se conservan. Las reglas permiten exclusivamente los tres IDs. WebGL de respaldo conserva ruta recta. Ocho aserciones de catálogo aprobadas en JavaScript aislado. Pruebas gráficas, Node y emulador pendientes. Despliegue aplazado hasta el final.

## v0.13 — Modo pasajeros
Tres viajes por turno (tarifas virtuales S/ 4, 5 y 6). Detenerse o bajar de 9 km/h en la zona marcada del carril indicado; pasar de largo pierde el viaje. Sin rivales ni monedas de carrera. Marcador de parada en el mapa y en 3D; figura de pasajero esperando en la vereda y a bordo en Three.js. Al finalizar el turno, los viajes completados se guardan localmente por UID y, si hay sesión activa del mismo UID, en `users/{uid}/shifts/{shiftId}` con reglas de creación privada e inmutable. No hay saldo canjeable, compras ni economía validada por servidor; los datos son declarados por cliente. No hay reintento automático de turnos fallidos en nube. 15 aserciones de lógica de pasajeros pasaron en JS aislado. Pruebas reales y despliegue de reglas/Hosting pendientes.

## v0.14 — Progreso y clasificación preparada
XP personal: 50 por carrera finalizada, 50 adicionales por primer puesto, 1 por cada 5 monedas y 25 por pasajero entregado. Nivel cada 250 XP y siete logros. Historial local por UID, sincronización de eventos privados inmutables en `users/{uid}/activity/{activityId}`, sin duplicar IDs; sincronización manual del historial completo paginado de 100 en 100, para alpha. No se importan resultados anteriores automáticamente. El cliente puede falsear su historial personal: no concede saldo confiable ni clasificación. Top 10 por circuito de `leaderboards/{circuit}/entries`, de solo lectura para usuarios autenticados; no existe aún servicio de validación/publicación, por lo que puede estar vacío. No incluir PII en las futuras entradas públicas. Se reparó sintaxis dañada de reglas de turnos. 15 aserciones puras de progreso. Pruebas de navegador y emulador pendientes. No desplegar Firebase hasta el final.

## v0.15 — Salas casuales
Salas no listadas de 2–4 jugadores autenticados, código aleatorio de 16 hexadecimales, anfitrión inicia una cuenta regresiva de cinco segundos basada en timestamp de servidor. Estado de cada piloto por UID en `rooms/{code}/states/{uid}`, actualización de unos 1.4 s y aproximación visual entre muestras. La sala es de acceso por código, no de invitaciones verificadas: el documento de sala es legible por cualquier usuario autenticado que conozca el código; no se incluyen nombres o correos. Las posiciones son privadas a miembros; cada piloto solo escribe su estado. Caducidad de acceso a estados/edición a las 2 h, sin borrado automático. Sin colisiones entre jugadores, sin autoridad de servidor ni premios competitivos. Cuenta regresiva depende del reloj del dispositivo; no hay reconexión de una carrera iniciada. Firestore, no RTDB, para prototipo de baja frecuencia; vigilar cuota de lecturas/escrituras. Pruebas con dos dispositivos, reglas emulator y Node pendientes. No desplegar aún.

Salir del menú de sala para jugar individualmente intenta liberar la plaza si la sala sigue esperando. Si el anfitrión sale, cierra la sala en espera. Cierre o cambio de cuenta durante una carrera termina la sesión local. No hay presencia garantizada ni recuperación de partida.

## v0.16 — PWA instalable
Manifest relativo para GitHub Pages y Firebase Hosting, iconos PNG 192/512, Apple touch icon, pantalla independiente, guía de instalación y actualización explícita desde el menú. Service worker precachea archivos locales y trata de guardar Three.js 0.170.0 mediante CORS; si no está disponible, WebGL de respaldo permite jugar tras una primera carga exitosa. No almacena Firebase SDK, datos de autenticación, Firestore ni respuestas externas arbitrarias. Sin conexión, los datos locales pertenecen a invitado si no se restaura la identidad; no se mezclan cuentas. Inicio de sesión y salas online requieren conexión. Caché por versión; actualización puede requerir cerrar todas las ventanas o aceptar el botón. Para nuevas versiones, incrementar VERSION en sw.js y actualizar PATHS si hay archivos nuevos. `build:hosting` incluye manifest, worker e iconos. Nueve aserciones aisladas de rutas aprobadas; instalación en dispositivos, pruebas completas y modo avión pendientes. No se despliega Firebase.

## v0.17 — Calidad gráfica y rendimiento
Tres perfiles locales: Rendimiento, Equilibrado y Alta calidad. Ajustan resolución de render, sombras, distancia de visión y decoración en Three.js; respaldo WebGL ajusta resolución. Indicador FPS estimado y reducción automática opcional de calidad tras ventanas de 4 s con media superior a 35 ms. Vehículos con parrilla, molduras, luces y detalles adicionales; marcas de neumáticos, bordillos, fachadas y campiña de Catacaos diferenciada de la costa. Atardecer más cálido en Paita, FOV dependiente de velocidad y viñeta de nitro. Creación diferida de modelos de tráfico/monedas visibles, reutilización de vector de tamaño y menos cambios de proyección. Menú desplazable en móvil. No hay assets GLTF ni fotogrametría ni mediciones reales de FPS todavía. La calidad es preferencia del dispositivo, no datos personales de cuenta. 14 aserciones aisladas de presupuesto gráfico. Service worker v0.17 incluye nuevo módulo. Pruebas visuales, Node y mediciones móviles pendientes. No se despliega Firebase.

## v0.18 — Validación de repeticiones
Se captura una máscara por paso fijo de 1/60 s en carreras arcade autenticadas (máximo 18 000 pasos, 5 minutos); envío explícito desde clasificación de la última carrera finalizada. Las solicitudes son privadas por UID e inmutables para el cliente. El operador de confianza ejecuta el simulador real con los controles recibidos, rechaza formatos inválidos, carreras incompletas y entradas posteriores a meta, calcula tiempo/monedas/posición sin confiar en valores declarados y publica solo la mejor marca por jugador/circuito en una transacción idempotente. Identificador público pseudónimo derivado de hash, sin nombre/correo/UID directo. No existe procesamiento automático: `server/verify-submission.mjs` requiere Admin SDK y credenciales de operador autorizadas; no se añade Functions ni facturación. No publicar `server/` en Hosting (el build sigue copiando solo archivos web). El operador debe mantener el simulador race-v1 compatible o versionar el verificador. Esto verifica consistencia física, no detecta bots, macros, repeticiones fabricadas válidas o abuso de cuota. No valida multijugador ni XP. No se migran récords históricos al ranking. 15 aserciones aisladas de formato y casos negativos; pruebas con simulador real incluidas en suite Node, pendientes de ejecutar, junto con emulador y flujo de operador. No desplegar Firebase aún.
El jugador puede consultar las diez solicitudes más recientes y su estado de validación, sin exponer el historial a otros jugadores.

## v0.19 — Control de calidad inicial
Se ejecutaron 16 callbacks de pruebas existentes recuperadas de GitHub mediante un arnés JavaScript aislado, 235 aserciones, incluida reproducción de carreras completas en los tres circuitos. No fue posible clonar por falta de red en el entorno local; no equivale a ejecutar npm test. Se corrigieron atajos de teclado en formularios y menú, pausa multijugador (abandona en lugar de congelar), intervalo de escritura final y lecturas redundantes al seleccionar el mismo circuito. Se corrigió orientación de letreros y mensajes de zona de Sechura. Trece comprobaciones nuevas de teclado con DOM simulado. Se añadió prueba de integración estática y checklist de lanzamiento; Node, build real, emulador, dispositivos y operador pendientes. Service worker v0.19. Sin nuevos workflows ni despliegue.

## Candidato v1.0.0-rc.1
Carreras arcade y práctica, tres circuitos, garaje, pasajeros, experiencia, salas casuales, PWA y validación manual de repeticiones. La versión candidata no equivale a una publicación estable: falta ejecutar las pruebas de Node, emulador, dispositivos y operador. Consulta [la guía de lanzamiento](docs/release-checklist.md) y [privacidad](privacy.html). No hay compras, dinero real, ranking automático, detección de bots ni multijugador autoritativo. Código público; no se modifica la licencia en este cambio. No se han desplegado reglas ni Hosting.
Se añadieron una página de privacidad, comprobación real del directorio dist y pruebas de reglas con proyecto demo. El aviso y las pruebas requieren revisión/ejecución antes de publicación estable. El responsable debe establecer un canal privado para solicitudes de datos.
