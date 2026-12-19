# TaskPro

TaskPro es una PWA local-first para organizar tareas escolares, notas y tiempo de estudio. No requiere una API de IA de pago. Los registros, adjuntos, Biblioteca, playlist, foto de perfil y preferencias se guardan primero en IndexedDB y se sincronizan con la cuenta autenticada cuando hay conexión. El servidor limita el almacenamiento binario combinado a 500 MiB por cuenta. Al iniciar sesión se registra el service worker y se prepara la interfaz para uso offline.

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

El script transfiere los archivos estáticos, incluida la mascota local del chatbot y su licencia, usando SSH y la clave privada local `~\.ssh\taskpro_alwaysdata_deploy`. Para incluir el backend PHP, usa `.\deploy-alwaysdata.ps1 -DeployPushBackend` únicamente si confirmaste que el sitio está configurado como PHP; PHP sin procesar no debe publicarse en un sitio de archivos estáticos. Esa opción instala Composer fuera de `www`, incluyendo `minishlink/web-push` y el adaptador Guzzle que proporciona el cliente HTTP PSR-18 necesario para enviar notificaciones, copia los esquemas a la carpeta privada y valida el runtime. La clave pública debe estar registrada para el usuario SSH `taskpro` en Alwaysdata. No copies la clave privada al proyecto ni la compartas.

El despliegue del backend instala también las tablas administrativas, sin eliminar las existentes. El acceso administrativo usa el rol `account_role` asignado por el servidor, no un valor enviado por el navegador. Las cuentas nuevas son estudiantes de forma predeterminada. Para convertir una cuenta ya registrada, ejecuta por SSH `php /home/taskpro/www/scripts/promote-admin-account.php` e ingresa su documento cuando lo solicite; el script solo actualiza el rol de una cuenta existente y no modifica su contraseña, fecha de registro, foto de perfil ni preferencias locales. El directorio protegido de **Registros** muestra ahora el rol asignado por el servidor para cada cuenta. El PIN administrativo abre esa cuenta existente y conserva su perfil de este dispositivo; si no existe exactamente una cuenta con rol de administrador, el PIN no crea otra ni inicia una sesión. No incluyas documentos en el código ni en comandos guardados en el historial.

El acceso por PIN se valida en el servidor, con hash guardado fuera de `www`, límites de intentos y una sesión sin vencimiento hasta cerrar sesión. Para configurarlo, establece `TASKPRO_ADMIN_PIN` de forma privada en la consola SSH de Alwaysdata y ejecuta `php /home/taskpro/www/scripts/configure-admin.php`; el script no acepta el PIN por URL ni por argumentos y nunca lo escribe en la salida. No guardes el PIN ni el archivo `taskpro-admin-config.php` en el repositorio. Desde **Registros**, solo disponible con una sesión administrativa válida, se puede buscar y paginar el directorio de cuentas. La API devuelve datos básicos de registro y nunca credenciales, hashes, códigos de recuperación ni tokens.

## Esquema de base de datos para XAMPP

El archivo `schema-xampp.sql` crea la base `taskpro` y tablas para cuentas, tareas, notas, sesiones Pomodoro, archivos adjuntos y biblioteca. En XAMPP, abre phpMyAdmin, entra en la pestaña **SQL**, pega el contenido del archivo y ejecútalo. No borra bases ni tablas existentes.

Este esquema es una estructura inicial para preparar una base desde phpMyAdmin. La PWA usa `schema-auth.sql` para las tablas de cuentas, sesiones seguras y registros sincronizados del backend publicado. La columna de contraseña almacena campos para hash y salt; nunca guardes contraseñas en texto plano.

## Funciones disponibles

