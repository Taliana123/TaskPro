# TaskPro

TaskPro es una PWA local-first para organizar tareas escolares, notas y tiempo de estudio. No requiere una API de IA de pago. La información se guarda en IndexedDB del navegador; al iniciar sesión por primera vez se registra el service worker y se prepara la interfaz para uso offline.

La interfaz usa la paleta verde y lavanda de la referencia visual, con tarjetas pastel, navegación lateral y componentes adaptables a móvil. El icono de la app instalada y el favicon usan la imagen ilustrada de TaskPro proporcionada, en tamaños PWA de 192 y 512 px.

## Ejecutar en Windows

Desde PowerShell, en esta carpeta:

```powershell
python -m http.server 8080
```

Abre `http://localhost:8080`. Para detener el servidor, usa `Ctrl+C`. El service worker y la instalación como PWA requieren `localhost` o HTTPS; abrir `index.html` directamente como archivo limita esas funciones.

## Publicar y actualizar en Alwaysdata

El sitio `https://taskpro.alwaysdata.net/` está configurado como PHP en Alwaysdata. Para publicar los archivos actuales o subir cambios posteriores, ejecuta desde esta carpeta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\deploy-alwaysdata.ps1
```

El script transfiere los archivos estáticos, incluida la mascota local del chatbot y su licencia, usando SSH y la clave privada local `~\.ssh\taskpro_alwaysdata_deploy`. Para incluir el backend PHP, usa `.\deploy-alwaysdata.ps1 -DeployPushBackend` únicamente si confirmaste que el sitio está configurado como PHP; PHP sin procesar no debe publicarse en un sitio de archivos estáticos. Esa opción instala Composer fuera de `www`, incluyendo `minishlink/web-push` y el adaptador Guzzle que proporciona el cliente HTTP PSR-18 necesario para enviar notificaciones, copia el esquema a la carpeta privada y valida el runtime. La clave pública debe estar registrada para el usuario SSH `taskpro` en Alwaysdata. No copies la clave privada al proyecto ni la compartas.

## Esquema de base de datos para XAMPP

El archivo `schema-xampp.sql` crea la base `taskpro` y tablas para cuentas, tareas, notas, sesiones Pomodoro, archivos adjuntos y biblioteca. En XAMPP, abre phpMyAdmin, entra en la pestaña **SQL**, pega el contenido del archivo y ejecútalo. No borra bases ni tablas existentes.

Este esquema es una estructura inicial; la PWA publicada todavía guarda datos en IndexedDB y no se conecta a MySQL. Para sincronizar cuentas y datos hará falta un backend (por ejemplo, PHP) que autentique al usuario, valide cada petición y consulte MySQL. La columna de contraseña almacena campos para hash y salt; nunca guardes contraseñas en texto plano.

## Funciones disponibles

- Registro local y acceso por documento, validación de Gmail y contraseña alfanumérica de 10 a 15 caracteres; la sesión se conserva automáticamente en este navegador. La app solo guarda el hash de la contraseña, no el texto legible; el gestor de contraseñas del navegador puede recordar la contraseña.
- Tareas con materia, importancia, vencimiento, avance, estimación, calificación y archivos adjuntos.
- Calendario mensual, vista semanal, notas con guardado automático, biblioteca local y papelera recuperable.
- Panel de inicio con calendario compacto, acceso destacado a Taskbot y perfil independiente.
- Avisos push 24 horas y 1 hora antes. Requieren permiso del navegador, conexión a internet y el backend PHP/MySQL configurado; solo se sincronizan identificadores aleatorios, fechas y opciones de aviso, no títulos, materias ni archivos. Si el backend no está disponible, los avisos locales funcionan mientras la app está abierta.
- Temporizador de estudio configurable entre 1 y 1440 minutos, descansos de 5 minutos y descanso largo de 15 minutos cada cuatro ciclos; historial por materia y vista de concentración.
- Promedios del periodo de cuatro meses, calculadora de notas, CSV compatible con Excel, documento Word e impresión/guardar como PDF.
- Chat Taskbot con el mismo personaje incluido en la portada: no carga el chatbot de Eduturnos. Sus herramientas sin conexión resuelven operaciones aritméticas en lenguaje natural, extraen ideas para resúmenes, crean preguntas y tarjetas desde apuntes, y ordenan tareas. Para otras preguntas ofrece IA gratuita de Pollinations con consentimiento recordado en este dispositivo; se envían la pregunta y hasta ocho mensajes recientes. Si la ruta principal falla, prueba una ruta de texto alternativa del mismo servicio. El servicio gratuito tiene límites por IP y no garantiza disponibilidad; si está caído o bloquea las solicitudes, Taskbot lo indicará sin inventar una respuesta. No incluyas datos privados; verifica respuestas importantes. Consulta sus [documentos](https://github.com/pollinations/pollinations/blob/master/APIDOCS.md) y [política de privacidad](https://pollinations.ai/privacy). En modo TaskPro, responde sobre las funciones documentadas de la app y pregunta a la IA solo si la guía local no cubre la consulta. Tocar Taskbot abre la conversación y activa el dictado automáticamente; en navegadores compatibles, escucha la pregunta, la envía, lee la respuesta y vuelve a escuchar. Si no hay micrófono, permiso o soporte, muestra el cuadro de texto como alternativa. El reconocimiento puede depender de servicios externos y requerir internet. La lectura individual de respuestas también está disponible. Los recursos del personaje y sus reacciones conservan sus avisos MIT en `HUMATION-LICENSE.md` y `PAGE-MASCOT-LICENSE.md`.
- En móviles hay navegación inferior para Inicio, Calendario, Mis tareas, Taskbot y Perfil; las opciones repetidas se ocultan del menú lateral móvil. La conversación ocupa toda la pantalla; pausa el dictado con el botón del micrófono para escribir. El acceso flotante de Taskbot puede arrastrarse y recuerda su posición; el personaje cambia de dirección, reacciona al tocarse y puede moverse con las flechas del teclado. El botón Atrás aparece solo en las vistas internas que lo necesitan; se omite en Notas, Biblioteca, Tiempo de estudio, Reportes y Configuración.
- En escritorio, la mascota de Taskbot sigue la posición del puntero con sus direcciones animadas y reacciones. En la pantalla de inicio de sesión usa las mismas capas del personaje y un movimiento suave de reposo.
- El perfil permite elegir una foto de la galería o tomarla con la cámara; admite imágenes compatibles de hasta 10 MB, las optimiza y las guarda localmente junto con la cuenta.
- Preferencias de idioma, tema claro/oscuro y tamaño de letra, búsqueda, copia de seguridad JSON y diseño adaptable.

El selector de idioma cambia los nombres de navegación, el breadcrumb y el formato de fechas; el resto de esta primera interfaz aún está en español.

## Alcance y seguridad

Esta entrega es una aplicación de navegador, no un servicio multiusuario desplegado. IndexedDB es la base de datos local; los perfiles y registros no se sincronizan entre equipos ni se envían a un servidor de TaskPro, y no quedan protegidos frente a alguien con acceso al mismo perfil del navegador o al dispositivo. La sesión se conserva automáticamente en este navegador hasta que cierres sesión o borres sus datos; cierra sesión en equipos compartidos. TaskPro conserva localmente el número de documento para reabrir la sesión, pero nunca guarda la contraseña en texto legible. Las contraseñas se derivan con PBKDF2; el inicio de sesión local no sustituye autenticación de servidor. Excepción: si activas el consentimiento de IA online, Taskbot envía la pregunta actual y hasta ocho mensajes recientes del chat a Pollinations AI; no incluyas información privada. El dictado también puede depender de servicios externos del navegador.

El dominio Gmail se valida al registrarse, pero no se verifica la propiedad de la dirección: no hay backend SMTP ni se envía un código. La edad se selecciona como mayor/menor de 18, no se comprueba identidad. Los avisos push con la app cerrada dependen de que Alwaysdata ejecute PHP, tenga configurada la base MySQL y las claves VAPID, y ejecute la tarea programada cada minuto. El navegador y el sistema operativo también pueden limitar la entrega.

## Activar avisos push en Alwaysdata

El sitio debe estar configurado como **PHP**, no como sitio estático, antes de subir los archivos de `api/` y `scripts/`. El frontend continúa guardando tareas, notas y archivos en el navegador; el backend push conserva únicamente el identificador aleatorio del dispositivo, la suscripción del navegador y la fecha/opciones necesarias para programar avisos.

1. En Alwaysdata, configura el sitio como PHP y crea una base MySQL. Para este despliegue la base se llama `taskpro_reminders` y el host MySQL es `mysql-taskpro.alwaysdata.net`.
2. Crea un usuario MySQL exclusivo y concédele permisos solo sobre `taskpro_reminders`. Define su contraseña directamente en Alwaysdata; no la compartas por el chat.
3. La opción de despliegue `-DeployPushBackend` instala `minishlink/web-push` con Composer fuera del directorio público, en `/home/taskpro/taskpro-push-deps/`, y copia ahí el manifiesto, el lockfile y el esquema privado.
4. En una terminal SSH de Alwaysdata, ejecuta el siguiente bloque. La contraseña se solicita sin mostrarse ni guardarse en el historial:

   ```sh
   cd /home/taskpro/www
   export TASKPRO_PUSH_DB_DSN='mysql:host=mysql-taskpro.alwaysdata.net;dbname=taskpro_reminders;charset=utf8mb4'
   read -r -p 'Usuario MySQL dedicado: ' TASKPRO_PUSH_DB_USER
   read -r -s -p 'Contraseña MySQL: ' TASKPRO_PUSH_DB_PASSWORD
   printf '\n'
   export TASKPRO_PUSH_DB_USER TASKPRO_PUSH_DB_PASSWORD
   php scripts/create-push-config.php && php scripts/install-push-schema.php
   unset TASKPRO_PUSH_DB_DSN TASKPRO_PUSH_DB_USER TASKPRO_PUSH_DB_PASSWORD
   ```

   Esto guarda la configuración de base de datos y VAPID en `~/taskpro-push-config.php`, fuera de `www`. No copies ese archivo a Git.
5. Configura una tarea cron de Alwaysdata para ejecutar cada minuto `php /home/taskpro/www/scripts/send-push-reminders.php`.
6. Después de verificar que PHP responde, inicia sesión en TaskPro y pulsa **Activar avisos push** en Configuración; se solicitará permiso del navegador.

`schema-push.sql` crea solo las tablas de avisos; `schema-xampp.sql` también incluye esas tablas para quien prepare la base desde phpMyAdmin. La tarea programada no envía contenido de tareas en las notificaciones. Los avisos push no sustituyen respaldos de tus datos locales ni sincronizan tareas entre dispositivos.

El logotipo SENA visible en la interfaz es el archivo proporcionado por el usuario.
