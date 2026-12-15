# Operador de ranking (no se despliega al navegador)
Requiere Node 20+, Admin SDK y una identidad de Google Cloud con permisos de Firestore.
En Cloud Shell, desde la raíz del repositorio, instala dependencias con `npm --prefix server install`. Si ADC no está configurado, usa el mecanismo autorizado de Google Cloud para tu cuenta, sin descargar ni compartir claves privadas.
Ejecuta `node server/verify-submission.mjs UID ACTIVITY_ID` usando el UID y el identificador de una solicitud pendiente en Firestore. El comando valida la repetición, actualiza su estado y publica la mejor marca con alias pseudónimo. No ejecutar para datos de terceros sin autorización de operación del proyecto.
Este es un procesamiento manual de alpha, no un servidor persistente. No habilita facturación. No hay prevención de bots ni garantía de juego humano. El ranking es de solo lectura para el cliente.