- Registro con contraseña alfanumérica de 10 a 15 caracteres. El inicio de sesión y la recuperación verificada por correo aceptan contraseñas de hasta 64 caracteres para admitir credenciales existentes y cambios de clave más largos. La opción «Recordar mi cuenta» conserva el documento y la sesión en este dispositivo; nunca almacena la contraseña en texto legible. La pantalla de inicio incluye el campo de PIN administrativo, verificado por el servidor y vinculado a la única cuenta existente promovida a administradora. Después de ingresar el PIN se carga la misma cuenta, sus datos personales, sus registros y sus preferencias/foto sincronizadas; no se crea un perfil administrativo separado. El acceso por PIN se conserva hasta cerrar sesión y el rol vuelve a verificarse en el servidor. Sin conexión no se habilitan privilegios administrativos. TaskPro almacena el hash de la contraseña; el gestor de contraseñas del navegador también puede recordarla.
- Materias creadas por el estudiante y directorio de instructores reutilizables. Selecciona un instructor registrado, fija uno predeterminado para todas las materias (incluidas las nuevas), y elige materias desde listas al crear tareas.
- Tareas con importancia, vencimiento, estimación, recordatorios y archivos adjuntos. Marcarlas como completadas no exige una calificación; después, desde Notas y reportes, se puede seleccionar una tarea finalizada e ingresar su nota. Indicar si se aprobó es opcional; los promedios se calculan con las calificaciones numéricas registradas.
- Apuntes asociados a materias, con creación y filtros desde cada materia. Las notas antiguas conservan el nombre de materia y pueden vincularse a una asignatura registrada al editarlas. Las tareas se agrupan por materia y se pueden buscar por nombre o materia, y filtrar por estado e importancia.
- Plan del día con bloques para clases, estudio, tareas, exámenes y descanso, con materia opcional y comprobación de solapamientos. Se pueden agregar, iniciar y finalizar bloques para registrar tiempo real y consultar el tiempo planeado y completado por categoría. Los bloques se guardan offline, se incluyen en copias de seguridad y se sincronizan con la cuenta.
- Calendario mensual, vista semanal, notas que solo se guardan al confirmar (Cancelar descarta cambios), filtro de importantes con orden prioritario y Biblioteca sincronizada con vista previa en la app para imágenes, PDF y texto; los archivos Office se descargan para abrirlos en una aplicación compatible. La Papelera permite recuperar elementos.
- Prácticas empresariales con calendario mensual seleccionable, registro de horas por jornada de mañana o tarde, suma diaria y acumulada, y meta configurable de hasta 900 horas. Se limita el registro a 24 horas por día y 900 horas acumuladas; los registros se guardan localmente, se sincronizan con la cuenta y pueden recuperarse desde la Papelera.
- El registro de cada jornada tiene controles Cancelar y Guardar; los paneles de horas registradas y nuevo registro conservan el mismo tamaño en escritorio y móvil. El botón de sonido junto a las notificaciones reproduce o detiene el MP3 fijo incluido en TaskPro, también sin conexión. Es independiente de la playlist personal sincronizada, que conserva su selector de pistas y sus controles de reproducción; los archivos personales no se usan como sonido de la aplicación.
- Panel de inicio con calendario compacto, acceso destacado a Taskbot y perfil independiente.
- Avisos push 24 horas y 1 hora antes. Requieren permiso del navegador, conexión a internet y el backend PHP/MySQL configurado; solo se sincronizan identificadores aleatorios, fechas y opciones de aviso, no títulos, materias ni archivos. El icono de campana activa los avisos y, una vez activos, abre el centro con tareas atrasadas o próximas (7 días) y notas importantes; se pueden descartar deslizando hacia cualquiera de los lados, y el descarte se conserva en este dispositivo. El indicador de la campana y el badge de la app se limpian cuando ya no quedan notificaciones. Desde allí también se pueden desactivar los avisos. Si el backend no está disponible, los avisos locales funcionan mientras la app está abierta.
- Temporizador de estudio configurable entre 1 y 1440 minutos, descansos de 5 minutos y descanso largo de 15 minutos cada cuatro ciclos; historial de sesiones completadas y reloj visual con progreso. La vista de concentración usa `study-robot-focus.gif`, una copia animada con fondo blanco; el archivo original `study-robot.gif` permanece intacto. El Pomodoro usa `pomodoro-robot.gif`. En Tiempo de estudio se pueden enlazar canciones y playlists con los reproductores oficiales de YouTube/YouTube Music o Spotify, sin API de pago. YouTube permite reproducir videos completos gratis con posibles anuncios y restricciones de disponibilidad; Spotify conserva las limitaciones de su cuenta. Ambos requieren internet. La playlist de archivos locales sigue disponible sin conexión.
- Las tareas se muestran con casilla circular, mascota de estudio animada, prioridad y estado; al completarlas, el título queda tachado. Mis tareas conserva filtros de todas, pendientes, en progreso, completadas y prioridad alta, además de búsqueda, edición, eliminación y adjuntos. La lista ya no muestra un filtro de vencidas ni el acceso al modo concentración. El formulario de tarea tiene espacio adicional para la fecha y hora.
- Eliminar una tarea desde Mis tareas la borra permanentemente y sincroniza el borrado entre dispositivos; no se envía a Papelera. Las tareas que ya estaban en Papelera antes de este cambio pueden eliminarse permanentemente desde esa sección.
- Al completar una tarea, se muestra el GIF original `task-completed.gif` con el mensaje «¡Tarea completada!» y el botón «Seguir con mi día».
- Promedios del periodo de cuatro meses, calculadora de notas, CSV compatible con Excel, documento Word e impresión/guardar como PDF.
- Guía de uso dentro de la app; el modo TaskPro de Taskbot explica las funciones, enumera materias e instructores y consulta las calificaciones guardadas localmente por materia. En Inicio, su ruta inteligente prioriza tareas por fecha e importancia, muestra el tiempo estimado y abre la primera en concentración; calcula todo localmente y no envía tareas a la IA externa.
- Chat Taskbot con el robot morado dedicado al asistente: no carga el chatbot de Eduturnos. La ventana escrita usa un panel adaptable azul, mensajes en burbujas y queda superpuesta al resto de la app en móviles. Sus herramientas sin conexión resuelven operaciones aritméticas, contestan algunas preguntas verificables frecuentes, extraen ideas para resúmenes, crean preguntas y tarjetas desde apuntes, y ordenan tareas. Para preguntas abiertas usa Groq desde el endpoint autenticado `api/taskbot.php`; nunca expone la clave de API al navegador. Emplea el mismo proveedor y modelo predeterminado que Eduturnos (`openai/gpt-oss-120b`), pero no garantiza respuestas idénticas porque el contexto, las instrucciones y el modelo pueden variar. El chat completo pide consentimiento y envía la pregunta y hasta ocho mensajes recientes. Antes de enviarlos, TaskPro intenta ocultar correos, teléfonos, documentos identificados y algunos nombres; es una protección parcial, así que no incluyas contraseñas ni datos sensibles. Las respuestas online eliminan formato Markdown antes de mostrarse o leerse en voz alta. El atajo flotante, también disponible al iniciar sesión, abre una llamada de voz independiente y no abre el chat completo; la llamada solo pide permiso de micrófono después de pulsar «Iniciar llamada». La casilla de IA online de la llamada empieza marcada y puede desactivarse, y su historial permanece separado del chat completo. El acceso del menú inferior/lateral abre el chat escrito. Reutiliza en memoria respuestas a preguntas idénticas durante la sesión, sin persistirlas ni saltarse las cuotas del proveedor. Groq puede tener límites y no garantiza disponibilidad; si no responde, chat y voz recurren a las herramientas locales, que no pueden contestar con fiabilidad cualquier pregunta abierta ni eliminan los límites del proveedor. Verifica respuestas importantes. Consulta la [política de privacidad de Groq](https://groq.com/privacy-policy/). En modo TaskPro, responde sobre las funciones documentadas de la app y pregunta a la IA solo si la guía local no cubre la consulta. Dentro del chat completo puedes tocar la mascota para iniciar o pausar la conversación por voz; el atajo flotante abre el panel independiente y responde con voz cuando inicias la llamada en un navegador compatible. El reconocimiento requiere permiso de micrófono, conexión segura, puede depender de servicios externos y necesitar internet. Los recursos del personaje conservan sus avisos MIT en `HUMATION-LICENSE.md` y `PAGE-MASCOT-LICENSE.md`.
- En móviles hay navegación inferior para Inicio, Calendario, Mis tareas, Taskbot y Perfil; las opciones repetidas se ocultan del menú lateral móvil. El menú se abre con el botón de tres líneas o deslizando desde el borde izquierdo, se cierra al elegir una sección, tocar fuera o deslizarlo hacia atrás, y no sustituye la navegación inferior. El acceso flotante de Taskbot se mueve con animación natural y abre un panel independiente de voz; la llamada empieza únicamente al pulsar el botón del micrófono, y no navega al chat escrito. El personaje cambia de dirección, reacciona al tocarse y puede moverse con las flechas del teclado. Su movimiento de reposo y las transiciones entre expresiones son suaves y respetan la preferencia del dispositivo por reducir movimiento. La navegación principal se realiza mediante el menú; en las secciones no se muestran flechas de retroceso. En modo concentración se conserva el control explícito para salir.
- La mascota flotante del asistente de voz se reposiciona al cambiar de sección según el espacio disponible, también aparece en Inicio y recuerda una posición manual distinta por sección; no aparece en modo concentración.
- En escritorio, la mascota vectorial de Taskbot sigue la posición del puntero, parpadea y reacciona con animaciones SVG/CSS; la portada usa el mismo personaje con movimiento suave de reposo, sin sprites estáticos.
- El perfil permite elegir una foto de la galería o tomarla con la cámara; admite imágenes compatibles de hasta 10 MB, las optimiza y las sincroniza con la cuenta.
- La sección **Compartir TaskPro**, ubicada debajo de **Registros** en la navegación, muestra el QR original sin marco ni selector de diseño y permite compartir el enlace con el menú del dispositivo o copiarlo y descargar el QR. Está disponible para todos los usuarios.
- Frase de motivación que cambia diariamente, preferencias de idioma, tema claro/oscuro, tamaño de letra y 50 opciones tipográficas con vista previa compacta. La tipografía elegida se aplica a toda la interfaz y se sincroniza con la cuenta. Se puede personalizar el color del fondo y añadir una imagen PNG, JPG, WebP o GIF de hasta 2 MB; la imagen se aplica como vista previa al seleccionarla y se conserva al guardar preferencias, tanto en TaskPro como en Taskbot. Los fondos personalizados usan superficies de contraste para mantener el texto legible. Las tipografías usan las fuentes que estén disponibles en el dispositivo y sus alternativas del navegador. Incluye búsqueda, copia de seguridad JSON (incluye materias y prácticas empresariales) y diseño adaptable. En escritorio, el menú lateral muestra todas las secciones, incluidos Inicio y Perfil; en móviles, esos accesos permanecen en la navegación inferior para evitar duplicados. El menú lateral se puede ocultar en escritorio y recuerda su preferencia por cuenta.

El selector de idioma cambia navegación, textos principales de las vistas, controles comunes, mensajes de estado y formatos de fecha. Algunos mensajes dinámicos, validaciones del navegador y respuestas locales de Taskbot todavía pueden aparecer en español.

La llamada flotante de voz de Taskbot permite mover el panel desde su encabezado y cambiar su tamaño desde las cuatro esquinas, también con teclado; los controles de esquina no se muestran mientras no se usan. Con el permiso marcado, cada pregunta de voz se envía a la IA online con el mismo intento parcial de ocultar datos personales que el chat; al desactivarlo, se usan las herramientas locales. La escucha se reconecta tras interrupciones recuperables y puede continuar durante la sesión; el dictado y las respuestas externas siguen sujetos al navegador, internet y los límites del proveedor. En Mi perfil se encuentran las preferencias y accesibilidad y la edición de datos personales; Configuración conserva recuperación, copias, ayuda, seguridad y recordatorios. En Tiempo de estudio, la mascota GIF aparece dentro de la tarjeta blanca de Modo Concentración, junto al temporizador. El inicio de la cuenta administradora requiere documento, contraseña y PIN de administrador; un nuevo inicio invalida las sesiones administrativas anteriores de esa cuenta.

## Alcance y seguridad

La recuperación de contraseña muestra el estado mientras espera la respuesta del correo y permite pedir otro código desde la pantalla de restablecimiento. Para proteger las cuentas y evitar abuso del correo, el servidor conserva un intervalo de 60 segundos entre solicitudes de código. Al cambiar la contraseña, la cuenta del servidor se actualiza y se revocan las sesiones anteriores, también las administrativas; los demás dispositivos pedirán iniciar sesión con la nueva clave al reconectarse. Los datos locales se conservan y la sincronización se reanuda después de validar la nueva contraseña en línea.

Al iniciar sesión con la misma cuenta en otro dispositivo, TaskPro sincroniza registros, adjuntos, Biblioteca, playlist, foto de perfil y preferencias. Mientras la aplicación está abierta, consulta los cambios cada 30 segundos y sincroniza inmediatamente al volver a la pestaña. Los archivos binarios tienen un límite combinado de 500 MiB por cuenta; los límites por archivo se mantienen en 8 MB (Biblioteca y adjuntos), 25 MB (música), 10 MB (foto de perfil) y 2 MB (fondo). La carga se divide en bloques y se valida con SHA-256 antes de guardarse; los datos locales se conservan si la conexión falla. La sincronización requiere el backend y las tablas de `schema-auth.sql`; si están pendientes de configurar, los datos siguen guardándose localmente y el estado de la aplicación lo indica. Los registros se guardan como JSON y los archivos como blobs en MySQL; el contenido está protegido por autenticación y HTTPS, pero no tiene cifrado de extremo a extremo. TaskPro conserva localmente el número de documento y el token de sesión para reabrir la sesión, pero nunca exporta el token en la copia de seguridad ni guarda la contraseña o el PIN administrativo en texto legible. Las contraseñas se derivan con PBKDF2. Cierra sesión en equipos compartidos; los datos locales no quedan protegidos frente a alguien con acceso al mismo perfil del navegador o dispositivo.

El dominio Gmail se valida al registrarse. Para recuperar la contraseña se requiere verificar la propiedad del correo con un código de seis dígitos, válido por 10 minutos y con un máximo de cinco intentos. El envío requiere completar la configuración SMTP de Gmail en Alwaysdata; sin ella, no se pueden enviar códigos. La edad se selecciona como mayor/menor de 18, no se comprueba identidad. Los avisos push con la app cerrada dependen de que Alwaysdata ejecute PHP, tenga configurada la base MySQL y las claves VAPID, y ejecute la tarea programada cada minuto. El navegador y el sistema operativo también pueden limitar la entrega. Si activas el consentimiento de IA online, Taskbot envía la pregunta actual y hasta ocho mensajes recientes a Groq después de intentar ocultar correos, teléfonos, documentos indicados y algunos nombres. La detección no es infalible: no incluyas información privada. Groq aplica sus propios límites, que TaskPro no puede aumentar ni eludir. El dictado también puede depender de servicios externos del navegador.

## IA online de Taskbot

El endpoint autenticado `api/taskbot.php` usa Groq con el mismo modelo predeterminado que Eduturnos (`openai/gpt-oss-120b`). Puedes configurar `GROQ_API_KEY` en las variables de entorno del sitio PHP o guardarla de forma privada fuera de `www` con el procedimiento siguiente. Nunca incluyas la clave en Git ni en el navegador. `GROQ_MODEL` es opcional. En ambos chats, las preguntas se envían a Groq cuando está activado el consentimiento de IA online; al desactivarlo o perder conexión, se usan las herramientas locales. El encabezado del chat escrito refleja el color de fondo guardado en el perfil y adapta el texto para conservar el contraste. El plan gratuito de Groq tiene límites y puede rechazar temporalmente consultas; no se pueden garantizar respuestas ilimitadas ni idénticas a Eduturnos.

El instalador consulta la API de Groq antes de guardar la clave y conserva cualquier configuración privada existente si Groq la rechaza. Si aparece ese error, crea una clave válida en Groq Console y vuelve a ejecutar el instalador.

1. Crea una clave gratuita desde [Groq Console](https://console.groq.com/keys). No la compartas por el chat ni la guardes en el repositorio.
2. Conéctate por SSH a Alwaysdata y ejecuta:

   ```sh
   cd /home/taskpro/www
   read -r -s -p 'Pega la clave API de Groq: ' GROQ_API_KEY
   printf '\n'
   export GROQ_API_KEY
   php scripts/configure-taskbot.php
   resultado=$?
   unset GROQ_API_KEY
   if [ "$resultado" -ne 0 ]; then
     echo 'No se pudo guardar la clave; revisa el mensaje sin compartir la clave.'
     exit "$resultado"
   fi
   ```

   El instalador deja la clave en `~/taskpro-groq-config.php`, fuera de la carpeta pública, con permisos privados. Para cambiarla, repite el procedimiento. Tras guardarla, los mensajes escritos y de voz usan el mismo endpoint autenticado.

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

`schema-push.sql` crea solo las tablas de avisos; `schema-xampp.sql` también incluye esas tablas para quien prepare la base desde phpMyAdmin. La tarea programada no envía contenido de tareas en las notificaciones. Los avisos push no sustituyen las copias de seguridad; a diferencia de los avisos, la sincronización de registros académicos usa las tablas adicionales de `schema-auth.sql`.

Taskbot puede responder sobre tus tareas y recordatorios con datos guardados localmente; estos detalles no se envían a la IA online. Con TaskPro cerrada no puede mantenerse una conversación ni escuchar por voz en segundo plano: solo pueden llegar avisos push si el dispositivo los permitió y el cron de Alwaysdata está activo.

## Activar cuentas y recuperación por correo

El backend de cuentas usa la misma conexión MySQL privada de Alwaysdata. Primero publica con `-DeployPushBackend` y ejecuta la configuración de base de datos descrita arriba. Después, entra por SSH y corre `php scripts/install-auth-schema.php`; el esquema `schema-auth.sql` se copia a `/home/taskpro/taskpro-push-deps/`, fuera del directorio público. El instalador crea las tablas de cuenta y una clave privada de recuperación en `~/taskpro-auth-config.php`.

Para enviar códigos hace falta una **contraseña de aplicación de Google** (no la contraseña normal de Gmail). Activa la [verificación en dos pasos](https://support.google.com/accounts/answer/185839) y crea la contraseña en [Contraseñas de aplicación](https://myaccount.google.com/apppasswords); consulta también la [ayuda oficial](https://support.google.com/accounts/answer/185833?hl=es). Luego, en la terminal SSH de Alwaysdata, ejecuta:

```sh
cd /home/taskpro/www
php scripts/install-auth-schema.php || exit 1
read -r -p 'Gmail remitente: ' TASKPRO_SMTP_USER
read -r -s -p 'Contraseña de aplicación de Gmail: ' TASKPRO_SMTP_PASSWORD
printf '\n'
export TASKPRO_SMTP_USER TASKPRO_SMTP_PASSWORD
php scripts/configure-auth-email.php
resultado=$?
unset TASKPRO_SMTP_USER TASKPRO_SMTP_PASSWORD
if [ "$resultado" -eq 0 ]; then
  echo 'Correo de recuperación configurado'
else
  echo 'No se pudo configurar. Comparte el error, nunca la contraseña.'
fi
```

La clave se solicita sin mostrarla, se valida mediante SMTP STARTTLS y se guarda fuera de `www` con permisos privados. No la pegues en el chat ni la guardes en el repositorio. La verificación de correo y el restablecimiento funcionan solo después de esta configuración; la recuperación solo se envía a cuentas que ya verificaron su dirección. Los correos incluyen el logo TaskPro incrustado y una versión HTML y otra de texto plano, con el texto de recuperación de Eduturnos adaptado al nombre de TaskPro. Gmail decide si los coloca en Recibidos, Principal u otra carpeta; la aplicación no puede forzar esa clasificación. Los registros académicos compatibles se sincronizan con MySQL; los archivos adjuntos, la Biblioteca y la música siguen siendo locales.

El logotipo SENA visible en la interfaz es el archivo proporcionado por el usuario.
