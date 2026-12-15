# Mototaxi Rush 3D — 1.0.0-rc.1
Candidato, no versión estable certificada. No se modifica producción desde este PR.
## Validación en Cloud Shell
Desde la raíz del repositorio:
```sh
git pull --ff-only origin main
npm run check:release
npm --prefix qa install
npm run test:rules
```
La primera orden de pruebas ejecuta Node, genera dist y comprueba su contenido. La segunda instala dependencias solo para QA; la tercera usa un proyecto demo y el emulador local (requiere Java compatible con Firebase CLI). No usa la base real ni despliega. No continuar si hay errores.
## Pruebas manuales antes de publicar como estable
- Safari/iPhone y Chrome/Android: carrera completa, controles táctiles, todos los circuitos, garaje, pasajeros, progreso, cambio de cuentas, PWA y modo avión.
- Dos cuentas: sala, cuenta regresiva, posiciones, abandono y expiración.
- Validación de solicitudes con el operador y publicación idempotente del mejor tiempo.
- Rendimiento y estabilidad; contrastar la política de privacidad y establecer un canal privado para solicitudes.
## Despliegue final
Solo tras aprobar los controles y con autorización del propietario:
```sh
firebase deploy --only firestore:rules,hosting --project mototaxi-rush-3d
```
No se añaden workflows ni servicios de pago. No hay validación automática o antitrampas completa. No etiquetar v1.0 estable hasta completar el checklist.
