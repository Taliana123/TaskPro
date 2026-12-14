# TaskPro

TaskPro es una PWA local-first para organizar tareas escolares, notas y tiempo de estudio. Está hecha sin dependencias de pago ni API de IA. La información se guarda en IndexedDB del navegador; al iniciar sesión por primera vez se registra el service worker y se prepara la interfaz para uso offline.

La interfaz usa la paleta verde y lavanda de la referencia visual, con tarjetas pastel, navegación lateral y componentes adaptables a móvil. La imagen de la app instalada y el favicon usan el logo ilustrado de TaskPro proporcionado, en tamaños PWA de 192 y 512 px.

## Ejecutar en Windows

Desde PowerShell, en esta carpeta:

```powershell
python -m http.server 8080
```

Abre `http://localhost:8080`. Para detener el servidor, usa `Ctrl+C`. El service worker y la instalación como PWA requieren `localhost` o HTTPS; abrir `index.html` directamente como archivo limita esas funciones.

## Publicar y actualizar en Alwaysdata

El sitio estático está configurado en `https://taskpro.alwaysdata.net/`. Para publicar los archivos actuales o subir cambios posteriores, ejecuta desde esta carpeta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\deploy-alwaysdata.ps1
```

El script transfiere los archivos del sitio, incluida la mascota local del chatbot y su licencia, usando SSH y la clave privada local `~\.ssh\taskpro_alwaysdata_deploy`. La clave pública debe estar registrada para el usuario SSH `taskpro` en Alwaysdata. No copies la clave privada al proyecto ni la compartas.

## Esquema de base de datos para XAMPP

El archivo `schema-xampp.sql` crea la base `taskpro` y tablas para cuentas, tareas, notas, sesiones Pomodoro, archivos adjuntos y biblioteca. En XAMPP, abre phpMyAdmin, entra en la pestaña **SQL**, pega el contenido del archivo y ejecútalo. No borra bases ni tablas existentes.

Este esquema es una estructura inicial; la PWA publicada todavía guarda datos en IndexedDB y no se conecta a MySQL. Para sincronizar cuentas y datos hará falta un backend (por ejemplo, PHP) que autentique al usuario, valide cada petición y consulte MySQL. La columna de contraseña almacena campos para hash y salt; nunca guardes contraseñas en texto plano.

## Funciones disponibles

- Registro local y acceso por documento, validación de Gmail y contraseña alfanumérica de 10 a 15 caracteres; la sesión se conserva automáticamente en este navegador. La app solo guarda el hash de la contraseña, no el texto legible; el gestor de contraseñas del navegador puede recordar la contraseña.
- Tareas con materia, importancia, vencimiento, avance, estimación, calificación y archivos adjuntos.
- Calendario mensual, vista semanal, notas con guardado automático, biblioteca local y papelera recuperable.
- Panel de inicio con calendario compacto, acceso destacado a Taskbot y perfil independiente.
- Notificaciones 24 horas y 1 hora antes mientras la aplicación está abierta y el navegador permite avisos. El esquema SQL incluye tablas opcionales para suscripciones push y fechas/estado de entrega, sin títulos, materias ni datos de cuenta; todavía no hay un backend conectado que las utilice, así que los avisos con la app cerrada no están activos.
- Temporizador de estudio configurable entre 1 y 1440 minutos, descansos de 5 minutos y descanso largo de 15 minutos cada cuatro ciclos; historial por materia y vista de concentración.
- Promedios del periodo de cuatro meses, calculadora de notas, CSV compatible con Excel, documento Word e impresión/guardar como PDF.
- Chat Taskbot con el mismo personaje incluido en la portada: no carga el backend ni el chatbot de Eduturnos. Sus herramientas locales resuelven operaciones aritméticas paso a paso en lenguaje natural, extraen ideas para resúmenes, crean preguntas y tarjetas desde apuntes, y ordenan tareas; siguen disponibles sin conexión. Para preguntas generales y preguntas amplias sobre TaskPro, ofrece IA online gratuita de Pollinations con consentimiento persistente por cuenta. Se envían la pregunta y hasta ocho mensajes recientes del chat al servicio externo; no incluyas datos privados. El cliente intenta dos rutas gratuitas del proveedor, pero no puede garantizar su disponibilidad ni responder cuando este está caído; consulta sus [documentos](https://github.com/pollinations/pollinations/blob/master/APIDOCS.md) y [política de privacidad](https://pollinations.ai/privacy). Tocar Taskbot abre la conversación y activa el dictado automáticamente; en navegadores compatibles, escucha la pregunta, la envía, lee la respuesta y vuelve a escuchar. Si no hay micrófono, permiso o soporte, muestra el cuadro de texto como alternativa. El reconocimiento puede depender de servicios externos y requerir internet. La lectura individual de respuestas también está disponible. Los recursos del personaje y sus reacciones conservan sus avisos MIT en `HUMATION-LICENSE.md` y `PAGE-MASCOT-LICENSE.md`.
- En móviles hay navegación inferior para Inicio, Calendario, Mis tareas, Taskbot y Perfil; las opciones repetidas se ocultan del menú lateral móvil. La conversación ocupa toda la pantalla; pausa el dictado con el botón del micrófono para escribir. El acceso flotante de Taskbot puede arrastrarse y recuerda su posición; el personaje cambia de dirección, reacciona al tocarse y puede moverse con las flechas del teclado. El botón Atrás aparece en las vistas internas excepto Notas, Biblioteca, Tiempo de estudio, Reportes y Configuración.
- En escritorio, la mascota de Taskbot y la ilustración de acceso siguen la posición del puntero con sus direcciones; la ilustración de acceso tiene movimiento flotante suave y reacciones al tocarla.
- El perfil permite elegir una foto de la galería o tomarla con la cámara; admite imágenes compatibles de hasta 10 MB, las optimiza y las guarda localmente junto con la cuenta.
- Preferencias de idioma, tema claro/oscuro y tamaño de letra, búsqueda, copia de seguridad JSON y diseño adaptable.

El selector de idioma cambia los nombres de navegación, el breadcrumb y el formato de fechas; el resto de esta primera interfaz aún está en español.

## Alcance y seguridad

Esta entrega es una aplicación de navegador, no un servicio multiusuario desplegado. IndexedDB es la base de datos local; los perfiles y registros no se sincronizan entre equipos ni se envían a un servidor de TaskPro, y no quedan protegidos frente a alguien con acceso al mismo perfil del navegador o al dispositivo. La sesión se conserva automáticamente en este navegador hasta que cierres sesión o borres sus datos; cierra sesión en equipos compartidos. TaskPro conserva localmente el número de documento para reabrir la sesión, pero nunca guarda la contraseña en texto legible. Las contraseñas se derivan con PBKDF2; el inicio de sesión local no sustituye autenticación de servidor. Excepción: si activas el consentimiento de IA online, Taskbot envía la pregunta actual y hasta ocho mensajes recientes del chat a Pollinations AI; no incluyas información privada. El dictado también puede depender de servicios externos del navegador.

El dominio Gmail se valida al registrarse, pero no se verifica la propiedad de la dirección: no hay backend SMTP ni se envía un código. La edad se selecciona como mayor/menor de 18, no se comprueba identidad. Las notificaciones se revisan mientras TaskPro está abierta y dependen de permisos del navegador.

Alwaysdata sirve esta entrega como sitio estático. No hay base de datos remota, correo, copias de seguridad de servidor, sincronización multi-dispositivo ni push programado para avisos cuando la app está cerrada. El SQL prepara tablas mínimas para un futuro servicio push, pero no activa ni envía notificaciones. Para habilitarlas se debe cambiar el sitio de Alwaysdata a PHP, configurar una base de datos y claves VAPID privadas fuera del directorio público, desplegar una API HTTPS autenticada y programar su proceso de envío. No introduzcas datos sensibles en esta versión local.

El logotipo SENA visible en la interfaz es el archivo proporcionado por el usuario.
