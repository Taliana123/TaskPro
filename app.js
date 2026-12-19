(() => {
  'use strict';

  const DB_NAME = 'taskpro-local-v1';
  const AUTH_STORAGE_KEY = 'taskpro-user';
  const LEGACY_ADMIN_PIN_DOCUMENT = '__taskpro_admin__';
  const AI_CONSENT_KEY = 'taskpro-taskbot-ai-consent';
  const PUSH_TOKEN_KEY = 'taskpro-push-device-token';
  const MAX_FILE_SIZE = 8 * 1024 * 1024;
  const MAX_MUSIC_FILE_SIZE = 25 * 1024 * 1024;
  const MAX_PROFILE_IMAGE_SIZE = 10 * 1024 * 1024;
  const CLOUD_ASSET_CHUNK_SIZE = 1024 * 1024;
  const SYNCABLE_RECORD_TYPES = new Set(['task', 'note', 'study', 'subject', 'instructor', 'practice', 'practice-settings', 'day-block']);
  const PRACTICE_SETTINGS_ID = '00000000-0000-4000-8000-000000000001';
  const ALLOWED_TYPES = new Set([
    'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'image/png', 'image/jpeg', 'image/webp'
  ]);
  const STRINGS = {
    es: { home: 'Inicio', tasks: 'Mis tareas', calendar: 'Calendario', plan: 'Plan del día', notes: 'Notas', chat: 'Taskbot', profile: 'Perfil', subjects: 'Materias', instructors: 'Instructores', practices: 'Prácticas empresariales', library: 'Biblioteca', study: 'Tiempo de estudio', grades: 'Notas y reportes', settings: 'Configuración', trash: 'Papelera', help: 'Guía de uso', share: 'Compartir TaskPro', logout: 'Cerrar sesión' },
    en: { home: 'Home', tasks: 'My tasks', calendar: 'Calendar', plan: 'Day planner', notes: 'Notes', chat: 'Taskbot', profile: 'Profile', subjects: 'Subjects', instructors: 'Instructors', practices: 'Work placement', library: 'Library', study: 'Study time', grades: 'Grades and reports', settings: 'Settings', trash: 'Trash', help: 'User guide', share: 'Share TaskPro', logout: 'Log out' }
  };
  const FONT_OPTIONS = [
    { id: 'dm-sans', name: 'DM Sans', family: "'DM Sans', 'Segoe UI', sans-serif" },
    { id: 'arial', name: 'Arial', family: 'Arial, sans-serif' },
    { id: 'helvetica', name: 'Helvetica', family: 'Helvetica, Arial, sans-serif' },
    { id: 'verdana', name: 'Verdana', family: 'Verdana, sans-serif' },
    { id: 'tahoma', name: 'Tahoma', family: 'Tahoma, sans-serif' },
    { id: 'trebuchet', name: 'Trebuchet MS', family: "'Trebuchet MS', sans-serif" },
    { id: 'segoe', name: 'Segoe UI', family: "'Segoe UI', sans-serif" },
    { id: 'calibri', name: 'Calibri', family: 'Calibri, sans-serif' },
    { id: 'candara', name: 'Candara', family: 'Candara, sans-serif' },
    { id: 'corbel', name: 'Corbel', family: 'Corbel, sans-serif' },
    { id: 'century-gothic', name: 'Century Gothic', family: "'Century Gothic', sans-serif" },
    { id: 'gill-sans', name: 'Gill Sans', family: "'Gill Sans', sans-serif" },
    { id: 'optima', name: 'Optima', family: 'Optima, sans-serif' },
    { id: 'futura', name: 'Futura', family: 'Futura, sans-serif' },
    { id: 'avenir', name: 'Avenir Next', family: "'Avenir Next', sans-serif" },
    { id: 'roboto', name: 'Roboto', family: 'Roboto, sans-serif' },
    { id: 'open-sans', name: 'Open Sans', family: "'Open Sans', sans-serif" },
    { id: 'lato', name: 'Lato', family: 'Lato, sans-serif' },
    { id: 'montserrat', name: 'Montserrat', family: 'Montserrat, sans-serif' },
    { id: 'poppins', name: 'Poppins', family: 'Poppins, sans-serif' },
    { id: 'nunito', name: 'Nunito', family: 'Nunito, sans-serif' },
    { id: 'raleway', name: 'Raleway', family: 'Raleway, sans-serif' },
    { id: 'ubuntu', name: 'Ubuntu', family: 'Ubuntu, sans-serif' },
    { id: 'fira-sans', name: 'Fira Sans', family: "'Fira Sans', sans-serif" },
    { id: 'pt-sans', name: 'PT Sans', family: "'PT Sans', sans-serif" },
    { id: 'noto-sans', name: 'Noto Sans', family: "'Noto Sans', sans-serif" },
    { id: 'source-sans', name: 'Source Sans 3', family: "'Source Sans 3', sans-serif" },
    { id: 'inter', name: 'Inter', family: 'Inter, sans-serif' },
    { id: 'manrope', name: 'Manrope', family: 'Manrope, sans-serif' },
    { id: 'georgia', name: 'Georgia', family: 'Georgia, serif' },
    { id: 'times', name: 'Times New Roman', family: "'Times New Roman', serif" },
    { id: 'palatino', name: 'Palatino Linotype', family: "'Palatino Linotype', serif" },
    { id: 'book-antiqua', name: 'Book Antiqua', family: "'Book Antiqua', serif" },
    { id: 'garamond', name: 'Garamond', family: 'Garamond, serif' },
    { id: 'cambria', name: 'Cambria', family: 'Cambria, serif' },
    { id: 'constantia', name: 'Constantia', family: 'Constantia, serif' },
    { id: 'baskerville', name: 'Baskerville', family: 'Baskerville, serif' },
    { id: 'didot', name: 'Didot', family: 'Didot, serif' },
    { id: 'merriweather', name: 'Merriweather', family: 'Merriweather, serif' },
    { id: 'libre-baskerville', name: 'Libre Baskerville', family: "'Libre Baskerville', serif" },
    { id: 'lora', name: 'Lora', family: 'Lora, serif' },
    { id: 'playfair', name: 'Playfair Display', family: "'Playfair Display', serif" },
    { id: 'courier', name: 'Courier New', family: "'Courier New', monospace" },
    { id: 'consolas', name: 'Consolas', family: 'Consolas, monospace' },
    { id: 'lucida-console', name: 'Lucida Console', family: "'Lucida Console', monospace" },
    { id: 'monaco', name: 'Monaco', family: 'Monaco, monospace' },
    { id: 'menlo', name: 'Menlo', family: 'Menlo, monospace' },
    { id: 'comic-sans', name: 'Comic Sans MS', family: "'Comic Sans MS', cursive" },
    { id: 'impact', name: 'Impact', family: 'Impact, fantasy' },
    { id: 'brush-script', name: 'Brush Script MT', family: "'Brush Script MT', cursive" }
  ];
  const BACKGROUND_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
  const MAX_BACKGROUND_IMAGE_SIZE = 2 * 1024 * 1024;
  const BACKGROUND_IMAGE_PATTERN = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
  const TASKPRO_GUIDE = [
    {
      title: { es: 'Materias e instructores', en: 'Subjects and instructors' },
      body: {
        es: 'Registra cada instructor una sola vez en la sección Instructores. Luego selecciónalo al crear una materia. Desde el directorio puedes establecer un instructor predeterminado para todas las materias; las tareas seleccionan la materia desde una lista.',
        en: 'Register each instructor once in the Instructors section, then select them when creating a subject. Set a default instructor for every subject from the directory; tasks use a subject dropdown.'
      }
    },
    {
      title: { es: 'Tareas y calendario', en: 'Tasks and calendar' },
      body: {
        es: 'En Mis tareas crea una actividad, selecciona materia, prioridad, fecha y hora de entrega, tiempo estimado y recordatorios. Las tareas se agrupan por materia y aparecen en el calendario. Al terminar una, márcala como completada para ver la celebración de Taskbot; no tienes que ingresar una nota en ese momento.',
        en: 'In My tasks, create an activity and select its subject, priority, due date and time, estimated time, and reminders. Tasks are grouped by subject and appear on the calendar. Mark a task complete when finished to see Taskbot celebrate; you do not need to enter a grade then.'
      }
    },
    {
      title: { es: 'Calificaciones y reportes', en: 'Grades and reports' },
      body: {
        es: 'Cuando conozcas una calificación, abre Notas y reportes, pulsa Agregar calificación y selecciona una tarea finalizada de la lista. Ingresa la nota; indicar si aprobaste es opcional. Los promedios se calculan con las notas registradas y se agrupan por materia y periodo.',
        en: 'When you receive a grade, open Grades and reports, choose Add grade, and select a completed task from the list. Enter the grade; indicating whether you passed is optional. Averages use recorded grades and are grouped by subject and term.'
      }
    },
    {
      title: { es: 'Notas, archivos y papelera', en: 'Notes, files, and trash' },
      body: {
        es: 'Desde Materias abre o crea apuntes ligados a cada asignatura. En Notas, marca las importantes para que queden arriba, o filtra solo esas. La nota se guarda al confirmar; Cancelar descarta los cambios. En Biblioteca puedes previsualizar imágenes, PDF y texto dentro de la app o descargar el archivo. Los eliminados se recuperan desde Papelera.',
        en: 'Open or create notes linked to each subject from Subjects. In Notes, mark important items to pin them at the top or filter for them. Notes save when confirmed; Cancel discards changes. In Library, preview images, PDFs, and text in the app, or download a file. Deleted items can be restored from Trash.'
      }
    },
    {
      title: { es: 'Plan del día', en: 'Day planner' },
      body: {
        es: 'Divide tu día en bloques para clases, estudio, tareas, exámenes y descanso. Registra el inicio y fin para ver el tiempo real de cada actividad. El botón de plan prioritario organiza solo las tareas marcadas con importancia alta.',
        en: 'Split your day into class, study, task, exam, and rest blocks. Record each start and finish to see actual time spent. The priority planner schedules only tasks marked high importance.'
      }
    },
    {
      title: { es: 'La ruta inteligente de Taskbot', en: 'Taskbot’s smart study route' },
      body: {
        es: 'En Inicio, Taskbot ordena tus próximas tareas según fecha de entrega e importancia y muestra una ruta sugerida con el tiempo estimado. El cálculo ocurre en tu dispositivo, no envía tus tareas a una IA externa y te lleva directamente al modo de concentración.',
        en: 'On Home, Taskbot ranks your next tasks by deadline and importance, shows estimated time, and suggests a study route. It runs on your device, does not send your tasks to an external AI, and opens the first task in focus mode.'
      }
    },
    {
      title: { es: 'Prácticas empresariales', en: 'Work placement' },
      body: {
        es: 'En Prácticas empresariales fija primero el nombre de tu empresa y una meta (hasta 900 horas). Luego usa el calendario mensual para registrar jornadas de mañana o tarde, actividades y supervisor. El total del día no puede superar 24 horas.',
        en: 'In Work placement, first set your company name and hour target (up to 900). Then use the monthly calendar to log morning or afternoon shifts, activities, and supervisors. Daily entries cannot exceed 24 hours.'
      }
    },
    {
      title: { es: 'Estudio y concentración', en: 'Study and focus' },
      body: {
        es: 'En Tiempo de estudio configura la duración y pulsa Iniciar. Puedes enlazar canciones y playlists con los reproductores oficiales de YouTube/YouTube Music o Spotify (requieren internet; YouTube puede mostrar anuncios y Spotify conserva sus límites); también puedes cargar audio local para estudiar sin conexión. Taskbot te acompaña junto al temporizador y la aplicación registra las sesiones completadas.',
        en: 'In Study time, choose the session length and press Start. You can link songs and playlists using the official YouTube/YouTube Music or Spotify players (internet required; YouTube may show ads and Spotify keeps its own limits); you can also add local audio to study offline. Taskbot keeps you company beside the timer, and completed sessions are recorded.'
      }
    },
    {
      title: { es: 'Taskbot', en: 'Taskbot' },
      body: {
        es: 'Toca Taskbot para preguntarle por voz o por escrito. El modo Asistente de TareaPro explica las funciones documentadas y puede responder consultas sobre tus calificaciones locales. El modo Asistente académico ayuda con preguntas generales; la IA online requiere consentimiento y puede tener límites.',
        en: 'Tap Taskbot to ask by voice or text. TaskPro Assistant explains documented features and can answer questions about your local grades. Academic Assistant helps with general questions; online AI requires consent and may have usage limits.'
      }
    },
    {
      title: { es: 'Cuenta, recuperación y datos', en: 'Account, recovery, and data' },
      body: {
        es: 'Inicia sesión con internet para sincronizar tareas, materias, notas, calificaciones, prácticas, sesiones, adjuntos, Biblioteca, música, foto de perfil y preferencias entre tus dispositivos. Para recuperar tu contraseña usa ¿Olvidaste tu contraseña? y verifica tu correo.',
        en: 'Sign in while online to sync tasks, subjects, notes, grades, work-placement entries, sessions, attachments, Library, music, profile photo, and preferences across devices. Use Forgot your password? and verify your email to recover your password.'
      }
    }
  ];
  const app = {
    db: null,
    user: null,
    records: [],
    view: 'home',
    viewHistory: [],
    query: '',
    taskFilter: 'all',
    taskSearch: '',
    taskSubjectFilter: 'all',
    noteFilter: 'all',
    noteSubjectFilter: 'all',
    planDate: '',
    month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    practiceMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    selectedPracticeDate: null,
    timer: null,
    secondsLeft: 25 * 60,
    activeStudyMinutes: null,
    isRest: false,
    reminderTimer: null,
    pushReady: false,
    mode: 'academic',
    chatMessages: [],
    adminSessionToken: '',
    adminRecords: [],
    adminRecordsPage: 1,
    adminRecordsQuery: '',
    adminRecordsTotal: 0,
    adminRecordsLoading: false,
    adminRecordsRequestId: 0,
    miniChatMessages: [],
    miniChatController: null,
    quickTaskbotRecognition: null,
    quickTaskbotCallActive: false,
    quickTaskbotCallBusy: false,
    quickTaskbotRestartTimer: null,
    quickTaskbotRequestId: 0,
    notificationEmptyCleanup: false,
    chatAnswerCache: new Map(),
    aiConsent: true,
    chatTimeout: null,
    chatRecognition: null,
    voiceConversation: false,
    voiceAwaitingReply: false,
    previewUrl: null,
    clearBackgroundImage: false,
    pendingBackgroundImage: '',
    ambientAudio: null,
    syncTimer: null,
    syncPollTimer: null,
    syncing: false,
    syncingUser: null,
    syncRequested: false,
    syncState: '',
    remoteEnrollmentResult: null,
    musicTracks: [],
    musicUrl: null,
    currentMusicId: '',
    musicStartedByTimer: false,
    chatController: null,
    cycles: 0,
    toastTimer: null
  };

  class TaskbotServiceError extends Error {
    constructor(message) {
      super(message);
      this.name = 'TaskbotServiceError';
    }
  }

  class AuthApiError extends Error {
    constructor(message, status = 0, code = 'unavailable') {
      super(message);
      this.name = 'AuthApiError';
      this.status = status;
      this.code = code;
    }
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const EN_TRANSLATIONS = new Map(Object.entries({
    'TU ESPACIO': 'YOUR SPACE',
    'Aprender transforma': 'Learning transforms',
    'Inicio': 'Home',
    'Mis tareas': 'My tasks',
    'Calendario': 'Calendar',
    'Notas': 'Notes',
    'Perfil': 'Profile',
    'Biblioteca': 'Library',
    'Tiempo de estudio': 'Study time',
    'Notas y reportes': 'Grades and reports',
    'Prácticas empresariales': 'Work placement',
    'Papelera': 'Trash',
    'Configuración': 'Settings',
    'Buscar tareas, notas...': 'Search tasks, notes...',
    'Guardado en este dispositivo': 'Saved on this device',
    'Sin conexión · guardado local': 'Offline · saved locally',
    'Si lo marcas, se conservará tu sesión en este dispositivo. TaskPro no guarda la contraseña ni el PIN administrativo en texto legible; puedes usar el gestor de contraseñas del navegador.': 'If checked, your session will be remembered on this device. TaskPro never stores your password or administrator PIN in readable text; you can use your browser password manager.',
    'MANTÉN EL RITMO': 'KEEP YOUR MOMENTUM',
    'COMPARTE LA PLATAFORMA': 'SHARE THE PLATFORM',
    'TaskPro, a un escaneo de distancia.': 'TaskPro, one scan away.',
    'Comparte el acceso a TaskPro con tu comunidad. Escanea el código QR con la cámara del celular o toca el botón para compartir el enlace desde tu dispositivo.': 'Share access to TaskPro with your community. Scan the QR code with your phone camera or tap the button to share the link from your device.',
    'Escanea y comparte': 'Scan and share',
    'Compartir TaskPro': 'Share TaskPro',
    'Descargar QR para compartir': 'Download QR to share',
    'Descargar el código QR de TaskPro': 'Download the TaskPro QR code',
    'Código QR original de TaskPro para escanear y compartir': 'Original TaskPro QR code to scan and share',
    'TaskPro · organiza tu aprendizaje': 'TaskPro · organize your learning',
    'Organiza tus tareas académicas con TaskPro.': 'Organize your schoolwork with TaskPro.',
    'Enlace de TaskPro copiado.': 'TaskPro link copied.',
    'TaskPro compartido.': 'TaskPro shared.',
    'Copia y comparte este enlace:': 'Copy and share this link:',
    'Todo lo que tienes pendiente, en un solo lugar.': 'Everything you need to do, all in one place.',
    '＋ Agregar tarea': '＋ Add task',
    'Todas': 'All',
    'Pendientes': 'Pending',
    'Prioridad alta': 'High priority',
    'Completadas': 'Completed',
    '◎ Modo concentración': '◎ Focus mode',
    'No hay tareas en esta vista': 'No tasks in this view',
    'Cambia el filtro o agrega una nueva tarea.': 'Change the filter or add a new task.',
    'PLANEA CON CALMA': 'PLAN AHEAD',
    'Entregas y recordatorios en una vista mensual.': 'Due dates and reminders in a monthly view.',
    '＋ Nueva tarea': '＋ New task',
    'TUS IDEAS, SIEMPRE A MANO': 'YOUR IDEAS, ALWAYS AT HAND',
    'Se guardan en este dispositivo mientras escribes.': 'Saved on this device as you type.',
    '＋ Nueva nota': '＋ New note',
    'Una página en blanco': 'A blank page',
    'Crea una nota para guardar ideas, apuntes o enlaces.': 'Create a note to save ideas, notes, or links.',
    'TUS MATERIALES': 'YOUR MATERIALS',
    'Archivos guardados en tu dispositivo, organizados por actividad.': 'Files saved on your device, organized by activity.',
    '↑ Subir archivo': '↑ Upload file',
    'Archivos y fotografías': 'Files and photos',
    'Tu biblioteca está vacía': 'Your library is empty',
    'Adjunta archivos a una tarea o sube materiales aquí.': 'Attach files to a task or upload materials here.',
    'CONCENTRACIÓN CON PAUSAS': 'FOCUS WITH BREAKS',
    'Estudia en bloques y registra tu avance por materia.': 'Study in blocks and track your progress by subject.',
    '◎ Enfocarme en una tarea': '◎ Focus on a task',
    'Bloque de estudio': 'Study block',
    'Iniciar': 'Start',
    'Reiniciar': 'Reset',
    'Tu historial': 'Your history',
    'Duración de estudio (minutos)': 'Study duration (minutes)',
    'De 1 a 1440 minutos. El cambio se aplica al siguiente bloque.': 'From 1 to 1440 minutes. Changes apply to the next block.',
    'Guardar duración': 'Save duration',
    'Sesiones completadas': 'Completed sessions',
    'Las sesiones completadas aparecerán aquí.': 'Completed sessions will appear here.',
    'Modo concentración': 'Focus mode',
    'Deja solo una tarea en pantalla y trabaja sin distracciones.': 'Keep one task on screen and work without distractions.',
    'Elegir tarea →': 'Choose a task →',
    'REVISA TU PROGRESO': 'CHECK YOUR PROGRESS',
    'Promedios del periodo de cuatro meses y herramientas para planear.': 'Four-month term averages and planning tools.',
    'Sin calificaciones todavía': 'No grades yet',
    'Al finalizar una tarea, registra si aprobaste y tu nota.': 'When you finish a task, record whether you passed and your grade.',
    'Promedio del periodo': 'Term average',
    'escala de 0 a 100': 'scale of 0 to 100',
    'Calificaciones registradas': 'Grades recorded',
    'Mejora continua: revisa las actividades que aún no tienen nota y pide retroalimentación cuando la necesites.': 'Keep improving: review activities without grades and ask for feedback when you need it.',
    'Promedio por materia': 'Average by subject',
    'Calificaciones del periodo actual': 'Grades for the current term',
    'Calculadora de notas': 'Grade calculator',
    'Estima la calificación que necesitas en tu próxima actividad.': 'Estimate the grade you need on your next activity.',
    'Promedio actual': 'Current average',
    'Actividades calificadas': 'Graded activities',
    'Promedio objetivo': 'Target average',
    'Resultado': 'Result',
    'Completa los datos': 'Fill in the values',
    'Calcular nota necesaria': 'Calculate required grade',
    'Actividades evaluadas': 'Graded activities',
    'Periodo actual · incluye estado y nota': 'Current term · includes result and grade',
    'Finaliza una tarea con estado y nota para ver tu periodo.': 'Complete a task and record its result and grade to see your term.',
    'A TU MANERA': 'YOUR WAY',
    'Personaliza TaskPro y administra tus datos.': 'Customize TaskPro and manage your data.',
    'Mi perfil': 'My profile',
    'Nombre': 'First name',
    'Apellidos': 'Last name',
    'Tipo y número de documento': 'Document type and number',
    'Correo': 'Email',
    'Guardar perfil': 'Save profile',
    'Preferencias y accesibilidad': 'Preferences and accessibility',
    'Idioma': 'Language',
    'Tema': 'Theme',
    'Claro': 'Light',
    'Oscuro': 'Dark',
    'Tamaño de letra': 'Text size',
    'Normal': 'Normal',
    'Grande': 'Large',
    'Guardar preferencias': 'Save preferences',
    'Recuperación de cuenta': 'Account recovery',
    'Correo verificado. Puedes recuperar tu contraseña mediante un código enviado a esta dirección.': 'Email verified. You can recover your password with a code sent to this address.',
    'Verifica tu Gmail para proteger la recuperación de tu contraseña.': 'Verify your Gmail address to protect password recovery.',
    'Verificar correo': 'Verify email',
    'Se enviará un código a tu Gmail para proteger la recuperación por correo. Tus datos se guardan primero en este dispositivo y, con conexión, se sincronizan en tu cuenta.': 'A code will be sent to your Gmail to protect email recovery. Your data is saved on this device first and syncs to your account when connected.',
    '¿Olvidaste tu contraseña?': 'Forgot your password?',
    'Recupera tu cuenta': 'Recover your account',
    'Te enviaremos un código de 6 dígitos al Gmail verificado de tu cuenta.': 'We will send a 6-digit code to the verified Gmail address on your account.',
    'Enviar código': 'Send code',
    'Volver a iniciar sesión': 'Back to sign in',
    'Crea una contraseña nueva': 'Create a new password',
    'Ingresa el código enviado a tu correo. Vence en 10 minutos.': 'Enter the code sent to your email. It expires in 10 minutes.',
    'Código de 6 dígitos': '6-digit code',
    'Nueva contraseña': 'New password',
    '10 a 64 letras o números': '10 to 64 letters or numbers',
    'Confirma la contraseña': 'Confirm the password',
    'Restablecer contraseña': 'Reset password',
    'La contraseña debe tener entre 10 y 64 caracteres alfanuméricos.': 'The password must be 10 to 64 alphanumeric characters.',
    'SEGURIDAD DE LA CUENTA': 'ACCOUNT SECURITY',
    'Verifica tu correo': 'Verify your email',
    'Escribe el código de 6 dígitos enviado a tu Gmail. Vence en 10 minutos.': 'Enter the 6-digit code sent to your Gmail. It expires in 10 minutes.',
    'Código de verificación': 'Verification code',
    'Reenviar código': 'Resend code',
    'Puedes escribirlo seguido o con espacios; se agrupa automáticamente.': 'Type it continuously or with spaces; it is grouped automatically.',
    'El documento debe tener entre 5 y 15 números.': 'The document number must contain 5 to 15 digits.',
    'Ingresa tu número de documento.': 'Enter your document number.',
    'El celular debe tener exactamente 10 números.': 'Your phone number must contain exactly 10 digits.',
    'Seguridad y recordatorios': 'Security and reminders',
    'Activar avisos push': 'Enable push notifications',
    'Desactivar avisos push': 'Disable push notifications',
    'Contactar soporte': 'Contact support',
    'Copias y datos': 'Backups and data',
    '↓ Descargar copia': '↓ Download backup',
    '↑ Restaurar copia': '↑ Restore backup',
    'Recuperar': 'Restore',
    'Eliminar': 'Delete',
    'No hay elementos en la papelera.': 'The trash is empty.',
    'Ayuda y soporte': 'Help and support',
    'Abrir Taskbot ✦': 'Open Taskbot ✦',
    'Enviar correo de ayuda': 'Email support',
    'TU ESPACIO PERSONAL': 'YOUR PERSONAL SPACE',
    'Tu información y preferencias de estudio.': 'Your information and study preferences.',
    'Editar perfil': 'Edit profile',
    'Elegir de galería': 'Choose from gallery',
    'Tomar foto': 'Take a photo',
    'Estudiante TaskPro': 'TaskPro student',
    'Datos de cuenta': 'Account details',
    'Tipo de documento': 'Document type',
    'Número de documento': 'Document number',
    'Celular': 'Phone',
    'Edad': 'Age',
    'Tareas completadas': 'Completed tasks',
    'Ayuda y soporte': 'Help and support',
    'Atrás': 'Back',
    'PLANEA TU SIGUIENTE PASO': 'PLAN YOUR NEXT STEP',
    'Nueva tarea': 'New task',
    'Editar tarea': 'Edit task',
    'Nombre de la tarea': 'Task name',
    'Importancia': 'Priority',
    'Media': 'Medium',
    'Alta': 'High',
    'Baja': 'Low',
    'Fecha de entrega': 'Due date',
    'Tiempo estimado (min)': 'Estimated time (min)',
    'Archivo o foto': 'File or photo',
    'Recordatorios': 'Reminders',
    '24 horas antes': '24 hours before',
    '1 hora antes': '1 hour before',
    'Descripción': 'Description',
    'Cancelar': 'Cancel',
    'Guardar tarea': 'Save task',
    'TAREA COMPLETADA': 'TASK COMPLETED',
    'Registra el resultado': 'Record the result',
    '¿Aprobaste esta tarea?': 'Did you pass this task?',
    'Aprobó': 'Passed',
    'No aprobó': 'Did not pass',
    'Nota (opcional)': 'Grade (optional)',
    'Ahora no': 'Not now',
    'Guardar resultado': 'Save result',
    'Sin materia': 'No subject',
    'Estudio libre': 'Independent study',
    'General': 'General',
    'Importante': 'Important',
    'Sin contenido todavía.': 'No content yet.',
    'Volver a la vista anterior': 'Back to previous view',
    'Tarea completada': 'Task completed',
    'Tarea marcada como pendiente.': 'Task marked as pending.',
    'Promedio por materia': 'Average by subject',
    'Papelera (': 'Trash ('
    ,'Organiza tus tareas y alcanza tus metas.': 'Organize your tasks and reach your goals.'
    ,'TASKBOT · ASISTENTE DE VOZ': 'TASKBOT · VOICE ASSISTANT'
    ,'¿Qué necesitas resolver?': 'What can I help you with?'
    ,'Toca a Taskbot y pregúntale por voz. También puedes escribirle si lo prefieres.': 'Tap Taskbot to ask by voice, or type your question.'
    ,'Hablar con Taskbot': 'Talk to Taskbot'
    ,'Recuerda:': 'Remember:'
    ,'＋ Nota rápida': '＋ Quick note'
    ,'Resumen de estudio': 'Study overview'
    ,'Un logro a la vez': 'One achievement at a time'
    ,'Promedio actual': 'Current average'
    ,'Lo que viene': 'Coming up'
    ,'Tus próximas tareas, ordenadas por fecha': 'Your upcoming tasks, sorted by due date'
    ,'Ver todas →': 'View all →'
    ,'Todo despejado': 'All clear'
    ,'Agrega una tarea para empezar a planear.': 'Add a task to start planning.'
    ,'Tu semana': 'Your week'
    ,'Un vistazo de lunes a domingo': 'A look from Monday to Sunday'
    ,'Abrir calendario →': 'Open calendar →'
    ,'Un consejo amable': 'A little encouragement'
    ,'Notas importantes': 'Important notes'
    ,'Ideas para tener a mano': 'Ideas to keep close'
    ,'Ver notas →': 'View notes →'
    ,'Tus notas importantes aparecerán aquí.': 'Your important notes will appear here.'
    ,'Buscar: “': 'Search: “'
    ,'RESULTADOS': 'SEARCH RESULTS'
    ,'Tareas': 'Tasks'
    ,'No hay tareas que coincidan.': 'No matching tasks.'
    ,'No hay notas que coincidan.': 'No matching notes.'
    ,'MANTÉN EL RITMO': 'KEEP YOUR MOMENTUM'
    ,'Filtrar tareas': 'Filter tasks'
    ,'PLANEA CON CALMA': 'PLAN AHEAD'
    ,'Entregas y recordatorios en una vista mensual.': 'Due dates and reminders in a monthly view.'
    ,'Ver calendario →': 'View calendar →'
    ,'tarea pendiente': 'task due'
    ,'TUS IDEAS, SIEMPRE A MANO': 'YOUR IDEAS, ALWAYS AT HAND'
    ,'General': 'General'
    ,'Sin contenido todavía.': 'No content yet.'
    ,'Editar nota': 'Edit note'
    ,'Enviar nota a papelera': 'Move note to trash'
    ,'TUS MATERIALES': 'YOUR MATERIALS'
    ,'PDF, Office, texto e imágenes · máximo 8 MB por archivo.': 'PDF, Office, text, and images · 8 MB maximum per file.'
    ,'Sin materia': 'No subject'
    ,'Biblioteca': 'Library'
    ,'Descargar': 'Download'
    ,'Enviar archivo a papelera': 'Move file to trash'
    ,'Enviar a papelera': 'Move to trash'
    ,'CONCENTRACIÓN CON PAUSAS': 'FOCUS WITH BREAKS'
    ,'Estudia en bloques y registra tu avance por materia.': 'Study in blocks and track your progress by subject.'
    ,'◎ Enfocarme en una tarea': '◎ Focus on a task'
    ,'Guardar duración': 'Save duration'
    ,'Las sesiones completadas aparecerán aquí.': 'Completed sessions will appear here.'
    ,'Deja solo una tarea en pantalla y trabaja sin distracciones.': 'Keep one task on screen and work without distractions.'
    ,'Elegir tarea →': 'Choose a task →'
    ,'A TU MANERA': 'YOUR WAY'
    ,'Personaliza TaskPro y administra tus datos.': 'Customize TaskPro and manage your data.'
    ,'Tus tareas, notas, materias, calificaciones, prácticas, sesiones, adjuntos, Biblioteca, música, foto de perfil y preferencias se guardan primero aquí y se sincronizan con tu cuenta al conectarte. La verificación de correo permite recuperar el acceso; la contraseña se deriva con PBKDF2 y nunca se almacena en texto legible. No reutilices contraseñas de otros servicios.': 'Your tasks, notes, subjects, grades, placements, sessions, attachments, Library files, music, profile photo, and preferences are saved here first and sync to your account when online. Email verification enables account recovery; passwords are derived with PBKDF2 and never stored in readable form. Do not reuse passwords from other services.'
    ,'Los avisos push pueden llegar con TaskPro cerrada cuando el servidor esté configurado, este dispositivo tenga permiso y exista conexión a internet. Solo se sincronizan identificadores y horarios de entrega, no el contenido de las tareas.': 'Push notifications may arrive while TaskPro is closed when the server is configured, this device has permission, and it is online. Only identifiers and due times are synced, not task content.'
    ,'Exporta una copia de tus registros para guardarla. Importar agrega o actualiza elementos de esta cuenta.': 'Export a backup of your records. Importing adds or updates items for this account.'
    ,'Abrir Papelera': 'Open Trash'
    ,'Taskbot ofrece IA online para preguntas generales si das permiso; sus herramientas locales de estudio y ayuda siguen funcionando sin conexión. El dictado y la lectura en voz alta dependen de las funciones de tu navegador.': 'Taskbot offers online AI for general questions if you consent; its local study and help tools still work offline. Voice input and read-aloud depend on your browser.'
    ,'Crear una nota': 'Create a note'
    ,'TU ESPACIO PERSONAL': 'YOUR PERSONAL SPACE'
    ,'Tu información y preferencias de estudio.': 'Your information and study preferences.'
    ,'Editar perfil': 'Edit profile'
    ,'Elegir de galería': 'Choose from gallery'
    ,'Tomar foto': 'Take a photo'
    ,'Datos de cuenta': 'Account details'
    ,'Sin registrar': 'Not provided'
    ,'Menor de 18': 'Under 18'
    ,'Mayor de 18': 'Over 18'
    ,'Configuración': 'Settings'
    ,'¿Necesitas ayuda? Escríbenos y te orientaremos.': 'Need help? Email us and we will guide you.'
    ,'No tienes tareas pendientes': 'You have no pending tasks'
    ,'Agrega una actividad para iniciar una sesión de concentración.': 'Add a task to start a focus session.'
    ,'Crear tarea': 'Create task'
    ,'Volver': 'Back'
    ,'Un paso a la vez. Concéntrate en esta actividad.': 'One step at a time. Focus on this task.'
    ,'Marcar lista ✓': 'Mark complete ✓'
    ,'Salir del modo concentración': 'Exit focus mode'
    ,'CAPTURA UNA IDEA': 'CAPTURE AN IDEA'
    ,'Nueva nota': 'New note'
    ,'Título': 'Title'
    ,'Una idea para recordar': 'An idea to remember'
    ,'Opcional': 'Optional'
    ,'Nota': 'Note'
    ,'Escribe aquí...': 'Write here...'
    ,'Marcar como importante': 'Mark as important'
    ,'Guardar nota': 'Save note'
    ,'Enfocar tarea': 'Focus task'
    ,'Iniciar conversación por voz': 'Start voice conversation'
    ,'Detener conversación por voz': 'Stop voice conversation'
    ,'Iniciar conversación': 'Start conversation'
    ,'Escribe tu pregunta…': 'Type your question…'
    ,'Enviar pregunta': 'Send question'
    ,'Enviar esta pregunta y el contexto reciente a Groq (externo). Recordar selección': 'Send this question and recent context to Groq (external). Remember my choice'
    ,'IA online de Groq; puede tener límites. No incluyas datos privados y verifica datos importantes.': 'Groq online AI may have usage limits. Do not share private data and verify important facts.'
    ,'Privacidad': 'Privacy'
    ,'Taskbot, asistente de estudio': 'Taskbot, study assistant'
    ,'Tu asistente de estudio · aquí para ayudarte': 'Your study assistant · here to help'
    ,'Modo del asistente': 'Assistant mode'
    ,'Modo de ayuda': 'Help mode'
    ,'Ayuda': 'Help'
    ,'RESULTADOS': 'SEARCH RESULTS'
    ,'No hay elementos en la papelera.': 'The trash is empty.'
    ,'Tarea marcada como pendiente.': 'Task marked as pending.'
    ,'Resultado guardado.': 'Result saved.'
    ,'Se movió a la Papelera. Puedes recuperarlo desde esa sección.': 'Moved to Trash. You can restore it from that section.'
    ,'Idioma actualizado.': 'Language updated.'
    ,'Preferencia guardada.': 'Preference saved.'
    ,'Conectado · datos guardados localmente': 'Connected · saved locally'
    ,'Sin conexión · guardado local': 'Offline · saved locally'
    ,'Vencida': 'Overdue'
    ,'Sin entregar': 'Not submitted'
    ,'No aprobado': 'Did not pass'
    ,'No aprobó': 'Did not pass'
    ,'Aprobó': 'Passed'
    ,'Hoy es una nueva oportunidad.': 'Today is a new opportunity.'
    ,'Cada paso cuenta.': 'Every step counts.'
    ,'La constancia te acerca a tus metas.': 'Consistency brings you closer to your goals.'
    ,'Aprender también es avanzar.': 'Learning is progress, too.'
    ,'Confía en todo lo que estás construyendo.': 'Trust what you are building.'
    ,'Un pequeño avance sigue siendo un avance.': 'Small progress is still progress.'
    ,'RECUPERA LO QUE NECESITES': 'RECOVER WHAT YOU NEED'
    ,'Los elementos eliminados se conservan en la Papelera de este dispositivo; los registros compatibles también se sincronizan con tu cuenta.': 'Deleted items stay in this device’s Trash; supported records also sync to your account.'
    ,'Imprimir / PDF': 'Print / PDF'
    ,'escala de 0 a 100': 'scale of 0 to 100'
    ,'Ej. 75': 'e.g. 75'
    ,'Finaliza una tarea con estado y nota para ver tu periodo.': 'Complete a task and record its result and grade to see your term.'
    ,'Un consejo amable': 'A little encouragement'
    ,'Este es un buen momento para revisar tus notas o planear la próxima semana.': 'This is a good time to review your notes or plan the coming week.'
    ,'Un logro a la vez': 'One achievement at a time'
    ,'Ideas para tener a mano': 'Ideas to keep close'
    ,'Probar modo concentración →': 'Try focus mode →'
    ,'Mi espacio personal': 'My personal space'
    ,'Mi espacio': 'My space'
    ,'Navegación principal': 'Main navigation'
    ,'Buscar en TaskPro': 'Search TaskPro'
    ,'Abrir menú': 'Open menu'
    ,'Abrir perfil': 'Open profile'
    ,'Configuración de perfil': 'Profile settings'
    ,'Activar recordatorios': 'Enable reminders'
    ,'Notificaciones': 'Notifications'
    ,'TASKPRO · AVISOS': 'TASKPRO · NOTIFICATIONS'
    ,'Cerrar': 'Close'
    ,'Cerrar sesión': 'Sign out'
    ,'TaskPro · Tu progreso, a tu manera.': 'TaskPro · Your progress, your way.'
    ,'PLANEA CON CALMA': 'PLAN AHEAD'
    ,'RESULTADOS': 'SEARCH RESULTS'
    ,'Filtrar tareas': 'Filter tasks'
    ,'Mes anterior': 'Previous month'
    ,'Mes siguiente': 'Next month'
    ,'RECUERDA': 'REMEMBER'
    ,'Recupera los elementos eliminados desde esta sección.': 'Restore deleted items from this section.'
    ,'Eliminar permanentemente': 'Delete permanently'
    ,'Guardar resultado.': 'Save result.'
    ,'Sin evaluar': 'Not evaluated'
    ,'No hay calificaciones para este periodo.': 'There are no grades for this term.'
    ,'Reporte académico · TaskPro': 'Academic report · TaskPro'
    ,'Reporte TaskPro': 'TaskPro report'
    ,'Periodo actual · incluye estado y nota': 'Current term · includes result and grade'
    ,'Descanso largo': 'Long break'
    ,'Descanso': 'Break'
    ,'Pausar': 'Pause'
    ,'Pausar Pomodoro': 'Pause Pomodoro'
    ,'Iniciar Pomodoro': 'Start Pomodoro'
    ,'Descanso terminado. Puedes iniciar otro bloque.': 'Break is over. You can start another study block.'
    ,'¡Bloque completado! Toma un descanso.': 'Study block complete! Take a break.'
    ,'Abrir Papelera': 'Open Trash'
    ,'Enviar correo': 'Email support'
    ,'Taskbot está consultando la IA online…': 'Taskbot is checking online AI…'
    ,'Taskbot está preparando una respuesta…': 'Taskbot is preparing an answer…'
    ,'Taskbot está leyendo la respuesta…': 'Taskbot is reading the answer…'
    ,'No se pudo reproducir la respuesta en voz alta.': 'The answer could not be read aloud.'
    ,'La lectura en voz alta no está disponible en este navegador.': 'Read-aloud is not available in this browser.'
    ,'No pude conectar con la IA online. Revisa internet; las herramientas locales siguen disponibles.': 'I could not connect to online AI. Check your connection; local tools are still available.'
    ,'Este archivo no contiene una imagen válida.': 'This file does not contain a valid image.'
    ,'Tarea finalizada. Cuando conozcas la nota, puedes agregarla desde Notas y reportes.': 'Task completed. When you receive the grade, you can add it from Grades and reports.'
    ,'ORGANIZA TUS MATERIAS': 'ORGANIZE YOUR SUBJECTS'
    ,'Nombre de la materia': 'Subject name'
    ,'Instructor (opcional)': 'Instructor (optional)'
    ,'Escribe o elige uno existente': 'Type or choose an existing instructor'
    ,'Usar este mismo instructor en todas mis materias': 'Use this instructor for all my subjects'
    ,'Guardar materia': 'Save subject'
    ,'Editar materia': 'Edit subject'
    ,'REGISTRA UNA NOTA CUANDO LA SEPAS': 'ADD A GRADE WHEN YOU KNOW IT'
    ,'Agregar calificación': 'Add grade'
    ,'Tarea finalizada': 'Completed task'
    ,'Selecciona una tarea': 'Select a task'
    ,'Elige la actividad a la que corresponde esta nota.': 'Choose the activity this grade belongs to.'
    ,'Calificación (0 a 100)': 'Grade (0 to 100)'
    ,'Resultado (opcional)': 'Result (optional)'
    ,'Guardar calificación': 'Save grade'
    ,'Sin indicar': 'Not specified'
    ,'Sin asignar': 'Not assigned'
    ,'＋ Agregar materia': '＋ Add subject'
    ,'Crear o administrar materias →': 'Create or manage subjects →'
    ,'Escribe el nombre de la materia.': 'Enter the subject name.'
    ,'Escribe o elige un instructor para compartirlo.': 'Enter or choose an instructor to share.'
    ,'Ya existe una materia con ese nombre.': 'A subject with that name already exists.'
    ,'Materia actualizada.': 'Subject updated.'
    ,'Materia guardada.': 'Subject saved.'
    ,'Primero marca una tarea como finalizada; podrás agregar su nota cuando la conozcas.': 'First mark a task as completed; you can add its grade when you receive it.'
    ,'Selecciona una tarea que ya esté finalizada.': 'Select a task that has already been completed.'
    ,'La calificación debe estar entre 0 y 100.': 'The grade must be between 0 and 100.'
    ,'Calificación guardada y vinculada con la tarea.': 'Grade saved and linked to the task.'
    ,'Elige la materia al crear una tarea.': 'Choose a subject when creating a task.'
    ,'Nota actual:': 'Current grade:'
  }));
  const originalTextNodes = new WeakMap();
  const originalAttributes = new WeakMap();

  function localizedText(value) {
    if (app.user?.settings?.language !== 'en') return value;
    const text = value.trim();
    const dynamic = [
      [/^Hola, (.+)$/, 'Hello, $1'],
      [/^(\d+) tareas y (\d+) notas$/, '$1 tasks and $2 notes'],
      [/^(\d+) minutos registrados$/, '$1 minutes logged'],
      [/^(\d+) archivos$/, '$1 files'],
      [/^Papelera \((\d+)\)$/, 'Trash ($1)'],
      [/^Abrir Papelera \((\d+)\)$/, 'Open Trash ($1)'],
      [/^En (\d+) h$/, 'In $1 hr'],
      [/^Buscar: “(.+)”$/, 'Search: “$1”'],
      [/^(\d+) tareas$/, (_, count) => `${count} ${count === '1' ? 'task' : 'tasks'}`],
      [/^(\d+) tareas pendientes$/, (_, count) => `${count} ${count === '1' ? 'pending task' : 'pending tasks'}`],
      [/^(.+) · tarea pendiente$/, '$1 · pending task'],
      [/^(\d{4} · P\d+) · escala de 0 a 100$/, '$1 · scale of 0 to 100'],
      [/^No aprobó · (.+)$/, 'Did not pass · $1'],
      [/^Empieza por una tarea pequeña de tus (\d+) pendientes\. Completarla ayuda a tomar impulso\.$/, 'Start with one of your $1 pending tasks. Completing it helps build momentum.'],
      [/^Marcar (.+) como pendiente$/, 'Mark $1 as pending'],
      [/^Marcar (.+) como completada$/, 'Mark $1 as complete'],
      [/^Avance (\d+) por ciento$/, 'Progress $1 percent'],
      [/^(\d+) durante los próximos 7 días$/, '$1 in the next 7 days'],
      [/^(\d+) actividades finalizadas$/, (_, count) => `${count} ${count === '1' ? 'activity' : 'activities'} completed`]
    ];
    for (const [pattern, replacement] of dynamic) {
      if (pattern.test(text)) return text.replace(pattern, replacement);
    }
    return EN_TRANSLATIONS.get(text) || value;
  }

  function translateUi(root) {
    const english = app.user?.settings?.language === 'en';
    document.documentElement.lang = english ? 'en' : 'es';
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
      const source = originalTextNodes.get(node);
      const leading = source.match(/^\s*/)[0];
      const trailing = source.match(/\s*$/)[0];
      const content = source.slice(leading.length, source.length - trailing.length || undefined);
      node.nodeValue = content ? `${leading}${english ? localizedText(content) : content}${trailing}` : source;
    }
    for (const element of $$('[placeholder], [title], [aria-label]', root)) {
      for (const attribute of ['placeholder', 'title', 'aria-label']) {
        if (!element.hasAttribute(attribute)) continue;
        if (!originalAttributes.has(element)) originalAttributes.set(element, {});
        const originals = originalAttributes.get(element);
        if (!(attribute in originals)) originals[attribute] = element.getAttribute(attribute);
        const source = originals[attribute];
        element.setAttribute(attribute, english ? localizedText(source) : source);
      }
    }
  }

  const nowIso = () => new Date().toISOString();
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const dateFromKey = value => new Date(`${value}T12:00:00`);
  const dateLocale = () => app.user?.settings?.language === 'en' ? 'en-US' : 'es-CO';
  const newId = () => crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, character => {
      const random = crypto.getRandomValues(new Uint8Array(1))[0] % 16;
      return (character === 'x' ? random : (random & 0x3) | 0x8).toString(16);
    });
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const fmtDate = (value, options = { month: 'short', day: 'numeric' }) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(dateLocale(), options).format(date);
  };
  const fmtTime = value => {
    if (!value) return '';
    return new Intl.DateTimeFormat(dateLocale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
  };
  const fmtDue = value => value ? `${fmtDate(value)} · ${fmtTime(value)}` : 'Sin fecha';
  const toLocalInput = value => {
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  };
  const setStatus = message => {
    const marker = message.startsWith('● ') ? '● ' : '';
    $('#online-status').textContent = `${marker}${localizedText(message.slice(marker.length))}`;
  };
  let refreshTaskbotMascots = () => {};
  let positionTaskbotLauncher = () => {};

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 3);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('users')) db.createObjectStore('users', { keyPath: 'document' });
        if (!db.objectStoreNames.contains('records')) {
          const records = db.createObjectStore('records', { keyPath: 'id' });
          records.createIndex('userId', 'userId', { unique: false });
        }
        if (!db.objectStoreNames.contains('music')) {
          const music = db.createObjectStore('music', { keyPath: 'id' });
          music.createIndex('userId', 'userId', { unique: false });
        }
        if (!db.objectStoreNames.contains('cloudAssets')) {
          const assets = db.createObjectStore('cloudAssets', { keyPath: 'id' });
          assets.createIndex('userId', 'userId', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('No se pudo abrir la base local.'));
    });
  }

  function storeRequest(storeName, method, value) {
    return new Promise((resolve, reject) => {
      const transaction = app.db.transaction(storeName, method === 'get' || method === 'getAll' ? 'readonly' : 'readwrite');
      const store = transaction.objectStore(storeName);
      let request;
      if (method === 'getAllByUser') request = store.index('userId').getAll(value);
      else if (method === 'get') request = store.get(value);
      else if (method === 'getAll') request = store.getAll();
      else if (method === 'delete') request = store.delete(value);
      else request = store[method](value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Error al guardar datos en el dispositivo.'));
      transaction.onabort = () => reject(transaction.error || new Error('La transacción local fue cancelada.'));
    });
  }

  async function saveRecord(record) {
    record.updatedAt = nowIso();
    await storeRequest('records', 'put', record);
    const index = app.records.findIndex(item => item.id === record.id);
    if (index >= 0) app.records[index] = record;
    else app.records.unshift(record);
    scheduleCloudSync();
    return record;
  }

  async function refreshRecords() {
    app.records = (await storeRequest('records', 'getAllByUser', app.user.document)).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    const subjectsByName = new Map();
    app.records.filter(record => record.type === 'subject' && record.name).forEach(record => {
      subjectsByName.set(normalizeChatText(record.name.trim()), record);
    });
    for (const task of app.records.filter(record => record.type === 'task' && record.subject && !record.subjectId)) {
      const name = String(task.subject).trim();
      if (!name) continue;
      const key = normalizeChatText(name);
      let subject = subjectsByName.get(key);
      if (!subject) {
        subject = { id: newId(), type: 'subject', userId: app.user.document, name, instructor: '', createdAt: nowIso() };
        await saveRecord(subject);
        subjectsByName.set(key, subject);
      }
      task.subjectId = subject.id;
      await saveRecord(task);
    }
  }

  async function hashPassword(password, saltHex) {
    if (!crypto.subtle) throw new Error('Este navegador no ofrece almacenamiento criptográfico. Abre TaskPro desde localhost o una conexión HTTPS.');
    const salt = saltHex ? Uint8Array.from(saltHex.match(/.{2}/g), byte => parseInt(byte, 16)) : crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
    return { salt: [...salt].map(byte => byte.toString(16).padStart(2, '0')).join(''), hash: [...new Uint8Array(bits)].map(byte => byte.toString(16).padStart(2, '0')).join('') };
  }

  function saveLoginSession(doc, remember = true) {
    if (!remember) {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        sessionStorage.setItem(AUTH_STORAGE_KEY, doc);
        return false;
      } catch (error) {
        throw new Error(`No se pudo guardar la sesión en esta pestaña: ${error.message}`);
      }
    }
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, doc);
      return true;
    } catch (storageError) {
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, doc);
        return false;
      } catch (sessionError) {
        throw new Error(`No se pudo guardar la sesión: ${sessionError.message || storageError.message}`);
      }
    }
  }

  function updateAvatar(node, user) {
    if (!node) return;
    node.replaceChildren();
    if (user.profileImage) {
      const image = document.createElement('img');
      image.src = user.profileImage;
      image.alt = '';
      node.append(image);
      return;
    }
    node.textContent = (user.firstName || 'E').slice(0, 1).toUpperCase();
  }

  function initMascotGaze() {
    const directions = ['up-left', 'up', 'up-right', 'left', 'center', 'right', 'down-left', 'down', 'down-right'];
    const clockwise = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
    const reactions = ['blink', 'heart', 'sparkle', 'surprised', 'wink', 'bashful', 'sleepy', 'dizzy', 'delighted'];
    const payoffReactions = ['heart', 'sparkle', 'delighted'];
    const sectorSize = Math.PI * 2 / clockwise.length;
    const hysteresis = 0.12;
    const states = new WeakMap();
    const initialized = new WeakSet();
    let pointer = null;
    $$('.taskbot-mascot__frame').forEach(frame => {
      if (!frame.querySelector('.taskbot-avatar-art')) frame.innerHTML = taskbotAvatarArt();
    });
    $$('.assistant-drone-avatar').forEach(avatar => {
      if (!avatar.querySelector('.taskbot-avatar-art')) avatar.innerHTML = taskbotAvatarArt();
    });
    const mascots = () => $$('.assistant-drone-avatar, [data-taskbot-mascot]');
    const setCell = (layer, frames, name) => {
      if (!layer) return;
      const index = frames.indexOf(name);
      if (index < 0) return;
      layer.style.backgroundPosition = `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`;
    };
    const setDirection = (mascot, state, name) => {
      if (state.direction === name) return;
      setCell(mascot.querySelector('[data-mascot-directions]') || mascot, directions, name);
      state.direction = name;
    };
    const bindMascot = mascot => {
      if (!mascot.matches('[data-taskbot-mascot]') || initialized.has(mascot)) return;
      initialized.add(mascot);
      const frame = mascot.querySelector('[data-mascot-frame]');
      let boopCount = 0;
      let lastBoopAt = 0;
      let timers = [];
      let bounceTimer = 0;
      let suppressClickTimer = 0;
      let dragged = false;
      const showReaction = name => {
        const directionsLayer = mascot.querySelector('[data-mascot-directions]');
        const reactionsLayer = mascot.querySelector('[data-mascot-reactions]');
        if (!directionsLayer || !reactionsLayer) return;
        if (name) {
          setCell(reactionsLayer, reactions, name);
          directionsLayer.classList.remove('is-visible');
          reactionsLayer.classList.add('is-visible');
        } else {
          reactionsLayer.classList.remove('is-visible');
          directionsLayer.classList.add('is-visible');
        }
      };
      mascot.addEventListener('click', event => {
        if (dragged) {
          dragged = false;
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }
        timers.forEach(timer => window.clearTimeout(timer));
        timers = [];
        const now = Date.now();
        boopCount = now - lastBoopAt < 1600 ? boopCount + 1 : 1;
        lastBoopAt = now;
        if (boopCount >= 4) {
          boopCount = 0;
          showReaction('dizzy');
          timers.push(window.setTimeout(() => showReaction(null), 1100));
        } else {
          showReaction('blink');
          timers.push(window.setTimeout(() => showReaction(payoffReactions[(boopCount - 1) % payoffReactions.length]), 120));
          timers.push(window.setTimeout(() => showReaction(null), 560));
        }
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && frame) {
          window.clearTimeout(bounceTimer);
          frame.classList.remove('is-booping');
          void frame.offsetWidth;
          frame.classList.add('is-booping');
          bounceTimer = window.setTimeout(() => frame.classList.remove('is-booping'), 420);
        }
      });
      if (!mascot.hasAttribute('data-taskbot-floating')) return;

      let startLeft = 0;
      let startTop = 0;
      let dragState = null;
      const legacyPositionKey = 'taskpro.taskbot.position';
      const positionKey = () => `${legacyPositionKey}.${app.view}`;
      const preferredAnchorByView = {
        home: 'bottom-right',
        tasks: 'top-right',
        calendar: 'bottom-left',
        plan: 'top-left',
        notes: 'bottom-right',
        profile: 'top-right',
        subjects: 'bottom-left',
        instructors: 'top-left',
        practices: 'bottom-right',
        library: 'top-right',
        study: 'bottom-left',
        grades: 'top-left',
        settings: 'bottom-right',
        trash: 'top-right',
        help: 'bottom-left',
        share: 'top-left',
        'admin-records': 'bottom-right'
      };
      const clampPosition = (left, top) => {
        const bounds = mascot.getBoundingClientRect();
        return {
          left: Math.min(Math.max(8, left), Math.max(8, window.innerWidth - bounds.width - 8)),
          top: Math.min(Math.max(8, top), Math.max(8, window.innerHeight - bounds.height - 8))
        };
      };
      const placeAt = (left, top) => {
        const position = clampPosition(left, top);
        mascot.style.left = `${position.left}px`;
        mascot.style.top = `${position.top}px`;
        mascot.style.right = 'auto';
        mascot.style.bottom = 'auto';
      };
      const savePosition = () => {
        try {
          const bounds = mascot.getBoundingClientRect();
          localStorage.setItem(positionKey(), JSON.stringify({ left: bounds.left, top: bounds.top }));
        } catch (error) {
          console.warn('No se pudo guardar la posición de Taskbot.', error);
        }
      };
      const savedPosition = () => {
        try {
          const serialized = localStorage.getItem(positionKey())
            || (app.view === 'home' ? localStorage.getItem(legacyPositionKey) : null);
          const saved = JSON.parse(serialized || 'null');
          return saved && Number.isFinite(saved.left) && Number.isFinite(saved.top) ? saved : null;
        } catch (error) {
          console.warn('No se pudo restaurar la posición de Taskbot.', error);
          return null;
        }
      };
      const automaticPosition = () => {
        const bounds = mascot.getBoundingClientRect();
        const fallbackSize = window.innerWidth <= 600 ? 128 : 136;
        const width = bounds.width || fallbackSize;
        const height = bounds.height || fallbackSize;
        const gap = 12;
        const topbar = $('.topbar');
        const top = topbar && getComputedStyle(topbar).display !== 'none'
          ? Math.max(gap, topbar.getBoundingClientRect().bottom + gap)
          : gap;
        const mobileNav = $('.mobile-nav');
        const navBounds = mobileNav && getComputedStyle(mobileNav).display !== 'none'
          ? mobileNav.getBoundingClientRect()
          : null;
        const bottom = Math.max(top, (navBounds ? navBounds.top : window.innerHeight) - height - gap);
        const left = gap;
        const right = Math.max(left, window.innerWidth - width - gap);
        const candidates = [
          { anchor: 'top-left', left, top },
          { anchor: 'top-right', left: right, top },
          { anchor: 'bottom-left', left, top: bottom },
          { anchor: 'bottom-right', left: right, top: bottom }
        ];
        const obstacles = $$('#content .page-heading, #content .welcome-row, #content .panel-heading, #content .task-row, #content .calendar-grid, #content .calendar-week, #content .note-card, #content .subject-card, #content button, #content a, #content input, #content select, #content textarea');
        const preferred = preferredAnchorByView[app.view] || 'bottom-right';
        const scored = candidates.map(candidate => {
          const candidateRight = candidate.left + width;
          const candidateBottom = candidate.top + height;
          const score = obstacles.reduce((total, obstacle) => {
            const obstacleBounds = obstacle.getBoundingClientRect();
            if (!obstacleBounds.width || !obstacleBounds.height || getComputedStyle(obstacle).visibility === 'hidden') return total;
            const overlapWidth = Math.max(0, Math.min(candidateRight, obstacleBounds.right) - Math.max(candidate.left, obstacleBounds.left));
            const overlapHeight = Math.max(0, Math.min(candidateBottom, obstacleBounds.bottom) - Math.max(candidate.top, obstacleBounds.top));
            const weight = obstacle.matches('button, a, input, select, textarea') ? 3 : 1;
            return total + overlapWidth * overlapHeight * weight;
          }, 0);
          return { ...candidate, score, preference: candidate.anchor === preferred ? 0 : 1 };
        });
        scored.sort((first, second) => first.score - second.score || first.preference - second.preference);
        return scored[0];
      };
      positionTaskbotLauncher = () => {
        if (dragState) return;
        const saved = savedPosition();
        if (saved) {
          placeAt(saved.left, saved.top);
          const bounds = mascot.getBoundingClientRect();
          if (bounds.left !== saved.left || bounds.top !== saved.top) savePosition();
          return;
        }
        const target = automaticPosition();
        placeAt(target.left, target.top);
      };
      positionTaskbotLauncher();
      mascot.addEventListener('pointerdown', event => {
        if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const bounds = mascot.getBoundingClientRect();
        startLeft = bounds.left;
        startTop = bounds.top;
        dragState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
        mascot.setPointerCapture(event.pointerId);
        mascot.classList.add('is-dragging');
        event.preventDefault();
      });
      mascot.addEventListener('pointermove', event => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        const deltaX = event.clientX - dragState.startX;
        const deltaY = event.clientY - dragState.startY;
        if (!dragState.moved && Math.hypot(deltaX, deltaY) < 5) return;
        dragState.moved = true;
        placeAt(startLeft + deltaX, startTop + deltaY);
      });
      const finishDrag = event => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        dragged = dragState.moved;
        dragState = null;
        mascot.classList.remove('is-dragging');
        if (!dragged) return;
        savePosition();
        window.clearTimeout(suppressClickTimer);
        suppressClickTimer = window.setTimeout(() => { dragged = false; }, 250);
      };
      mascot.addEventListener('pointerup', finishDrag);
      mascot.addEventListener('pointercancel', finishDrag);
      window.addEventListener('resize', () => {
        positionTaskbotLauncher();
      });
      mascot.addEventListener('keydown', event => {
        const movement = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[event.key];
        if (!movement) return;
        const bounds = mascot.getBoundingClientRect();
        placeAt(bounds.left + movement[0], bounds.top + movement[1]);
        savePosition();
        event.preventDefault();
      });
    };
    const aim = mascot => {
      if (!pointer) return;
      const bounds = mascot.getBoundingClientRect();
      if (pointer.x >= bounds.left && pointer.x <= bounds.right && pointer.y >= bounds.top && pointer.y <= bounds.bottom) return;
      const dx = pointer.x - (bounds.left + bounds.width / 2);
      const dy = pointer.y - (bounds.top + bounds.height / 2);
      const state = states.get(mascot) || { sector: -1, direction: 'center' };
      if (Math.hypot(dx, dy) < 70) {
        state.sector = -1;
        setDirection(mascot, state, 'center');
        states.set(mascot, state);
        return;
      }
      const angle = Math.atan2(dy, dx);
      const heldAngle = state.sector * sectorSize;
      const difference = Math.atan2(Math.sin(angle - heldAngle), Math.cos(angle - heldAngle));
      if (state.sector !== -1 && Math.abs(difference) < sectorSize / 2 + hysteresis) return;
      state.sector = (Math.round(angle / sectorSize) + clockwise.length) % clockwise.length;
      setDirection(mascot, state, clockwise[state.sector]);
      states.set(mascot, state);
    };
    refreshTaskbotMascots = () => mascots().forEach(bindMascot);
    const updatePointer = event => {
      pointer = { x: event.clientX, y: event.clientY };
      mascots().forEach(mascot => {
        bindMascot(mascot);
        aim(mascot);
      });
    };
    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerdown', updatePointer, { passive: true });
    window.addEventListener('scroll', () => mascots().forEach(mascot => { bindMascot(mascot); aim(mascot); }), { passive: true });
    refreshTaskbotMascots();
  }

  function clearLoginSession() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
      throw new Error(`No se pudo borrar completamente la sesión guardada: ${error.message}`);
    }
  }

  function showAuthMessage(text, success = false) {
    const box = $('#auth-message');
    box.textContent = text;
    box.classList.remove('hidden', 'success', 'pending');
    if (success) box.classList.add('success');
  }

  function showAuthPending(text) {
    const box = $('#auth-message');
    box.textContent = text;
    box.classList.remove('hidden', 'success');
    box.classList.add('pending');
  }

  function setAuthFieldError(input, message) {
    const error = input.parentElement.querySelector('.field-error');
    if (error) error.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function formatDocumentInput(input, showEmptyError = false) {
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
    const digits = raw.replace(/\D/g, '').slice(0, 15);
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    input.value = formatted;
    if (document.activeElement === input) {
      let nextCaret = 0;
      let digitCount = 0;
      while (nextCaret < formatted.length && digitCount < digitsBeforeCaret) {
        if (/\d/.test(formatted[nextCaret])) digitCount += 1;
        nextCaret += 1;
      }
      input.setSelectionRange(nextCaret, nextCaret);
    }

    const valid = digits.length >= 5 && digits.length <= 15;
    const message = digits.length
      ? valid ? '' : 'El documento debe tener entre 5 y 15 números.'
      : showEmptyError ? 'Ingresa tu número de documento.' : '';
    input.setCustomValidity(digits.length && !valid ? 'El documento debe tener entre 5 y 15 números.' : '');
    setAuthFieldError(input, message);
  }

  function formatPhoneInput(input, showEmptyError = false) {
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
    const digits = raw.replace(/\D/g, '').slice(0, 10);
    input.value = digits;
    if (document.activeElement === input) {
      const nextCaret = Math.min(digitsBeforeCaret, digits.length);
      input.setSelectionRange(nextCaret, nextCaret);
    }

    const valid = digits.length === 10;
    const message = valid
      ? ''
      : digits.length || showEmptyError
        ? 'El celular debe tener exactamente 10 números.'
        : '';
    input.setCustomValidity(digits.length && !valid ? 'El celular debe tener exactamente 10 números.' : '');
    setAuthFieldError(input, message);
  }

  function handleDocumentKeydown(event) {
    const input = event.currentTarget;
    const start = input.selectionStart;
    if (start === null || start !== input.selectionEnd) return;
    const separatorIndex = event.key === 'Backspace' ? start - 1 : event.key === 'Delete' ? start : -1;
    if (separatorIndex < 0 || input.value[separatorIndex] !== '.') return;

    const digitIndex = event.key === 'Backspace' ? separatorIndex - 1 : separatorIndex + 1;
    if (digitIndex < 0 || !/\d/.test(input.value[digitIndex] || '')) return;
    event.preventDefault();
    input.value = input.value.slice(0, digitIndex) + input.value.slice(digitIndex + 1);
    input.setSelectionRange(digitIndex, digitIndex);
    formatDocumentInput(input);
  }

  function normalizeDocument(value) {
    return String(value).replace(/\D/g, '');
  }

  async function authRequest(action, payload = {}, token = '') {
    let response;
    try {
      response = await fetch('./api/auth.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        cache: 'no-store',
        body: JSON.stringify({ action, ...payload })
      });
    } catch {
      throw new AuthApiError('No se pudo contactar el servicio de cuentas.', 0, 'unavailable');
    }
    let result;
    try {
      result = await response.json();
    } catch {
      throw new AuthApiError('El servicio de cuentas no está disponible en este momento.', response.status, 'unavailable');
    }
    if (!response.ok) {
      throw new AuthApiError(result.error || 'No se pudo completar la operación de cuenta.', response.status, result.code || 'request_failed');
    }
    return result;
  }

  function currentAdminToken() {
    return app.adminSessionToken || (app.user?.role === 'admin' ? app.user.syncToken : '') || '';
  }

  async function adminRequest(action, token = currentAdminToken(), payload = {}) {
    let response;
    try {
      response = await fetch('./api/auth.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        cache: 'no-store',
        body: JSON.stringify({ action, ...payload })
      });
    } catch {
      throw new AuthApiError('No se pudo contactar el servicio administrativo.', 0, 'unavailable');
    }

    let result;
    try {
      result = await response.json();
    } catch {
      throw new AuthApiError('El servicio administrativo no devolvió una respuesta válida.', response.status, 'unavailable');
    }
    if (!response.ok) {
      throw new AuthApiError(result.error || 'No se pudo completar la operación administrativa.', response.status, result.code || 'request_failed');
    }
    return result;
  }

  async function adminLogin(document, password, pin, remember = true) {
    if (!/^[0-9]{5,15}$/.test(document)) return showAuthMessage('El documento debe tener entre 5 y 15 números.');
    if (!/^[A-Za-z0-9]{10,64}$/.test(password)) return showAuthMessage('La contraseña debe tener entre 10 y 64 caracteres alfanuméricos.');
    if (!/^[0-9]{4}$/.test(pin)) return showAuthMessage('El número de administrador debe tener exactamente cuatro dígitos.');
    const result = await authRequest('admin-login', { document, password, pin });
    const account = result.account;
    if (result.role !== 'admin' || !account || account.role !== 'admin'
      || typeof account.document !== 'string' || !/^[0-9]{5,15}$/.test(account.document)
      || typeof result.sessionToken !== 'string' || !/^[a-f0-9]{64}$/i.test(result.sessionToken)) {
      throw new AuthApiError('El servidor no entregó una sesión administrativa válida.', 502, 'invalid_admin_session');
    }
    const localUser = await storeRequest('users', 'get', account.document);
    const localCredentials = localUser?.salt ? await hashPassword(password, localUser.salt) : null;
    app.user = {
      ...localUser,
      ...account,
      syncToken: result.sessionToken,
      passwordHash: localCredentials?.hash || localUser?.passwordHash,
      requiresOnlineLogin: false,
      profileImage: localUser?.profileImage,
      profileImageUpdatedAt: localUser?.profileImageUpdatedAt,
      profileImageDeleted: localUser?.profileImageDeleted,
      visualSettingsUpdatedAt: localUser?.visualSettingsUpdatedAt,
      backgroundImageUpdatedAt: localUser?.backgroundImageUpdatedAt,
      backgroundImageDeleted: localUser?.backgroundImageDeleted,
      settings: { ...(localUser?.settings || {}), ...(account.settings || {}) }
    };
    app.adminSessionToken = result.sessionToken;
    try {
      await storeRequest('users', 'put', app.user);
      const remembered = saveLoginSession(account.document, remember);
      app.view = 'profile';
      app.viewHistory = [];
      app.records = [];
      app.musicTracks = [];
      app.pushReady = false;
      $('#login-form').reset();
      await enterWorkspace();
      if (!remembered) toast('La sesión solo se conservará mientras esta pestaña permanezca abierta.');
    } catch (error) {
      app.user = null;
      app.adminSessionToken = '';
      try {
        clearLoginSession();
      } catch (cleanupError) {
        console.error('TaskPro could not clear a failed administrator login.', cleanupError);
      }
      try {
        await adminRequest('admin-logout', result.sessionToken);
      } catch (logoutError) {
        console.error('TaskPro could not revoke an administrator session after startup failed.', logoutError);
      }
      throw error;
    }
  }

  async function loadAdminRegistrations(page = 1, query = app.adminRecordsQuery) {
    if (app.user?.role !== 'admin' || !currentAdminToken()) {
      throw new AuthApiError('Solo el administrador puede consultar los registros.', 403, 'admin_required');
    }
    const sessionToken = currentAdminToken();
    const requestId = ++app.adminRecordsRequestId;
    app.adminRecordsLoading = true;
    app.adminRecordsPage = page;
    app.adminRecordsQuery = String(query || '').trim();
    if (app.view === 'admin-records') render();
    try {
      const result = await adminRequest('admin-registrations', sessionToken, {
        page: app.adminRecordsPage,
        query: app.adminRecordsQuery
      });
      if (app.adminRecordsRequestId !== requestId || currentAdminToken() !== sessionToken || app.user?.role !== 'admin') return;
      if (!Array.isArray(result.registrations) || !Number.isInteger(result.total)
        || !Number.isInteger(result.page) || !Number.isInteger(result.pageSize)) {
        throw new AuthApiError('El servidor devolvió una lista de registros no válida.', 502, 'invalid_admin_records');
      }
      app.adminRecords = result.registrations;
      app.adminRecordsTotal = result.total;
      app.adminRecordsPage = result.page;
    } finally {
      if (app.adminRecordsRequestId === requestId) {
        app.adminRecordsLoading = false;
        if (app.view === 'admin-records' && app.user?.role === 'admin') render();
      }
    }
  }

  async function authSyncRequest(payload, token) {
    let response;
    try {
      response = await fetch('./api/auth.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        cache: 'no-store',
        body: JSON.stringify({ action: 'sync-records', ...payload })
      });
    } catch {
      throw new AuthApiError('No se pudo contactar el servicio de sincronización.', 0, 'unavailable');
    }
    let result;
    try {
      result = await response.json();
    } catch {
      throw new AuthApiError('El servicio de sincronización no está disponible.', response.status, 'unavailable');
    }
    if (!response.ok) {
      throw new AuthApiError(result.error || 'No se pudieron sincronizar tus datos.', response.status, result.code || 'request_failed');
    }
    return result;
  }

  function updateSyncStatus() {
    if (app.syncState === 'syncing') {
      setStatus('● Sincronizando tus datos...');
      return;
    }
    if (app.syncState === 'conflict') {
      setStatus('● Cambios simultáneos: se conservó una copia de cada cambio.');
      return;
    }
    if (app.syncState === 'error') {
      setStatus('● Sincronización pendiente · tus cambios siguen guardados en este dispositivo.');
      return;
    }
    if (app.user?.syncToken && app.syncState === 'synced') {
      setStatus('● Sincronizado entre tus dispositivos');
      return;
    }
    setStatus(navigator.onLine ? '● Guardado en este dispositivo' : '● Sin conexión · guardado local');
  }

  function scheduleCloudSync() {
    if (!app.user?.syncToken || !navigator.onLine) return;
    if (app.syncing) {
      app.syncRequested = true;
      return;
    }
    window.clearTimeout(app.syncTimer);
    app.syncTimer = window.setTimeout(() => {
      syncRemoteRecords().catch(error => {
        console.error('TaskPro no pudo sincronizar los registros.', error);
        app.syncState = 'error';
        updateSyncStatus();
      });
    }, 900);
  }

  function startCloudSyncPolling() {
    if (app.syncPollTimer || !app.user?.syncToken) return;
    app.syncPollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine && app.user?.syncToken) {
        syncRemoteRecords();
      }
    }, 30000);
  }

  function cloudRecord(record) {
    const copy = { ...record, syncVersion: Number(record.syncVersion) || 0 };
    if (copy.type === 'task') copy.attachments = [];
    return copy;
  }

  function makeSyncBatches(records) {
    const batches = [];
    let batch = [];
    const byteLength = value => new TextEncoder().encode(JSON.stringify(value)).length;
    for (const record of records) {
      const candidate = cloudRecord(record);
      const next = [...batch, candidate];
      if (batch.length && (next.length > 40 || byteLength(next) > 180000)) {
        batches.push(batch);
        batch = [candidate];
      } else {
        batch = next;
      }
      if (byteLength(batch) > 200000) {
        throw new Error('Un registro supera el tamaño permitido para sincronizar.');
      }
    }
    if (batch.length) batches.push(batch);
    return batches;
  }

  function cloudAssetKey(userId, kind, id) {
    return `${userId}:${kind}:${id}`;
  }

  async function saveCloudAssetState(user, asset, remote, sha256 = '') {
    const remoteSize = Number(remote.size);
    const state = {
      id: cloudAssetKey(user.document, asset.kind, asset.id),
      userId: user.document,
      kind: asset.kind,
      assetId: asset.id,
      sha256: remote.purged ? '' : (remote.sha256 || sha256),
      updatedAt: remote.updatedAt || asset.updatedAt,
      version: Number(remote.version) || 0,
      size: Number.isFinite(remoteSize) ? remoteSize : Number(asset.size || asset.blob?.size || 0),
      deleted: Boolean(remote.deleted),
      purged: Boolean(remote.purged),
      pendingDelete: false
    };
    await storeRequest('cloudAssets', 'put', state);
    return state;
  }

  async function queueCloudAssetPurge(user, kind, id, updatedAt = nowIso()) {
    await storeRequest('cloudAssets', 'put', {
      id: cloudAssetKey(user.document, kind, id),
      userId: user.document,
      kind,
      assetId: id,
      updatedAt,
      deleted: true,
      purged: true,
      pendingDelete: true
    });
  }

  function dataUrlToBlob(dataUrl) {
    const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(dataUrl || '');
    if (!match) throw new Error('No se pudo validar el archivo de imagen guardado.');
    return base64ToBlob(match[2], match[1]);
  }

  async function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('No se pudo preparar la imagen sincronizada.'));
      reader.onerror = () => reject(reader.error || new Error('No se pudo leer la imagen sincronizada.'));
      reader.readAsDataURL(blob);
    });
  }

  async function hashCloudAsset(blob) {
    if (!crypto.subtle) throw new Error('La sincronización de archivos requiere una conexión HTTPS segura.');
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async function authAssetRequest(payload, token) {
    let response;
    try {
      response = await fetch('./api/assets.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        cache: 'no-store',
        body: JSON.stringify(payload)
      });
    } catch {
      throw new AuthApiError('No se pudo contactar el almacenamiento sincronizado.', 0, 'unavailable');
    }
    let result;
    try {
      result = await response.json();
    } catch {
      throw new AuthApiError('El almacenamiento sincronizado no está disponible.', response.status, 'unavailable');
    }
    if (!response.ok) {
      throw new AuthApiError(result.error || 'No se pudieron sincronizar tus archivos.', response.status, result.code || 'request_failed');
    }
    return result;
  }

  function cloudPreferenceSettings(settings = {}) {
    const keys = [
      'language', 'theme', 'textSize', 'largeText', 'fontFamily', 'backgroundColor',
      'spotifyUrl', 'youtubeUrl', 'hideHomeTaskbotCard', 'sidebarCollapsed'
    ];
    return Object.fromEntries(keys
      .filter(key => settings[key] !== undefined)
      .map(key => [key, settings[key]]));
  }

  function cloudAssetMetadataEqual(first, second) {
    const normalize = value => {
      if (Array.isArray(value)) return value.map(normalize);
      if (value && typeof value === 'object') {
        return Object.fromEntries(Object.keys(value).sort().map(key => [key, normalize(value[key])]));
      }
      return value;
    };
    return JSON.stringify(normalize(first)) === JSON.stringify(normalize(second));
  }

  async function localCloudAssets(user) {
    const assets = new Map();
    const states = await storeRequest('cloudAssets', 'getAllByUser', user.document);
    const stateByKey = new Map(states.map(state => [state.id, state]));
    const add = asset => {
      asset.updatedAt = asset.updatedAt || asset.metadata?.updatedAt || asset.metadata?.createdAt || '';
      asset.state = stateByKey.get(cloudAssetKey(user.document, asset.kind, asset.id));
      const cachedHash = asset.state?.updatedAt === asset.updatedAt
        && Number(asset.state.size || asset.blob?.size || 0) === Number(asset.blob?.size || 0)
        ? asset.state.sha256
        : '';
      asset.sha256 = cachedHash || '';
      assets.set(cloudAssetKey(user.document, asset.kind, asset.id), asset);
    };

    for (const record of app.records) {
      if (record.type === 'file') {
        add({
          id: record.id,
          kind: 'library',
          blob: record.blob,
          size: Number(record.size || record.blob?.size || 0),
          updatedAt: record.updatedAt || record.createdAt || '',
          deleted: Boolean(record.deleted),
          purged: false,
          metadata: {
            name: record.name,
            mimeType: record.mimeType || record.blob?.type || 'application/octet-stream',
            subject: record.subject || '',
            createdAt: record.createdAt || ''
          },
          record
        });
      }
      if (record.type === 'task' && Array.isArray(record.attachments)) {
        for (const attachment of record.attachments) {
          add({
            id: attachment.id,
            kind: 'attachment',
            blob: attachment.blob,
            size: Number(attachment.size || attachment.blob?.size || 0),
            updatedAt: attachment.updatedAt || attachment.createdAt || record.updatedAt || '',
            deleted: false,
            purged: false,
            metadata: {
              name: attachment.name,
              mimeType: attachment.mimeType || attachment.type || 'application/octet-stream',
              type: attachment.type || attachment.mimeType || '',
              taskId: record.id,
              createdAt: attachment.createdAt || ''
            },
            record: attachment,
            taskId: record.id
          });
        }
      }
    }

    for (const track of app.musicTracks) {
      add({
        id: track.id,
        kind: 'music',
        blob: track.blob,
        size: Number(track.size || track.blob?.size || 0),
        updatedAt: track.updatedAt || track.createdAt || '',
        deleted: false,
        purged: false,
        metadata: {
          name: track.name,
          mimeType: track.type || track.blob?.type || 'audio/mpeg',
          type: track.type || track.blob?.type || 'audio/mpeg',
          createdAt: track.createdAt || ''
        },
        record: track
      });
    }

    if (typeof user.profileImage === 'string' && user.profileImage.startsWith('data:image/')) {
      const blob = dataUrlToBlob(user.profileImage);
      add({
        id: 'profile-image',
        kind: 'profile',
        blob,
        size: blob.size,
        updatedAt: user.profileImageUpdatedAt || '',
        deleted: false,
        purged: false,
        metadata: { name: 'profile-image', mimeType: blob.type }
      });
    } else if (user.profileImageDeleted && user.profileImageUpdatedAt) {
      add({
        id: 'profile-image', kind: 'profile', updatedAt: user.profileImageUpdatedAt,
        deleted: true, purged: true, metadata: { name: 'profile-image', mimeType: 'image/webp' }
      });
    }

    const backgroundImage = user.settings?.backgroundImage;
    if (typeof backgroundImage === 'string' && backgroundImage.startsWith('data:image/')) {
      const blob = dataUrlToBlob(backgroundImage);
      add({
        id: 'background-image',
        kind: 'background',
        blob,
        size: blob.size,
        updatedAt: user.backgroundImageUpdatedAt || '',
        deleted: false,
        purged: false,
        metadata: { name: 'background-image', mimeType: blob.type }
      });
    } else if (user.backgroundImageDeleted && user.backgroundImageUpdatedAt) {
      add({
        id: 'background-image', kind: 'background', updatedAt: user.backgroundImageUpdatedAt,
        deleted: true, purged: true, metadata: { name: 'background-image', mimeType: 'image/png' }
      });
    }

    add({
      id: 'visual-preferences',
      kind: 'preferences',
      updatedAt: user.visualSettingsUpdatedAt || '',
      deleted: false,
      purged: false,
      metadata: { settings: cloudPreferenceSettings(user.settings) }
    });

    for (const state of states) {
      if (state.pendingDelete && !assets.has(state.id)) {
        assets.set(state.id, {
          id: state.assetId,
          kind: state.kind,
          updatedAt: state.updatedAt || nowIso(),
          deleted: true,
          purged: true,
          pendingDelete: true,
          metadata: {}
        });
      }
    }
    return assets;
  }

  async function listRemoteCloudAssets(user, token) {
    const assets = [];
    let cursor = '';
    do {
      if (app.user !== user) return [];
      const result = await authAssetRequest({ action: 'list', cursor }, token);
      assets.push(...(result.assets || []));
      cursor = result.nextCursor || '';
    } while (cursor);
    return assets;
  }

  async function downloadCloudAsset(asset, token) {
    const parts = [];
    let offset = 0;
    while (offset < asset.size) {
      const result = await authAssetRequest({ action: 'download', id: asset.id, offset }, token);
      const part = base64ToBlob(result.data, asset.metadata?.mimeType || 'application/octet-stream');
      if (!part.size || result.nextOffset <= offset || result.nextOffset > asset.size) {
        throw new Error('La descarga del archivo sincronizado quedó incompleta.');
      }
      parts.push(part);
      offset = result.nextOffset;
    }
    const blob = new Blob(parts, { type: asset.metadata?.mimeType || 'application/octet-stream' });
    if (blob.size !== asset.size || await hashCloudAsset(blob) !== asset.sha256) {
      throw new Error('El archivo sincronizado no superó la verificación de integridad.');
    }
    return blob;
  }

  async function applyRemoteCloudAsset(user, asset, token) {
    if (app.user !== user) return false;
    const blob = !asset.purged && asset.kind !== 'preferences' && asset.size > 0
      ? await downloadCloudAsset(asset, token)
      : null;
    if (app.user !== user) return false;

    if (asset.kind === 'library') {
      if (asset.purged) {
        await storeRequest('records', 'delete', asset.id);
        app.records = app.records.filter(record => record.id !== asset.id);
      } else {
        const record = {
          ...asset.metadata,
          id: asset.id,
          type: 'file',
          userId: user.document,
          size: asset.size,
          blob,
          deleted: Boolean(asset.deleted),
          updatedAt: asset.updatedAt
        };
        await storeRequest('records', 'put', record);
        replaceCachedRecord(record);
      }
    } else if (asset.kind === 'attachment') {
      const task = app.records.find(record => record.type === 'task' && record.id === asset.metadata.taskId);
      if (task) {
        const attachments = Array.isArray(task.attachments) ? task.attachments.filter(file => file.id !== asset.id) : [];
        if (!asset.purged) {
          attachments.push({
            ...asset.metadata,
            id: asset.id,
            type: asset.metadata.type || asset.metadata.mimeType,
            size: asset.size,
            blob,
            updatedAt: asset.updatedAt
          });
        }
        task.attachments = attachments;
        await storeRequest('records', 'put', task);
        replaceCachedRecord(task);
      }
    } else if (asset.kind === 'music') {
      if (asset.purged) {
        await storeRequest('music', 'delete', asset.id);
        app.musicTracks = app.musicTracks.filter(track => track.id !== asset.id);
        if (app.currentMusicId === asset.id) {
          $('#study-audio')?.pause();
          $('#study-audio')?.removeAttribute('src');
          app.currentMusicId = '';
        }
      } else {
        const track = {
          id: asset.id,
          userId: user.document,
          name: asset.metadata.name,
          type: asset.metadata.type || asset.metadata.mimeType,
          size: asset.size,
          blob,
          createdAt: asset.metadata.createdAt || asset.updatedAt,
          updatedAt: asset.updatedAt
        };
        await storeRequest('music', 'put', track);
        app.musicTracks = app.musicTracks.filter(item => item.id !== asset.id);
        app.musicTracks.push(track);
      }
    } else if (asset.kind === 'profile') {
      user.profileImage = asset.purged || asset.deleted ? '' : await blobToDataUrl(blob);
      user.profileImageDeleted = Boolean(asset.purged || asset.deleted);
      user.profileImageUpdatedAt = asset.updatedAt;
      await storeRequest('users', 'put', user);
      updateAvatar($('#top-avatar'), user);
    } else if (asset.kind === 'background') {
      user.settings = {
        ...(user.settings || {}),
        backgroundImage: asset.purged || asset.deleted ? '' : await blobToDataUrl(blob)
      };
      user.backgroundImageDeleted = Boolean(asset.purged || asset.deleted);
      user.backgroundImageUpdatedAt = asset.updatedAt;
      await storeRequest('users', 'put', user);
    } else if (asset.kind === 'preferences') {
      user.settings = {
        ...(user.settings || {}),
        ...(asset.metadata.settings || {})
      };
      user.visualSettingsUpdatedAt = asset.updatedAt;
      await storeRequest('users', 'put', user);
    }
    await saveCloudAssetState(user, asset, asset, asset.sha256);
    return true;
  }

  async function uploadCloudAsset(user, asset, token) {
    if (asset.kind === 'preferences') {
      const result = await authAssetRequest({
        action: 'save-preferences',
        updatedAt: asset.updatedAt || nowIso(),
        metadata: asset.metadata
      }, token);
      if (result.status === 'remote-wins') {
        await applyRemoteCloudAsset(user, result.asset, token);
        return false;
      }
      await rememberCloudAssetTime(user, asset, result.asset);
      await saveCloudAssetState(user, asset, result.asset || {
        updatedAt: asset.updatedAt,
        version: 1
      });
      return true;
    }

    if (!asset.blob || !(asset.blob instanceof Blob)) {
      throw new Error(`No se encontró el archivo local ${asset.metadata?.name || asset.id} para sincronizar.`);
    }
    const sha256 = asset.sha256 || await hashCloudAsset(asset.blob);
    const begin = await authAssetRequest({
      action: 'begin',
      id: asset.id,
      kind: asset.kind,
      metadata: asset.metadata,
      updatedAt: asset.updatedAt || nowIso(),
      size: asset.blob.size,
      sha256,
      deleted: Boolean(asset.deleted)
    }, token);
    if (begin.status === 'remote-wins' || begin.status === 'purged') {
      await applyRemoteCloudAsset(user, begin.asset, token);
      return false;
    }
    if (begin.status === 'unchanged') {
      await rememberCloudAssetTime(user, asset, begin.asset);
      await saveCloudAssetState(user, asset, begin.asset, sha256);
      return true;
    }
    if (begin.status !== 'upload' || !/^[a-f0-9]{32}$/.test(begin.uploadToken || '')) {
      throw new Error('El servidor no pudo iniciar la carga segura del archivo.');
    }

    let offset = Number(begin.offset) || 0;
    while (offset < asset.blob.size) {
      if (app.user !== user) return false;
      const chunk = asset.blob.slice(offset, Math.min(offset + CLOUD_ASSET_CHUNK_SIZE, asset.blob.size));
      const encoded = await blobToBase64(chunk);
      const result = await authAssetRequest({
        action: 'chunk',
        id: asset.id,
        uploadToken: begin.uploadToken,
        offset,
        data: encoded
      }, token);
      if (result.offset !== offset + chunk.size) {
        throw new Error('El servidor no confirmó el bloque completo del archivo.');
      }
      offset = result.offset;
    }
    const completed = await authAssetRequest({
      action: 'complete',
      id: asset.id,
      uploadToken: begin.uploadToken
    }, token);
    if (completed.status !== 'complete') throw new Error('El servidor no confirmó el archivo sincronizado.');
    await rememberCloudAssetTime(user, asset, completed.asset);
    await saveCloudAssetState(user, asset, completed.asset, sha256);
    return true;
  }

  async function rememberCloudAssetTime(user, asset, remote) {
    if (!remote?.updatedAt || asset.updatedAt) return;
    asset.updatedAt = remote.updatedAt;
    if (asset.kind === 'preferences') {
      user.visualSettingsUpdatedAt = remote.updatedAt;
      await storeRequest('users', 'put', user);
    } else if (asset.kind === 'profile') {
      user.profileImageUpdatedAt = remote.updatedAt;
      await storeRequest('users', 'put', user);
    } else if (asset.kind === 'background') {
      user.backgroundImageUpdatedAt = remote.updatedAt;
      await storeRequest('users', 'put', user);
    } else if (asset.kind === 'music') {
      asset.record.updatedAt = remote.updatedAt;
      await storeRequest('music', 'put', asset.record);
    } else if (asset.kind === 'library') {
      asset.record.updatedAt = remote.updatedAt;
      await storeRequest('records', 'put', asset.record);
      replaceCachedRecord(asset.record);
    } else if (asset.kind === 'attachment') {
      asset.record.updatedAt = remote.updatedAt;
      const task = app.records.find(record => record.type === 'task' && record.id === asset.taskId);
      if (task) {
        const attachment = task.attachments?.find(file => file.id === asset.id);
        if (attachment) attachment.updatedAt = remote.updatedAt;
        await storeRequest('records', 'put', task);
      }
    }
  }

  async function syncRemoteAssets(user, token) {
    const remoteAssets = await listRemoteCloudAssets(user, token);
    if (app.user !== user) return false;
    const localAssets = await localCloudAssets(user);
    const remoteByKey = new Map(remoteAssets.map(asset => [cloudAssetKey(user.document, asset.kind, asset.id), asset]));
    let changed = false;

    for (const remote of remoteAssets) {
      if (app.user !== user) return changed;
      const key = cloudAssetKey(user.document, remote.kind, remote.id);
      const local = localAssets.get(key);
      const taskRecord = remote.kind === 'attachment'
        ? app.records.find(record => record.id === remote.metadata.taskId)
        : null;
      if (remote.kind === 'attachment' && taskRecord?.type === 'deleted' && taskRecord.purged) {
        const result = await authAssetRequest({
          action: 'delete', id: remote.id, kind: 'attachment', updatedAt: nowIso(), purged: true
        }, token);
        await saveCloudAssetState(user, remote, result.asset, remote.sha256);
        continue;
      }
      if (remote.purged || (local?.purged && local.pendingDelete)) {
        if (local?.purged && local.pendingDelete) {
          const result = await authAssetRequest({
            action: 'delete', id: local.id, kind: local.kind, updatedAt: local.updatedAt, purged: true
          }, token);
          if (result.status === 'remote-wins') await applyRemoteCloudAsset(user, result.asset, token);
          else await saveCloudAssetState(user, local, result.asset);
        } else {
          changed = await applyRemoteCloudAsset(user, remote, token) || changed;
        }
        continue;
      }
      if (!local) {
        changed = await applyRemoteCloudAsset(user, remote, token) || changed;
        continue;
      }
      const localTime = Date.parse(local.updatedAt) || 0;
      const remoteTime = Date.parse(remote.updatedAt) || 0;
      if (local.kind !== 'preferences' && !local.sha256 && local.blob instanceof Blob) {
        local.sha256 = await hashCloudAsset(local.blob);
      }
      if (local.purged) {
        const result = await authAssetRequest({
          action: 'delete', id: local.id, kind: local.kind, updatedAt: local.updatedAt, purged: true
        }, token);
        if (result.status === 'remote-wins') changed = await applyRemoteCloudAsset(user, result.asset, token) || changed;
        else await saveCloudAssetState(user, local, result.asset);
      } else if (localTime > remoteTime) {
        await uploadCloudAsset(user, local, token);
      } else if (remoteTime > localTime
        || localTime === remoteTime && (local.kind === 'preferences'
          ? !cloudAssetMetadataEqual(local.metadata, remote.metadata)
          : local.deleted !== remote.deleted
            || !cloudAssetMetadataEqual(local.metadata, remote.metadata)
            || local.sha256 !== remote.sha256)) {
        changed = await applyRemoteCloudAsset(user, remote, token) || changed;
      } else {
        await saveCloudAssetState(user, local, remote, local.sha256);
      }
    }

    for (const [key, local] of localAssets) {
      if (app.user !== user) return changed;
      if (remoteByKey.has(key)) continue;
      if (local.purged) {
        const result = await authAssetRequest({
          action: 'delete',
          id: local.id,
          kind: local.kind,
          updatedAt: local.updatedAt || nowIso(),
          purged: true
        }, token);
        if (result.status === 'remote-wins') changed = await applyRemoteCloudAsset(user, result.asset, token) || changed;
        else await saveCloudAssetState(user, local, result.asset);
      } else {
        if (!local.updatedAt && local.kind === 'preferences') {
          local.updatedAt = nowIso();
          user.visualSettingsUpdatedAt = local.updatedAt;
          await storeRequest('users', 'put', user);
        }
        await uploadCloudAsset(user, local, token);
      }
    }
    return changed;
  }

  function replaceCachedRecord(record) {
    const index = app.records.findIndex(item => item.id === record.id);
    if (index >= 0) app.records[index] = record;
    else app.records.unshift(record);
  }

  async function persistRemoteRecord(record, user) {
    if (app.user !== user) return false;
    if (record.type === 'practice-settings') {
      user.settings = { ...(user.settings || {}), practiceCompany: record.company || '' };
      await storeRequest('users', 'put', user);
      if (app.user !== user) return false;
    }
    await storeRequest('records', 'put', record);
    if (app.user !== user) return false;
    replaceCachedRecord(record);
    return true;
  }

  function preserveSyncConflict(record) {
    const copy = {
      ...record,
      id: newId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      syncVersion: 0
    };
    if (copy.title) copy.title = `${copy.title} (copia por conflicto)`;
    else if (copy.name) copy.name = `${copy.name} (copia por conflicto)`;
    if (copy.type === 'task') copy.attachments = [];
    return copy;
  }

  async function handleRevokedCloudSession(user) {
    if (app.user !== user) return;
    user.syncToken = '';
    user.requiresOnlineLogin = true;
    try {
      await storeRequest('users', 'put', user);
    } catch (error) {
      console.error('TaskPro could not persist the revoked session state.', error);
    }
    await signOut('La sesión de este dispositivo ya no es válida. Inicia sesión de nuevo; si cambiaste la contraseña, usa la nueva. Tus datos locales permanecen guardados.', true);
  }

  async function syncRemoteRecords() {
    if (!app.user?.syncToken || !navigator.onLine || app.syncing) return false;
    const syncUser = app.user;
    const syncToken = syncUser.syncToken;
    app.syncing = true;
    app.syncingUser = syncUser;
    app.syncState = 'syncing';
    updateSyncStatus();
    let conflictCount = 0;
    let changedRemoteRecords = false;
    try {
      const localRecords = app.records.filter(record => SYNCABLE_RECORD_TYPES.has(record.type) && !record.purgePending);
      const conflictCopies = [];
      for (const batch of makeSyncBatches(localRecords)) {
        if (app.user !== syncUser) return false;
        const result = await authSyncRequest({ records: batch }, syncToken);
        if (app.user !== syncUser) return false;
        for (const item of result.versions || []) {
          const local = app.records.find(record => record.id === item.id);
          if (!local) continue;
          local.syncVersion = item.version;
          await storeRequest('records', 'put', local);
          if (app.user !== syncUser) return false;
        }
        for (const conflict of result.conflicts || []) {
          if (app.user !== syncUser) return false;
          const local = app.records.find(record => record.id === conflict.id);
          if (!local) continue;
          const remote = { ...conflict.record, syncVersion: conflict.version };
          if (local.type === 'practice-settings') {
            const localUpdatedAt = Date.parse(local.updatedAt) || 0;
            const remoteUpdatedAt = Date.parse(remote.updatedAt) || 0;
            const localWins = localUpdatedAt > remoteUpdatedAt;
            const winner = localWins
              ? { ...local, syncVersion: conflict.version }
              : remote;
            await persistRemoteRecord(winner, syncUser);
            if (localWins) app.syncRequested = true;
            changedRemoteRecords = true;
            continue;
          }
          if (!remote.purged) {
            const copy = preserveSyncConflict(local);
            conflictCopies.push(copy);
            await storeRequest('records', 'put', copy);
            if (app.user !== syncUser) return false;
            replaceCachedRecord(copy);
            conflictCount += 1;
          }
          await persistRemoteRecord(remote, syncUser);
          if (app.user !== syncUser) return false;
          changedRemoteRecords = true;
        }
      }
      if (conflictCopies.length) {
        for (const batch of makeSyncBatches(conflictCopies)) {
          if (app.user !== syncUser) return false;
          const result = await authSyncRequest({ records: batch }, syncToken);
          if (app.user !== syncUser) return false;
          for (const item of result.versions || []) {
            const local = app.records.find(record => record.id === item.id);
            if (!local) continue;
            local.syncVersion = item.version;
            await storeRequest('records', 'put', local);
            if (app.user !== syncUser) return false;
          }
        }
      }

      const purgeIds = app.records.filter(record => record.purgePending).map(record => record.id);
      for (let index = 0; index < purgeIds.length; index += 40) {
        if (app.user !== syncUser) return false;
        const result = await authSyncRequest({ deletedIds: purgeIds.slice(index, index + 40) }, syncToken);
        if (app.user !== syncUser) return false;
        for (const item of result.versions || []) {
          const tombstone = {
            id: item.id,
            type: 'deleted',
            userId: app.user.document,
            deleted: true,
            purged: true,
            updatedAt: nowIso(),
            syncVersion: item.version
          };
          await storeRequest('records', 'put', tombstone);
          if (app.user !== syncUser) return false;
          replaceCachedRecord(tombstone);
          changedRemoteRecords = true;
        }
      }

      let cursor = '';
      do {
        if (app.user !== syncUser) return false;
        const result = await authSyncRequest({ cursor }, syncToken);
        if (app.user !== syncUser) return false;
        for (const remote of result.records || []) {
          if (app.user !== syncUser) return false;
          const local = app.records.find(record => record.id === remote.id);
          if (!local || Number(remote.syncVersion) > Number(local.syncVersion || 0)) {
            const merged = remote.type === 'task' && local?.attachments?.length
              ? { ...remote, attachments: local.attachments }
              : remote;
            await persistRemoteRecord(merged, syncUser);
            if (app.user !== syncUser) return false;
            changedRemoteRecords = true;
          }
        }
        cursor = result.nextCursor || '';
      } while (cursor);

      if (app.user !== syncUser) return false;
      changedRemoteRecords = await syncRemoteAssets(syncUser, syncToken) || changedRemoteRecords;
      if (app.user !== syncUser) return false;
      app.syncState = conflictCount ? 'conflict' : 'synced';
      const activeElement = document.activeElement;
      const isEditing = $('#content').contains(activeElement)
        && ['INPUT', 'SELECT', 'TEXTAREA'].includes(activeElement.tagName);
      if (changedRemoteRecords && !isEditing) {
        render();
      } else {
        updateSyncStatus();
      }
      return true;
    } catch (error) {
      if (app.user !== syncUser) return false;
      if (error.status === 401) {
        await handleRevokedCloudSession(syncUser);
        return false;
      }
      console.error('TaskPro no pudo sincronizar los registros.', error);
      app.syncState = 'error';
      updateSyncStatus();
      return false;
    } finally {
      if (app.syncingUser === syncUser) {
        app.syncing = false;
        app.syncingUser = null;
      }
      if (app.syncingUser === null && app.syncRequested) {
        app.syncRequested = false;
        scheduleCloudSync();
      }
    }
  }

  function authAccountPayload(user) {
    return {
      document: user.document,
      documentType: user.documentType,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      ageGroup: user.ageGroup,
      salt: user.salt,
      passwordHash: user.passwordHash,
      settings: user.settings || {}
    };
  }

  async function syncRemoteAccount(user) {
    try {
      const result = await authRequest('enroll', authAccountPayload(user));
      user.emailVerified = result.emailVerified;
      user.role = result.account?.role === 'admin' ? 'admin' : 'student';
      user.syncToken = result.sessionToken || user.syncToken || '';
      await storeRequest('users', 'put', user);
      app.user = user;
      app.remoteEnrollmentResult = result;
      return result;
    } catch (error) {
      console.warn('No se pudo sincronizar la cuenta con el servicio de recuperación.', error.message);
      return null;
    }
  }

  function showForgotPassword() {
    $('#auth').classList.add('is-recovery');
    $('#auth-tabs').classList.add('hidden');
    $('#login-form').classList.add('hidden');
    $('#register-form').classList.add('hidden');
    $('#reset-form').classList.add('hidden');
    $('#forgot-form').classList.remove('hidden');
    $('#auth-message').classList.add('hidden');
    $('#forgot-form').elements.namedItem('email').focus();
  }

  async function requestPasswordReset(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const email = form.elements.namedItem('email').value.trim().toLowerCase();
    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button.innerHTML;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Enviando código…';
    showAuthPending('Conectando con el servidor de correo…');
    try {
      const result = await authRequest('request-reset', { email });
      $('#reset-form').elements.namedItem('email').value = email;
      $('#auth-tabs').classList.add('hidden');
      $('#forgot-form').classList.add('hidden');
      $('#login-form').classList.add('hidden');
      $('#register-form').classList.add('hidden');
      $('#reset-form').classList.remove('hidden');
      showAuthMessage(result.message, true);
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.innerHTML = originalLabel;
    }
  }

  async function resendPasswordResetCode() {
    const button = $('#resend-reset-code');
    if (button.disabled) return;
    const email = $('#reset-form').elements.namedItem('email').value.trim().toLowerCase();
    const originalLabel = button.textContent;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Enviando código…';
    showAuthPending('Conectando con el servidor de correo…');
    try {
      const result = await authRequest('request-reset', { email });
      showAuthMessage(result.message, true);
    } catch (error) {
      showAuthMessage(error.message);
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = originalLabel;
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    if (values.password !== values.confirmation) {
      return showAuthMessage('Las contraseñas no coinciden.');
    }
    try {
      const result = await authRequest('reset-password', {
        email: values.email,
        code: values.code.trim(),
        password: values.password
      });
      const localUser = await storeRequest('users', 'get', result.account.document);
      const account = {
        ...localUser,
        ...result.account,
        syncToken: '',
        requiresOnlineLogin: false,
        profileImage: localUser?.profileImage,
        profileImageUpdatedAt: localUser?.profileImageUpdatedAt,
        profileImageDeleted: localUser?.profileImageDeleted,
        visualSettingsUpdatedAt: localUser?.visualSettingsUpdatedAt,
        backgroundImageUpdatedAt: localUser?.backgroundImageUpdatedAt,
        backgroundImageDeleted: localUser?.backgroundImageDeleted,
        settings: { ...(localUser?.settings || {}), ...result.account.settings }
      };
      await storeRequest('users', 'put', account);
      $('#login-form').elements.namedItem('document').value = account.document;
      $('#login-form').elements.namedItem('password').value = '';
      form.reset();
      switchAuth('login');
      showAuthMessage('Contraseña actualizada en tu cuenta. Por seguridad, los otros dispositivos deberán iniciar sesión de nuevo con la nueva clave para sincronizar.', true);
    } catch (error) {
      showAuthMessage(error.message);
    }
  }

  async function verifyAccountEmail() {
    if (!app.user) return;
    let result;
    try {
      result = await authRequest('enroll', authAccountPayload(app.user));
      app.user.emailVerified = result.emailVerified;
      app.user.syncToken = result.sessionToken || app.user.syncToken || '';
      await storeRequest('users', 'put', app.user);
      if (result.emailVerified) {
        render();
        return toast('Tu correo ya está verificado.');
      }
    } catch (error) {
      if (error.status !== 429) return toast(error.message);
    }

    const { form, backdrop } = showModal('verify-email-modal-template');
    $('#resend-verify-email', backdrop).addEventListener('click', async () => {
      const sent = await syncRemoteAccount(app.user);
      if (sent?.verificationRequired && sent.verificationSent) toast(`Código enviado a ${sent.emailHint}. Revisa también la carpeta de spam.`);
      else if (sent?.verificationRequired) toast('La cuenta está sincronizada, pero el código no se envió. Revisa la configuración del correo del servidor.');
      else if (!sent) toast('No se pudo enviar el código. Inténtalo más tarde.');
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      try {
        await authRequest('verify-email', {
          document: app.user.document,
          email: app.user.email,
          code: form.elements.namedItem('code').value.trim()
        });
        app.user.emailVerified = true;
        await storeRequest('users', 'put', app.user);
        $('#modal-root').replaceChildren();
        render();
        toast('Correo verificado. Ya puedes recuperar tu contraseña por email.');
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function switchAuth(tab) {
    const login = tab === 'login';
    $('#auth').classList.remove('is-recovery');
    $('#admin-pin').value = '';
    $('#auth-tabs').classList.remove('hidden');
    $('#login-form').classList.toggle('hidden', !login);
    $('#register-form').classList.toggle('hidden', login);
    $('#forgot-form').classList.add('hidden');
    $('#reset-form').classList.add('hidden');
    $('#login-tab').classList.toggle('active', login);
    $('#register-tab').classList.toggle('active', !login);
    $('#login-tab').setAttribute('aria-selected', String(login));
    $('#register-tab').setAttribute('aria-selected', String(!login));
    $('#auth-message').classList.add('hidden');
  }

  async function register(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const doc = normalizeDocument(values.document);
    const email = values.email.trim().toLowerCase();
    if (!/^[0-9]{5,15}$/.test(doc)) return showAuthMessage('El documento debe tener entre 5 y 15 números.');
    if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(email)) return showAuthMessage('Usa una dirección que termine en @gmail.com.');
    if (!/^[A-Za-z0-9]{10,15}$/.test(values.password)) return showAuthMessage('La contraseña debe tener entre 10 y 15 caracteres, solo letras y números.');
    const phone = String(values.phone).replace(/\D/g, '');
    if (!/^[0-9]{10}$/.test(phone)) return showAuthMessage('El celular debe tener exactamente 10 números.');
    if (await storeRequest('users', 'get', doc)) return showAuthMessage('Ya existe una cuenta con ese número de documento.');
    const credentials = await hashPassword(values.password);
    const user = {
      document: doc, documentType: values.documentType, firstName: values.firstName.trim(), lastName: values.lastName.trim(),
      email, phone, ageGroup: values.ageGroup, salt: credentials.salt, passwordHash: credentials.hash,
      emailVerified: false, createdAt: nowIso(), settings: { language: 'es', theme: 'light', textSize: 'medium', largeText: false }
    };
    await storeRequest('users', 'put', user);
    const remembered = saveLoginSession(doc);
    app.user = user;
    await enterWorkspace();
    const enrollment = app.remoteEnrollmentResult;
    const sessionMessage = remembered
      ? 'Cuenta creada y sesión guardada en este dispositivo.'
      : 'Cuenta creada. La sesión solo durará mientras esta pestaña permanezca abierta.';
    toast(!enrollment
      ? `${sessionMessage} La sincronización quedó pendiente; revisa tu conexión y vuelve a iniciar sesión.`
      : enrollment.verificationRequired
        ? enrollment.verificationSent
          ? `${sessionMessage} Enviamos un código a ${enrollment.emailHint}; verifica el correo en Configuración.`
          : `${sessionMessage} La cuenta se guardó en el servidor; configura el envío de correo para recibir códigos.`
        : sessionMessage);
  }

  async function login(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const adminPin = String(values.adminPin || '');
    const rememberLogin = $('#remember-login').checked;
    if (adminPin && !/^[0-9]{4}$/.test(adminPin)) return showAuthMessage('El número de administrador debe tener exactamente cuatro dígitos.');
    if (!form.reportValidity()) return;
    const doc = normalizeDocument(values.document);
    if (!/^[0-9]{5,15}$/.test(doc)) return showAuthMessage('El documento debe tener entre 5 y 15 números.');
    if (!/^[A-Za-z0-9]{10,64}$/.test(values.password)) return showAuthMessage('La contraseña debe tener entre 10 y 64 caracteres alfanuméricos.');
    const localUser = await storeRequest('users', 'get', doc);
    if (localUser?.role === 'admin' && !adminPin) {
      return showAuthMessage('La cuenta administradora requiere documento, contraseña y número de administrador.');
    }
    if (adminPin) return adminLogin(doc, values.password, adminPin, rememberLogin);
    let user = null;
    let enrollLocalAccount = false;
    let remoteUnavailable = false;
    if (navigator.onLine) {
      try {
        const result = await authRequest('login', { document: doc, password: values.password });
        if (result.account?.role === 'admin') {
          return showAuthMessage('La cuenta administradora requiere documento, contraseña y número de administrador.');
        }
        user = {
          ...localUser,
          ...result.account,
          syncToken: result.sessionToken || localUser?.syncToken || '',
          requiresOnlineLogin: false,
          profileImage: localUser?.profileImage,
          profileImageUpdatedAt: localUser?.profileImageUpdatedAt,
          profileImageDeleted: localUser?.profileImageDeleted,
          visualSettingsUpdatedAt: localUser?.visualSettingsUpdatedAt,
          backgroundImageUpdatedAt: localUser?.backgroundImageUpdatedAt,
          backgroundImageDeleted: localUser?.backgroundImageDeleted,
          settings: { ...(localUser?.settings || {}), ...result.account.settings }
        };
        await storeRequest('users', 'put', user);
      } catch (error) {
        if (error.code === 'not_enrolled') {
          enrollLocalAccount = true;
        } else if (error.code === 'unavailable' || error.status >= 500) {
          remoteUnavailable = true;
        } else {
          return showAuthMessage(error.message);
        }
      }
    } else {
      remoteUnavailable = true;
    }
    if (!user) {
      if (!localUser) {
        return showAuthMessage(remoteUnavailable
          ? 'No encontramos una cuenta guardada en este dispositivo y el servidor no está disponible. Conéctate e inténtalo nuevamente.'
          : 'No encontramos una cuenta con ese documento. Revisa los datos o crea una cuenta.');
      }
      if (localUser.requiresOnlineLogin) {
        return showAuthMessage('Esta cuenta necesita conectarse para confirmar la contraseña actualizada. Conéctate a internet e inicia sesión con tu nueva clave.');
      }
      const credentials = await hashPassword(values.password, localUser.salt);
      if (credentials.hash !== localUser.passwordHash) return showAuthMessage('La contraseña no coincide. Inténtalo de nuevo.');
      user = localUser;
      user.role = 'student';
    }
    const remembered = saveLoginSession(doc, rememberLogin);
    app.adminSessionToken = '';
    app.user = user;
    await enterWorkspace();
    if (enrollLocalAccount) {
      const enrollment = app.remoteEnrollmentResult;
      if (enrollment?.verificationRequired) {
        toast(enrollment.verificationSent
          ? `Enviamos un código a ${enrollment.emailHint}. Verifica tu correo en Configuración para habilitar la recuperación.`
          : 'La cuenta y tus registros ya se guardaron en el servidor. Configura el correo de recuperación para recibir códigos.');
      } else if (!enrollment) {
        toast('Inicio local correcto. La sincronización con el servidor quedó pendiente; revisa tu conexión e inténtalo más tarde.');
      }
    } else if (remoteUnavailable && localUser && !localUser.emailVerified) {
      const enrollment = app.remoteEnrollmentResult;
      if (enrollment?.verificationRequired) {
        toast(enrollment.verificationSent
          ? `Enviamos un código a ${enrollment.emailHint}. Verifica tu correo en Configuración para habilitar la recuperación.`
          : 'La cuenta y tus registros ya se guardaron en el servidor. Configura el correo de recuperación para recibir códigos.');
      }
    }
    if (!remembered) toast('El navegador no permitió recordar esta sesión; seguirá abierta en esta pestaña.');
  }

  async function enterWorkspace() {
    app.remoteEnrollmentResult = null;
    app.syncState = '';
    $('#auth').classList.add('hidden');
    $('#workspace').classList.remove('hidden');
    $('#workspace').classList.toggle('sidebar-collapsed', Boolean(app.user.settings?.sidebarCollapsed));
    $('[data-admin-nav]').classList.toggle('hidden', app.user.role !== 'admin');
    syncSidebarToggle();
    applyVisualPreferences();
    updateNotificationButton();
    updateAvatar($('#top-avatar'), app.user);
    app.activeStudyMinutes = configuredStudyMinutes();
    app.secondsLeft = app.activeStudyMinutes * 60;
    app.isRest = false;
    $('#top-profile-name').textContent = (app.user.firstName || 'Estudiante').split(' ')[0];
    $('#current-section').textContent = STRINGS[app.user.settings?.language || 'es'].home;
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      try {
        await navigator.serviceWorker.register('./sw.js');
      } catch {
        setStatus('Sin conexión · la instalación offline no está disponible en este origen');
      }
    }
    await refreshRecords();
    app.musicTracks = await storeRequest('music', 'getAllByUser', app.user.document);
    render();
    if (!app.user.syncToken && navigator.onLine) {
      app.remoteEnrollmentResult = await syncRemoteAccount(app.user);
    }
    if (app.user.syncToken && navigator.onLine) {
      await syncRemoteRecords();
    } else if (navigator.onLine && app.remoteEnrollmentResult === null) {
      app.syncState = 'error';
      updateSyncStatus();
    }
    startCloudSyncPolling();
    if (readPushToken()) await syncPushRemindersWithNotice();
    checkReminders();
    if (!app.reminderTimer) app.reminderTimer = window.setInterval(checkReminders, 60000);
  }

  async function signOut(message = 'Sesión cerrada. Tus datos permanecen guardados en este dispositivo.', sessionAlreadyRevoked = false) {
    const isAdmin = app.user?.role === 'admin';
    const adminToken = currentAdminToken();
    if (isAdmin && !sessionAlreadyRevoked) {
      try {
        await adminRequest('admin-logout', adminToken);
      } catch (error) {
        if (error.status !== 401) {
          toast(`No se cerró la sesión administrativa porque el servidor no confirmó su revocación: ${error.message}`);
          return;
        }
      }
    }
    if (isAdmin) app.adminSessionToken = '';
    try {
      clearLoginSession();
    } catch (error) {
      toast(error.message);
      return;
    }
    await clearPushScheduleOnSignOut();
    closeChat();
    closeQuickTaskbot();
    stopAmbientSound();
    clearTimeout(app.syncTimer);
    app.syncTimer = null;
    clearInterval(app.syncPollTimer);
    app.syncPollTimer = null;
    app.syncing = false;
    app.syncingUser = null;
    app.syncRequested = false;
    const studyAudio = $('#study-audio');
    studyAudio.pause();
    studyAudio.removeAttribute('src');
    if (app.musicUrl) URL.revokeObjectURL(app.musicUrl);
    app.musicUrl = null;
    app.currentMusicId = '';
    app.musicStartedByTimer = false;
    clearInterval(app.timer);
    app.timer = null;
    clearInterval(app.reminderTimer);
    app.reminderTimer = null;
    app.user = null;
    app.records = [];
    app.miniChatMessages = [];
    app.adminRecords = [];
    app.adminRecordsRequestId++;
    app.adminRecordsLoading = false;
    app.adminRecordsTotal = 0;
    app.adminRecordsPage = 1;
    app.adminRecordsQuery = '';
    $('[data-admin-nav]').classList.add('hidden');
    app.clearBackgroundImage = false;
    app.pendingBackgroundImage = '';
    applyVisualPreferences({});
    updateNotificationButton();
    $('#workspace').classList.add('hidden');
    $('#auth').classList.remove('hidden');
    $('#login-form').reset();
    showAuthMessage(message, true);
  }

  const active = type => app.records.filter(item => item.type === type && !item.deleted);
  const tasks = () => active('task');
  const notes = () => active('note');
  const subjects = () => active('subject').sort((a, b) => a.name.localeCompare(b.name, dateLocale(), { sensitivity: 'base' }));
  const instructors = () => active('instructor').sort((a, b) => a.name.localeCompare(b.name, dateLocale(), { sensitivity: 'base' }));

  function instructorOptions() {
    const registered = instructors();
    const names = new Set(registered.map(item => normalizeChatText(item.name)));
    const legacy = [...new Set(subjects().map(subject => subject.instructor).filter(Boolean))]
      .filter(name => !names.has(normalizeChatText(name)))
      .map(name => ({ id: `legacy:${encodeURIComponent(name)}`, name, legacy: true }));
    return registered.concat(legacy);
  }
  const completedTasks = () => tasks().filter(item => item.status === 'completed');
  const periodFor = date => `${date.getFullYear()}-P${Math.floor(date.getMonth() / 4) + 1}`;
  const currentTerm = () => periodFor(new Date());
  const taskAverage = items => {
    const grades = items.filter(item => item.grade !== '' && item.grade !== null && item.grade !== undefined && Number.isFinite(Number(item.grade))).map(item => Number(item.grade));
    return grades.length ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : null;
  };
  const termTasks = () => completedTasks().filter(item => (item.gradeTerm || item.term) === currentTerm());
  const currentAverage = () => taskAverage(termTasks());

  function toast(message) {
    const node = $('#toast');
    node.textContent = localizedText(message);
    node.classList.add('visible');
    clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(() => node.classList.remove('visible'), 3000);
  }

  function dueSoon(item) {
    const due = new Date(item.dueAt).getTime();
    if (!due || item.status === 'completed') return 'Sin entregar';
    const diff = due - Date.now();
    if (diff < 0) return 'Vencida';
    if (diff < 86400000) return `En ${Math.max(1, Math.ceil(diff / 3600000))} h`;
    return fmtDate(item.dueAt);
  }

  function priorityLabel(value) {
    const labels = app.user?.settings?.language === 'en'
      ? { high: 'High', medium: 'Medium', low: 'Low' }
      : { high: 'Alta', medium: 'Media', low: 'Baja' };
    return labels[value] || labels.medium;
  }

  function taskStatus(item) {
    if (item.status === 'completed') return 'completed';
    const due = new Date(item.dueAt).getTime();
    if (Number.isFinite(due) && due < Date.now()) return 'overdue';
    return Number(item.progress || 0) > 0 ? 'in-progress' : 'pending';
  }

  function filteredTasks(limit = Infinity) {
    let list = tasks();
    if (app.taskFilter === 'pending') list = list.filter(item => item.status !== 'completed' && Number(item.progress || 0) === 0);
    if (app.taskFilter === 'in-progress') list = list.filter(item => item.status !== 'completed' && Number(item.progress || 0) > 0);
    if (app.taskFilter === 'completed') list = list.filter(item => item.status === 'completed');
    if (app.taskFilter === 'overdue') list = list.filter(item => item.status !== 'completed' && Number.isFinite(new Date(item.dueAt).getTime()) && new Date(item.dueAt).getTime() < Date.now());
    if (app.taskFilter === 'high') list = list.filter(item => item.priority === 'high');
    if (app.taskSubjectFilter !== 'all') list = list.filter(item => (item.subjectId || '') === app.taskSubjectFilter);
    const query = `${app.query || ''} ${app.taskSearch || ''}`.trim().toLocaleLowerCase();
    if (query) {
      list = list.filter(item => `${item.title} ${item.subject} ${item.description}`.toLocaleLowerCase().includes(query));
    }
    return list.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'completed' ? 1 : -1;
      return new Date(a.dueAt || 0) - new Date(b.dueAt || 0);
    }).slice(0, limit);
  }

  function taskRow(item, full = false) {
    const done = item.status === 'completed';
    const english = app.user?.settings?.language === 'en';
    const status = taskStatus(item);
    const statusLabels = english
      ? { pending: 'Pending', 'in-progress': 'In progress', completed: 'Completed', overdue: 'Overdue' }
      : { pending: 'Pendiente', 'in-progress': 'En progreso', completed: 'Completada', overdue: 'Vencida' };
    const attachmentCount = Array.isArray(item.attachments) ? item.attachments.length : 0;
    return `<article class="task-row${done ? ' is-completed' : ''}" data-id="${esc(item.id)}">
      <input class="task-check" type="checkbox" aria-label="Marcar ${esc(item.title)} como ${done ? 'pendiente' : 'completada'}" data-action="check-task" ${done ? 'checked' : ''}>
      <img class="task-row-mascot" src="./study-robot.gif" alt="" aria-hidden="true">
      <div class="task-info"><p class="task-title">${esc(item.title)}${done ? ' ✓' : ''}</p>
        <div class="task-meta"><span>${esc(item.subject || (english ? 'No subject' : 'Sin materia'))}</span><span>·</span><span>${Number(item.progress || 0)} %</span><span class="priority ${esc(item.priority || 'medium')}">${priorityLabel(item.priority)}</span><span class="task-status task-status--${status}">${statusLabels[status]}</span>${attachmentCount ? `<span class="task-attachments" aria-label="${attachmentCount} ${english ? 'attachments' : 'archivos adjuntos'}">📎 ${attachmentCount}</span>` : ''}${item.result || (item.grade !== '' && item.grade != null) ? `<span class="tag">${item.result === 'approved' ? 'Aprobó' : item.result === 'not-approved' ? 'No aprobó' : 'Nota'}${item.grade !== '' && item.grade != null ? ` · ${esc(item.grade)}` : ''}</span>` : ''}</div>
        <div class="progress-track" aria-label="Avance ${Number(item.progress || 0)} por ciento"><span style="width:${Math.max(0, Math.min(100, Number(item.progress || 0)))}%"></span></div>
      </div>
      <time class="task-due" datetime="${esc(item.dueAt || '')}">${esc(dueSoon(item))}</time>
      ${full ? `<div class="row-actions"><button title="Editar tarea" aria-label="Editar tarea" data-action="edit-task"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20Z"/></svg></button><button title="Eliminar tarea permanentemente" aria-label="Eliminar tarea permanentemente" data-action="trash-record"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6"/></svg></button></div>` : ''}
    </article>`;
  }

  function weekStrip() {
    const today = new Date();
    const start = new Date(today);
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return `<div class="week-strip">${Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const count = tasks().filter(item => item.status !== 'completed' && new Date(item.dueAt).toDateString() === date.toDateString()).length;
      return `<div class="week-day ${date.toDateString() === today.toDateString() ? 'today' : ''}"><span>${new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(date)}</span><strong>${date.getDate()}</strong>${count ? '<i aria-label="' + count + ' tareas"></i>' : ''}</div>`;
    }).join('')}</div>`;
  }

  function miniCalendar() {
    const year = app.month.getFullYear();
    const month = app.month.getMonth();
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
    const dueDates = new Set(tasks().filter(item => item.status !== 'completed').map(item => new Date(item.dueAt).toDateString()));
    const monday = new Date(2024, 0, 1);
    const labels = Array.from({ length: 7 }, (_, index) => {
      const weekday = new Date(monday);
      weekday.setDate(monday.getDate() + index);
      return new Intl.DateTimeFormat(dateLocale(), { weekday: 'narrow' }).format(weekday);
    });
    const days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const classes = [
        date.getMonth() === month ? '' : 'outside',
        date.toDateString() === new Date().toDateString() ? 'today' : '',
        dueDates.has(date.toDateString()) ? 'has-event' : ''
      ].filter(Boolean).join(' ');
      return `<span class="mini-day ${classes}" title="${esc(fmtDate(date, { month: 'long', day: 'numeric' }))}${dueDates.has(date.toDateString()) ? ' · tarea pendiente' : ''}">${date.getDate()}</span>`;
    }).join('');
    return `<section class="panel mini-calendar"><div class="panel-heading"><div><h2>Calendario</h2><p>${esc(new Intl.DateTimeFormat(dateLocale(), { month: 'long', year: 'numeric' }).format(app.month))}</p></div><button class="text-button" data-view="calendar">Ver calendario →</button></div><div class="mini-calendar-grid">${labels.map(label => `<span class="mini-weekday">${label}</span>`).join('')}${days}</div></section>`;
  }

  function dailyPhrase() {
    const spanish = [
      '¡Tú puedes!',
      'Cada paso cuenta.',
      'Hoy es una nueva oportunidad.',
      'La constancia te acerca a tus metas.',
      'Aprender también es avanzar.',
      'Confía en todo lo que estás construyendo.',
      'Un pequeño avance sigue siendo un avance.'
    ];
    const english = [
      'You can do this!',
      'Every step counts.',
      'Today is a new opportunity.',
      'Consistency brings you closer to your goals.',
      'Learning is progress, too.',
      'Trust what you are building.',
      'Small progress is still progress.'
    ];
    const today = new Date();
    const dayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
    const phrases = app.user?.settings?.language === 'en' ? english : spanish;
    return phrases[dayNumber % phrases.length];
  }

  function taskbotMascotLayers() {
    return `<span class="taskbot-mascot__frame" data-mascot-frame aria-hidden="true">${taskbotAvatarArt()}</span>`;
  }

  function taskbotAvatarArt() {
    return `<span class="taskbot-avatar-art" aria-hidden="true"><span class="taskbot-mascot__sheet taskbot-mascot__directions is-visible" data-mascot-directions></span><span class="taskbot-mascot__sheet taskbot-mascot__reactions" data-mascot-reactions></span></span>`;
  }

  function navigationIconMarkup(name, mobile = false) {
    const drawings = {
      home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      tasks: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7 9 1.5 1.5L11 8m2 1h4m-10 6 1.5 1.5L11 14m2 1h4"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 4h2"/>',
      plan: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      notes: '<path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 12h8m-8 4h8"/>',
      profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      subjects: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v17H7.5A3.5 3.5 0 0 0 4 22z"/><path d="M4 5.5v13A3.5 3.5 0 0 1 7.5 15H20"/>',
      instructors: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0m3-11h4m-2-2v4m-2 8h4"/>',
      practices: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 5h18m-11 0v2h4v-2"/>',
      library: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v17H7.5A3.5 3.5 0 0 0 4 22z"/><path d="M4 5.5v13A3.5 3.5 0 0 1 7.5 15H20M8 6h8m-8 4h8"/>',
      study: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3m7-1 2 2"/>',
      grades: '<path d="M4 20V4m0 16h17"/><path d="m7 15 4-4 3 2 5-7"/>',
      trash: '<path d="M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.9 1.3-2.3 1.5-2.3 3.3m0 3h.01"/>',
      settings: '<path d="M10.2 2.8h3.6l.5 2.1a7.5 7.5 0 0 1 1.5.9l2-.7 1.8 3.1-1.5 1.5a7.6 7.6 0 0 1 0 1.7l1.5 1.5-1.8 3.1-2-.7a7.5 7.5 0 0 1-1.5.9l-.5 2.1h-3.6l-.5-2.1a7.5 7.5 0 0 1-1.5-.9l-2 .7-1.8-3.1 1.5-1.5a7.6 7.6 0 0 1 0-1.7L4.4 8.2l1.8-3.1 2 .7a7.5 7.5 0 0 1 1.5-.9z"/><circle cx="12" cy="10.6" r="2.6"/>',
      logout: '<path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>'
    };
    return `<span class="${mobile ? 'mobile-tab-icon' : 'nav-item-icon'}" aria-hidden="true"><svg viewBox="0 0 24 24">${drawings[name] || drawings.help}</svg></span>`;
  }

  function studyTimerVisualMode() {
    if (app.isRest) return 'rest';
    if (app.timer) return 'focus';
    const duration = (app.activeStudyMinutes || configuredStudyMinutes()) * 60;
    return app.secondsLeft < duration ? 'paused' : 'ready';
  }

  function studyMascotAnimation(variant = 'timer') {
    const english = app.user?.settings?.language === 'en';
    const celebrating = variant === 'celebration';
    const mode = celebrating ? 'celebration' : studyTimerVisualMode();
    return `<svg class="study-mascot-scene${celebrating ? ' study-mascot-scene--celebration' : ''}" data-study-mascot-scene="${celebrating ? 'celebration' : 'timer'}" data-mode="${mode}" viewBox="0 0 320 230" role="img" aria-label="${celebrating ? (english ? 'TaskPro study mascot celebrates a completed task' : 'La mascota de estudio de TaskPro celebra una tarea completada') : (english ? 'TaskPro study mascot at a desk with a Pomodoro clock' : 'Mascota de estudio de TaskPro en su escritorio con un reloj Pomodoro')}">
      <defs>
        <linearGradient id="taskbot-scene-glow" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ecfff3"/><stop offset="1" stop-color="#f2edff"/></linearGradient>
        <linearGradient id="taskbot-shell" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eaf4f1"/></linearGradient>
        <linearGradient id="taskbot-screen" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#263b54"/><stop offset="1" stop-color="#101e32"/></linearGradient>
      </defs>
      <ellipse cx="160" cy="204" rx="127" ry="12" fill="#72839a" opacity=".12"/>
      <circle cx="158" cy="108" r="95" fill="url(#taskbot-scene-glow)"/>
      <g class="study-books" stroke-linejoin="round">
        <rect x="28" y="146" width="57" height="13" rx="4" fill="#b9e8cf" stroke="#75bd96" stroke-width="2"/>
        <rect x="34" y="132" width="52" height="13" rx="4" fill="#e2d7ff" stroke="#a997d7" stroke-width="2"/>
        <path d="M37 139h45" stroke="#fff" stroke-width="2" opacity=".8"/>
      </g>
      <g class="study-clock">
        <circle cx="262" cy="105" r="25" fill="#fff" stroke="#b9a7e8" stroke-width="3"/>
        <circle cx="262" cy="105" r="18" fill="#f3efff"/>
        <path class="study-clock-hand study-clock-hand--minute" d="M262 105V91" stroke="#40b878" stroke-width="3" stroke-linecap="round"/>
        <path class="study-clock-hand study-clock-hand--hour" d="M262 105l10 5" stroke="#7d69ba" stroke-width="3" stroke-linecap="round"/>
        <path d="M258 77l4-7 4 7" fill="#b8e4c9" stroke="#75bd96" stroke-width="2"/>
      </g>
      <g class="celebration-task-card">
        <rect x="231" y="135" width="56" height="42" rx="8" fill="#fff" stroke="#d7ccf0" stroke-width="2"/>
        <path d="M240 147h22M240 158h17" stroke="#c2b8d7" stroke-width="3" stroke-linecap="round"/>
        <circle cx="272" cy="148" r="8" fill="#e6f8eb"/>
        <path class="celebration-task-check" d="m268 148 3 3 6-7" fill="none" stroke="#21b86a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="study-robot">
        <g class="robot-arm robot-arm--left">
          <path d="M125 143 99 161" fill="none" stroke="#62bd8a" stroke-width="15" stroke-linecap="round"/>
          <path d="M126 140 101 158" fill="none" stroke="url(#taskbot-shell)" stroke-width="10" stroke-linecap="round"/>
          <ellipse cx="97" cy="162" rx="9" ry="7" fill="#fff" stroke="#b8cfc3" stroke-width="2"/>
        </g>
        <g class="robot-arm robot-arm--right">
          <path d="m193 142 25 15" fill="none" stroke="#62bd8a" stroke-width="15" stroke-linecap="round"/>
          <path d="m193 139 22 15" fill="none" stroke="url(#taskbot-shell)" stroke-width="10" stroke-linecap="round"/>
          <ellipse cx="220" cy="158" rx="9" ry="7" fill="#fff" stroke="#b8cfc3" stroke-width="2"/>
        </g>
        <g class="robot-body">
          <path d="M127 124q0-12 13-12h43q13 0 13 12v52h-69z" fill="url(#taskbot-shell)" stroke="#b8cfc3" stroke-width="3"/>
          <path d="M144 176v9m35-9v9" stroke="#69bd8d" stroke-width="8" stroke-linecap="round"/>
          <path d="M151 135h21" stroke="#7ec99b" stroke-width="4" stroke-linecap="round"/>
        </g>
        <g class="robot-head">
          <path d="M124 59q0-20 21-24l8-10 9 10q26 0 33 23l-2 46q-2 19-21 22h-31q-19-3-21-22z" fill="url(#taskbot-shell)" stroke="#b8cfc3" stroke-width="3"/>
          <path d="M124 65q-12-2-14 10t11 15m87-25q12-2 14 10t-11 15" fill="#54b97e" stroke="#3b9b66" stroke-width="3"/>
          <circle cx="118" cy="77" r="5" fill="#b9efce"/><circle cx="222" cy="77" r="5" fill="#b9efce"/>
          <rect x="137" y="52" width="50" height="44" rx="15" fill="url(#taskbot-screen)"/>
          <g class="robot-eyes robot-eyes--open">
            <ellipse class="robot-eye" cx="151" cy="72" rx="4" ry="6" fill="#e7fff5"/>
            <ellipse class="robot-eye" cx="174" cy="72" rx="4" ry="6" fill="#e7fff5"/>
            <path d="M157 83q6 6 12 0" fill="none" stroke="#8be2bc" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="robot-eyes robot-eyes--closed">
            <path d="M146 73q5 5 10 0m13 0q5 5 10 0" fill="none" stroke="#b7f4d0" stroke-width="3" stroke-linecap="round"/>
            <path d="M157 83q6 5 12 0" fill="none" stroke="#8be2bc" stroke-width="2" stroke-linecap="round"/>
          </g>
          <circle cx="140" cy="86" r="4" fill="#f3a5b4" opacity=".88"/><circle cx="184" cy="86" r="4" fill="#f3a5b4" opacity=".88"/>
          <path d="M148 43h26" stroke="#b9e8cf" stroke-width="4" stroke-linecap="round"/>
        </g>
        <g class="study-pencil">
          <path d="m211 163 18 14" stroke="#8c75c8" stroke-width="5" stroke-linecap="round"/>
          <path d="m228 176 3 7-8-3" fill="#f3c87e" stroke="#bb9659" stroke-width="1"/>
        </g>
        <g class="robot-thumb">
          <path d="M199 136q8-11 14-8l3 5 9-2q7 0 5 7l-6 14q-2 4-7 4h-13z" fill="#fff" stroke="#9cc8aa" stroke-width="2"/>
          <path d="m213 133 2-11q2-6 6-3l1 10" fill="#fff" stroke="#9cc8aa" stroke-width="2" stroke-linejoin="round"/>
          <path d="M201 139h25" stroke="#59b879" stroke-width="3" stroke-linecap="round"/>
        </g>
      </g>
      <path d="M20 183h280l-8 12H28z" fill="#bb9ce8"/>
      <path d="M27 183h266v6H27z" fill="#d9caf5"/>
      <g class="study-open-book">
        <path d="M105 170q27-10 54 0v19q-27-10-54 0zm54 0q27-10 54 0v19q-27-10-54 0z" fill="#fff" stroke="#b9a7df" stroke-width="2"/>
        <path d="M114 176q18-6 35 0m-35 6q18-6 35 0m20-6q18-6 35 0m-35 6q18-6 35 0" fill="none" stroke="#d2c8e4" stroke-width="1.5"/>
      </g>
      <g class="study-rest-sparkles" fill="#9a83d0">
        <path d="m88 97 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
        <circle cx="228" cy="111" r="3" fill="#75c695"/>
        <circle cx="98" cy="126" r="2" fill="#e1ba64"/>
      </g>
      <g class="celebration-badge">
        <circle cx="268" cy="50" r="18" fill="#3ec77b" stroke="#fff" stroke-width="3"/>
        <path d="m259 50 6 6 12-14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="celebration-sparkles" fill="#e3b94f">
        <path d="m83 83 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
        <path d="m226 42 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#8a72cb"/>
        <circle cx="236" cy="123" r="3" fill="#5bc486"/>
        <circle cx="91" cy="122" r="2.5" fill="#b59ae7"/>
      </g>
      <g class="celebration-confetti" stroke-linecap="round">
        <path d="m92 42 4 7m-12 10 7-2m127-3 5-6m17 51 7 3m-149 2-5 5" stroke="#45c77c" stroke-width="4"/>
        <path d="m111 57 5-6m107 83 5-5m-142 12 6 3" stroke="#aa91e0" stroke-width="4"/>
        <circle cx="103" cy="113" r="3" fill="#f1ca74"/><circle cx="241" cy="70" r="3" fill="#f1ca74"/>
      </g>
    </svg>`;
  }

  function studyRouteTasks(limit = 3) {
    const priorityScore = { high: 48, medium: 24, low: 0 };
    return tasks().filter(task => task.status !== 'completed').map(task => {
      const deadline = new Date(task.dueAt).getTime();
      const daysUntil = Number.isFinite(deadline) ? (deadline - Date.now()) / 86400000 : Infinity;
      const urgency = !Number.isFinite(daysUntil) ? 0 : daysUntil <= 0 ? 120 : Math.max(0, 100 - daysUntil * 4);
      return { task, daysUntil, score: (priorityScore[task.priority] || 0) + urgency };
    }).sort((a, b) => b.score - a.score || a.daysUntil - b.daysUntil).slice(0, limit);
  }

  function studyRouteReason(item, english) {
    if (item.daysUntil <= 0) return english ? 'Past due' : 'Entrega vencida';
    if (item.daysUntil <= 1) return english ? 'Due within 24 hours' : 'Entrega en menos de 24 h';
    if (item.daysUntil <= 3) return english ? 'Due soon' : 'Entrega próxima';
    if (item.task.priority === 'high') return english ? 'High priority' : 'Prioridad alta';
    return english ? 'Next by deadline' : 'Siguiente por fecha';
  }

  function taskbotRouteCard() {
    const english = app.user?.settings?.language === 'en';
    const route = studyRouteTasks();
    return `<section class="panel taskbot-route"><div class="panel-heading"><div><span class="eyebrow">${english ? 'TASKBOT · PERSONAL STUDY ROUTE' : 'TASKBOT · RUTA PERSONAL DE ESTUDIO'}</span><h2>${english ? 'Your next best steps' : 'Tus siguientes pasos'}</h2><p>${english ? 'Ranked on this device by deadline and priority—no AI call needed.' : 'Ordenados en este dispositivo por fecha y prioridad, sin enviar tus datos a una IA externa.'}</p></div><span class="route-spark" aria-hidden="true">✦</span></div>
      ${route.length ? `<ol class="study-route-list">${route.map((item, index) => `<li class="study-route-item"><span>${index + 1}</span><div><strong>${esc(item.task.title)}</strong><small>${esc(item.task.subject || (english ? 'No subject' : 'Sin materia'))} · ${esc(studyRouteReason(item, english))}</small></div><span class="tag">${Number(item.task.estimate || 0) ? `${Number(item.task.estimate)} min` : (english ? 'Time unset' : 'Tiempo sin definir')}</span></li>`).join('')}</ol><button class="button button-primary" data-action="start-study-route" data-id="${esc(route[0].task.id)}">${english ? 'Start with the top task' : 'Empezar por la primera tarea'} →</button>` : `<div class="route-empty">${english ? 'Your task list is clear. Add an activity and Taskbot will suggest a practical next step.' : 'No tienes tareas pendientes. Agrega una actividad y Taskbot te sugerirá por dónde empezar.'}</div>`}
    </section>`;
  }

  function homeTaskbotCard() {
    if (app.user?.settings?.hideHomeTaskbotCard) return '';
    return `<section class="home-taskbot-card"><button class="home-taskbot-dismiss" type="button" data-action="hide-home-taskbot" aria-label="Ocultar esta tarjeta">×</button><div class="home-taskbot-copy"><span class="eyebrow">TASKBOT · ASISTENTE DE VOZ</span><h2>¿Qué necesitas resolver?</h2><p>Toca a Taskbot y pregúntale por voz. También puedes escribirle si lo prefieres.</p><button class="button button-primary" type="button" data-action="chat-toggle">Hablar con Taskbot <span aria-hidden="true">🎙</span></button></div><button class="home-taskbot-avatar" type="button" data-action="chat-toggle" data-taskbot-mascot aria-label="Hablar con Taskbot" title="Hablar con Taskbot">${taskbotMascotLayers()}</button></section>`;
  }

  function homeView() {
    const pending = tasks().filter(item => item.status !== 'completed').length;
    const completed = completedTasks().length;
    const thisWeek = tasks().filter(item => {
      const due = new Date(item.dueAt);
      const now = new Date();
      const limit = new Date(now);
      limit.setDate(now.getDate() + 7);
      return item.status !== 'completed' && due >= new Date(now.toDateString()) && due <= limit;
    }).length;
    const average = currentAverage();
    const averageText = average === null ? '—' : `${average.toFixed(1)}%`;
    const first = (app.user.firstName || 'estudiante').split(' ')[0];
    return `<div class="welcome-row"><div class="welcome-copy"><span class="eyebrow">${esc(fmtDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase())}</span><h1>Hola, ${esc(first)} <span aria-hidden="true">👋</span></h1><p>Organiza tus tareas y alcanza tus metas.</p></div><div class="welcome-side"><div class="welcome-note"><span aria-hidden="true">🌟</span><div><strong>Recuerda:</strong><small>${esc(dailyPhrase())}</small></div></div><div class="heading-actions"><button class="button button-quiet" data-action="new-note">＋ Nota rápida</button><button class="button button-primary" data-action="new-task">＋ Nueva tarea</button></div></div></div>
      ${homeTaskbotCard()}
      ${taskbotRouteCard()}
      <section class="stat-grid" aria-label="Resumen de estudio">
        <article class="stat-card" style="--stat-tint:var(--mint)"><div class="stat-top"><span>Tareas completadas</span><span class="stat-icon">✓</span></div><strong>${completed}</strong><small>Un logro a la vez</small></article>
        <article class="stat-card" style="--stat-tint:var(--lavender)"><div class="stat-top"><span>Pendientes</span><span class="stat-icon">▦</span></div><strong>${pending}</strong><small>${thisWeek} durante los próximos 7 días</small></article>
        <article class="stat-card" style="--stat-tint:var(--peach)"><div class="stat-top"><span>Promedio actual</span><span class="stat-icon">★</span></div><strong>${averageText}</strong><small>${esc(currentTerm().replace('-', ' · '))}</small></article>
      </section>
      <div class="dashboard-grid"><div class="dashboard-main">
        <section class="panel"><div class="panel-heading"><div><h2>Lo que viene</h2><p>Tus próximas tareas, ordenadas por fecha</p></div><button class="text-button" data-view="tasks">Ver todas →</button></div><div class="task-list">${filteredTasks(5).length ? filteredTasks(5).map(item => taskRow(item)).join('') : emptyState('Todo despejado', 'Agrega una tarea para empezar a planear.', '＋')}</div></section>
        <section class="panel"><div class="panel-heading"><div><h2>Tu semana</h2><p>Un vistazo de lunes a domingo</p></div><button class="text-button" data-view="calendar">Abrir calendario →</button></div>${weekStrip()}</section>
      </div><div class="dashboard-side">
        ${miniCalendar()}
        <section class="panel insight-card"><span class="insight-emoji">🌱</span><h3>Un consejo amable</h3><p>${pending ? `Empieza por una tarea pequeña de tus ${pending} pendientes. Completarla ayuda a tomar impulso.` : 'Este es un buen momento para revisar tus notas o planear la próxima semana.'}</p><button class="text-button" data-action="focus">Probar modo concentración →</button></section>
        <section class="panel"><div class="panel-heading"><div><h2>Notas importantes</h2><p>Ideas para tener a mano</p></div><button class="text-button" data-view="notes">Ver notas →</button></div>${notes().filter(note => note.important).slice(0, 3).map(note => `<div class="session-row"><span>✦ ${esc(note.title)}</span><span>${esc(note.subject || 'General')}</span></div>`).join('') || '<div class="empty-state"><p>Tus notas importantes aparecerán aquí.</p></div>'}</section>
      </div></div>`;
  }

  function taskEmptyMarkup() {
    const english = app.user?.settings?.language === 'en';
    const hasTasks = tasks().length > 0;
    const hasPending = tasks().some(item => item.status !== 'completed');
    let title;
    let message;
    if (!hasTasks) {
      title = english ? 'Start organizing your activities.' : 'Comienza organizando tus actividades.';
      message = english ? 'Add your first task.' : 'Agrega tu primera tarea.';
    } else if (app.taskFilter === 'pending' && !hasPending && !app.taskSearch && app.taskSubjectFilter === 'all') {
      title = english ? 'All caught up!' : '¡Todo al día!';
      message = english ? 'You have no pending tasks.' : 'No tienes tareas pendientes.';
    } else {
      title = english ? 'No tasks in this view' : 'No hay tareas en esta vista';
      message = english ? 'Change the filters or add a new task.' : 'Cambia los filtros o agrega una nueva tarea.';
    }
    return `<section class="panel task-empty-panel"><img class="task-empty-mascot" src="./task-empty-mascot.png" alt="Robot de TaskPro estudiando y escribiendo en su cuaderno" width="514" height="570"><strong>${title}</strong><p>${message}</p>${!hasTasks ? `<button class="button button-primary" data-action="new-task">${english ? 'Add your first task' : 'Agregar mi primera tarea'}</button>` : ''}</section>`;
  }

  function taskView() {
    const list = filteredTasks();
    const grouped = new Map();
    list.forEach(task => {
      const subject = subjects().find(item => item.id === task.subjectId);
      const key = task.subjectId || '';
      if (!grouped.has(key)) grouped.set(key, { name: subject?.name || task.subject || 'Sin materia', tasks: [] });
      grouped.get(key).tasks.push(task);
    });
    const groups = [...grouped.values()].map(group => `<section class="task-subject-group"><h2>${esc(group.name)} <span>${group.tasks.length}</span></h2><div class="full-task-list">${group.tasks.map(task => taskRow(task, true)).join('')}</div></section>`).join('');
    const english = app.user?.settings?.language === 'en';
    const subjectFilter = `<label class="subject-task-filter"><span>${english ? 'Subject' : 'Materia'}</span><select id="task-subject-filter"><option value="all" ${app.taskSubjectFilter === 'all' ? 'selected' : ''}>${english ? 'All subjects' : 'Todas las materias'}</option><option value="" ${app.taskSubjectFilter === '' ? 'selected' : ''}>${english ? 'No subject' : 'Sin materia'}</option>${subjects().map(subject => `<option value="${esc(subject.id)}" ${app.taskSubjectFilter === subject.id ? 'selected' : ''}>${esc(subject.name)}</option>`).join('')}</select></label>`;
    const filters = english
      ? [['all', 'All'], ['pending', 'Pending'], ['in-progress', 'In progress'], ['completed', 'Completed'], ['high', 'High priority']]
      : [['all', 'Todas'], ['pending', 'Pendientes'], ['in-progress', 'En progreso'], ['completed', 'Completadas'], ['high', 'Prioridad alta']];
    return `<div class="page-heading"><div><span class="eyebrow">MANTÉN EL RITMO</span><h1>Mis tareas</h1><p>Todo lo que tienes pendiente, en un solo lugar.</p></div><div class="heading-actions"><button class="button button-primary" data-action="new-task">＋ Agregar tarea</button></div></div>
      <div class="panel subject-hint"><span>📚</span><p>Elige la materia al crear una tarea. <button class="text-button" data-view="subjects">Crear o administrar materias →</button></p></div>
      <form class="task-search" id="task-search-form" role="search"><label for="task-search-input">${english ? 'Find a task by name or subject' : 'Busca una tarea por nombre o materia'}</label><input id="task-search-input" type="search" value="${esc(app.taskSearch)}" placeholder="${english ? 'Task or subject name' : 'Nombre de tarea o materia'}" autocomplete="off"></form>
      <div class="filters-row" role="group" aria-label="Filtrar tareas">
        ${filters.map(([value,label]) => `<button class="filter-chip ${app.taskFilter === value ? 'active' : ''}" data-action="filter-tasks" data-filter="${value}">${label}</button>`).join('')}
        ${subjectFilter}
      </div>
      ${list.length ? groups : taskEmptyMarkup()}`;
  }

  function subjectsView() {
    const list = subjects();
    const english = app.user?.settings?.language === 'en';
    const title = english ? 'Subjects' : 'Materias';
    const description = english
      ? 'Create your subjects and select instructors from your directory.'
      : 'Crea tus materias y selecciona sus instructores desde el directorio.';
    const instructorLabel = english ? 'Instructor' : 'Instructor';
    const addLabel = english ? '＋ Add subject' : '＋ Agregar materia';
    const cards = list.map(subject => {
      const subjectTasks = tasks().filter(task => task.subjectId === subject.id);
      const subjectNotes = notes().filter(note => note.subjectId === subject.id || (!note.subjectId && normalizeChatText(note.subject || '') === normalizeChatText(subject.name)));
      return `<article class="subject-card" data-id="${esc(subject.id)}">
      <span class="subject-icon" aria-hidden="true">${subjectIcon(subject.name)}</span>
      <div class="subject-card-copy"><h2>${esc(subject.name)}</h2><p>${instructorLabel}: ${esc(subject.instructor || (english ? 'Not assigned' : 'Sin asignar'))}${subject.instructorId === app.user.settings?.defaultInstructorId && subject.instructorId ? ` · ${english ? 'Default' : 'Predeterminado'}` : ''}</p><small>${subjectTasks.length} ${english ? 'tasks' : 'tareas'} · ${subjectNotes.length} ${english ? 'notes' : 'apuntes'}</small><div class="subject-card-links"><button class="text-button" data-action="show-subject-tasks" data-id="${esc(subject.id)}">${english ? 'View tasks' : 'Ver tareas'}</button><button class="text-button" data-action="show-subject-notes" data-id="${esc(subject.id)}">${english ? 'View notes' : 'Ver apuntes'}</button><button class="text-button" data-action="new-subject-note" data-id="${esc(subject.id)}">${english ? '+ New note' : '+ Nuevo apunte'}</button></div></div>
      <div class="row-actions"><button data-action="edit-subject" data-id="${esc(subject.id)}" aria-label="${english ? 'Edit subject' : 'Editar materia'}" title="${english ? 'Edit' : 'Editar'}">✎</button><button data-action="trash-record" data-id="${esc(subject.id)}" aria-label="${english ? 'Delete subject' : 'Enviar materia a papelera'}" title="${english ? 'Delete' : 'Eliminar'}">⌫</button></div>
    </article>`;
    }).join('');
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'ORGANIZE YOUR CLASSES' : 'ORGANIZA TUS CLASES'}</span><h1>${title}</h1><p>${description}</p></div><div class="heading-actions"><button class="button button-quiet" data-view="instructors">${english ? 'Manage instructors' : 'Administrar instructores'}</button><button class="button button-primary" data-action="new-subject">${addLabel}</button></div></div>
      ${list.length ? `<section class="subject-grid">${cards}</section>` : `<section class="panel">${emptyState(english ? 'No subjects yet' : 'Aún no tienes materias', english ? 'Create a subject to select it when adding a task.' : 'Crea una materia para poder seleccionarla al agregar una tarea.', '📚')}</section>`}`;
  }

  function instructorsView() {
    const english = app.user?.settings?.language === 'en';
    const list = instructors();
    const selected = app.user.settings?.defaultInstructorId || '';
    const cards = list.map(instructor => {
      const assigned = subjects().filter(subject => subject.instructorId === instructor.id).length;
      const isDefault = selected === instructor.id;
      return `<article class="instructor-card" data-id="${esc(instructor.id)}"><span class="subject-icon" aria-hidden="true">♙</span><div class="instructor-card-copy"><strong>${esc(instructor.name)}</strong><small>${assigned} ${english ? 'subjects' : 'materias'}${isDefault ? ` · ${english ? 'default for all' : 'predeterminado para todas'}` : ''}</small></div><div class="row-actions"><button data-action="edit-instructor" data-id="${esc(instructor.id)}" aria-label="${english ? 'Edit instructor' : 'Editar instructor'}" title="${english ? 'Edit' : 'Editar'}">✎</button><button data-action="delete-instructor" data-id="${esc(instructor.id)}" aria-label="${english ? 'Delete instructor' : 'Eliminar instructor'}" title="${english ? 'Delete' : 'Eliminar'}">⌫</button></div></article>`;
    }).join('');
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'ACADEMIC DIRECTORY' : 'DIRECTORIO ACADÉMICO'}</span><h1>${english ? 'Instructors' : 'Instructores'}</h1><p>${english ? 'Register instructors once and assign them to your subjects.' : 'Registra cada instructor una sola vez y asígnalo a tus materias.'}</p></div><button class="button button-primary" data-action="new-instructor">＋ ${english ? 'Add instructor' : 'Agregar instructor'}</button></div>
      <div class="instructor-directory">      <section class="panel"><div class="panel-heading"><div><h2>${english ? 'Default instructor' : 'Instructor predeterminado'}</h2><p>${english ? 'New subjects will use this instructor automatically.' : 'Las materias nuevas usarán este instructor automáticamente.'}</p></div></div>
        <form id="default-instructor-form" class="default-instructor-form"><label class="settings-field">${english ? 'Use for all subjects' : 'Usar en todas las materias'}<select name="instructorId"><option value="">${english ? 'No shared default' : 'Sin instructor compartido'}</option>${list.map(item => `<option value="${esc(item.id)}" ${selected === item.id ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}</select></label><div class="form-actions"><button class="button button-soft" type="submit">${english ? 'Save default' : 'Guardar predeterminado'}</button><button class="button button-quiet" type="reset">${english ? 'Cancel' : 'Cancelar'}</button></div></form>
      </section><section class="panel"><div class="panel-heading"><div><h2>${english ? 'Your instructors' : 'Tus instructores'}</h2><p>${list.length} ${english ? 'registered' : 'registrados'}</p></div></div>${list.length ? `<div class="instructor-grid">${cards}</div>` : `<div class="empty-state"><p>${english ? 'Add an instructor to select them when creating a subject.' : 'Agrega un instructor para poder seleccionarlo al crear una materia.'}</p></div>`}</section></div>`;
  }

  function practicesView() {
    const english = app.user?.settings?.language === 'en';
    const entries = app.records
      .filter(record => record.type === 'practice' && !record.deleted)
      .sort((a, b) => `${b.practiceDate || ''}${b.createdAt || ''}`.localeCompare(`${a.practiceDate || ''}${a.createdAt || ''}`));
    const hours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
    const todayKey = dateKey(new Date());
    const selectedDate = app.selectedPracticeDate || todayKey;
    app.selectedPracticeDate = selectedDate;
    const target = Number(app.user.settings?.practiceTargetHours) || 900;
    const company = String(app.user.settings?.practiceCompany || '');
    const progress = Math.min(100, Math.round(hours / target * 100));
    const month = app.practiceMonth;
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - ((first.getDay() + 6) % 7));
    const monday = new Date(2024, 0, 1);
    const weekdays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(date);
    });
    const days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = dateKey(date);
      const dayHours = entries.filter(entry => entry.practiceDate === key).reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
      const classes = [
        key === selectedDate ? 'selected' : '',
        key === todayKey ? 'today' : '',
        date.getMonth() === month.getMonth() ? '' : 'outside-month'
      ].filter(Boolean).join(' ');
      const dateLabel = fmtDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      return `<button type="button" class="practice-day ${classes}" data-action="select-practice-day" data-date="${key}" aria-label="${esc(dateLabel)}${dayHours ? ` · ${dayHours} ${english ? 'hours' : 'horas'}` : ''}" aria-pressed="${key === selectedDate}"><span>${date.getDate()}</span>${dayHours ? `<small>${dayHours.toLocaleString(dateLocale())} h</small>` : ''}</button>`;
    }).join('');
    const selectedEntries = entries.filter(entry => entry.practiceDate === selectedDate);
    const selectedLabel = fmtDate(dateFromKey(selectedDate), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const dayHours = selectedEntries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
    const rows = selectedEntries.map(entry => {
      const shiftLabel = entry.shift === 'morning'
        ? (english ? 'Morning' : 'Mañana')
        : entry.shift === 'afternoon'
          ? (english ? 'Afternoon' : 'Tarde')
          : (english ? 'Shift not specified' : 'Jornada no especificada');
      return `<article class="practice-entry" data-id="${esc(entry.id)}"><div class="practice-entry-head"><div><strong>${esc(entry.activity || entry.title || '')}</strong><p>${esc(entry.company || '')}${entry.supervisor ? ` · ${english ? 'Supervisor' : 'Instructor o supervisor'}: ${esc(entry.supervisor)}` : ''}</p></div><div class="practice-entry-actions"><span class="tag">${shiftLabel}</span><strong>${Number(entry.hours).toLocaleString(dateLocale())} h</strong><button class="icon-quiet" data-action="trash-record" data-id="${esc(entry.id)}" aria-label="${english ? 'Move entry to trash' : 'Enviar registro a la papelera'}" title="${english ? 'Delete' : 'Eliminar'}">⌫</button></div></div>${entry.notes ? `<p>${esc(entry.notes)}</p>` : ''}</article>`;
    }).join('');
    const monthLabel = new Intl.DateTimeFormat(dateLocale(), { month: 'long', year: 'numeric' }).format(month);
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'LEARN THROUGH EXPERIENCE' : 'APRENDE EN LA EXPERIENCIA'}</span><h1>${english ? 'Work placement' : 'Prácticas empresariales'}</h1><p>${english ? 'Keep track of your workplace activities and hours.' : 'Lleva el registro de tus actividades y horas en la empresa.'}</p></div></div>
      <section class="panel practice-summary"><div class="practice-total"><span class="stat-icon practice-time-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></span><div><strong>${hours.toLocaleString(dateLocale())} / ${target}</strong><small>${english ? 'hours completed / target' : 'horas registradas / meta'}</small><div class="practice-progress" role="progressbar" aria-label="${english ? 'Practice hour progress' : 'Progreso de horas de práctica'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div></div></div>
        <form id="practice-company-form" class="practice-preference-form"><label>${english ? 'Company name for your work placement' : 'Nombre de la empresa de prácticas'}<input name="company" maxlength="100" value="${esc(company)}" required placeholder="${english ? 'Set once; used for every workday' : 'Se define una vez y se usa en cada jornada'}"></label><div class="form-actions"><button class="button button-soft" type="submit">${english ? 'Save company' : 'Guardar empresa'}</button><button class="button button-quiet" type="reset">${english ? 'Cancel' : 'Cancelar'}</button></div></form>
        <form id="practice-target-form" class="practice-target-form"><label>${english ? 'Your hour target (max 900)' : 'Meta de horas (máximo 900)'}<input name="target" type="number" min="1" max="900" step="1" value="${target}" required></label><div class="form-actions"><button class="button button-soft" type="submit">${english ? 'Save target' : 'Guardar meta'}</button><button class="button button-quiet" type="reset">${english ? 'Cancel' : 'Cancelar'}</button></div></form>
      </section>
      <section class="panel"><div class="practice-calendar-toolbar"><button class="icon-button" data-action="practice-month-prev" aria-label="${english ? 'Previous month' : 'Mes anterior'}">‹</button><h2 class="practice-month-title">${esc(monthLabel)}</h2><button class="icon-button" data-action="practice-month-next" aria-label="${english ? 'Next month' : 'Mes siguiente'}">›</button><button class="text-button" data-action="practice-month-today">${english ? 'Today' : 'Hoy'}</button></div>
        <div class="practice-calendar" role="grid" aria-label="${english ? 'Practice hours calendar' : 'Calendario de horas de práctica'}">${weekdays.map(day => `<span class="practice-weekday" role="columnheader">${esc(day)}</span>`).join('')}${days}</div>
      </section>
      <div class="practice-day-layout"><section class="panel"><div class="panel-heading"><div><h2>${esc(selectedLabel)}</h2><p>${dayHours.toLocaleString(dateLocale())} ${english ? 'hours logged' : 'horas registradas'} · ${selectedEntries.length} ${english ? 'work periods' : 'jornadas'}</p></div></div>
        <div class="practice-entry-list">${rows || `<div class="practice-empty">${english ? 'No hours recorded for this day. Select a work period to add an entry.' : 'No hay horas registradas este día. Elige la jornada y agrega un registro.'}</div>`}</div>
      </section><section class="panel"><div class="panel-heading"><div><h2>${english ? 'Add hours to this day' : 'Agregar horas a este día'}</h2><p>${esc(selectedLabel)}</p></div></div>
        <form id="practice-form" class="practice-form">
          <p class="practice-company-current">${english ? 'Company' : 'Empresa'}: <strong>${esc(company || (english ? 'Set a company above first' : 'Configura primero la empresa arriba'))}</strong></p>
          <label class="settings-field">${english ? 'Work period' : 'Jornada'}<select name="shift" required><option value="morning">${english ? 'Morning' : 'Mañana'}</option><option value="afternoon">${english ? 'Afternoon' : 'Tarde'}</option></select></label>
          <label class="settings-field">${english ? 'Activity or learning' : 'Actividad o aprendizaje'}<input name="activity" required maxlength="160" placeholder="${english ? 'What did you work on?' : '¿En qué trabajaste?'}"></label>
          <label class="settings-field">${english ? 'Hours (max 24 per day)' : 'Horas (máximo 24 por día)'}<input name="hours" type="number" min="0.25" max="24" step="0.25" required placeholder="Ej. 4"></label>
          <label class="settings-field">${english ? 'Instructor or supervisor (optional)' : 'Instructor o supervisor (opcional)'}<input name="supervisor" maxlength="100"></label>
          <label class="settings-field">${english ? 'Notes (optional)' : 'Notas (opcional)'}<textarea name="notes" rows="3" maxlength="500"></textarea></label>
          <div class="practice-form-actions"><button class="button button-quiet" type="reset">${english ? 'Cancel' : 'Cancelar'}</button><button class="button button-primary" type="submit">${english ? 'Save work period' : 'Guardar jornada'}</button></div>
        </form>
      </section></div>`;
  }

  function guideView() {
    const english = app.user?.settings?.language === 'en';
    const content = TASKPRO_GUIDE.map(section => `<article class="guide-card"><h2>${esc(section.title[english ? 'en' : 'es'])}</h2><p>${esc(section.body[english ? 'en' : 'es'])}</p></article>`).join('');
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'TASKPRO HELP' : 'AYUDA DE TASKPRO'}</span><h1>${english ? 'User guide' : 'Guía de uso'}</h1><p>${english ? 'Learn how the app works, and ask Taskbot for help whenever you need it.' : 'Conoce cómo funciona la app y pregúntale a Taskbot cuando necesites ayuda.'}</p></div><div class="heading-actions"><button class="button button-primary" data-action="ask-taskpro-help">${english ? 'Ask Taskbot' : 'Preguntar a Taskbot'} ✦</button><button class="button button-quiet" data-action="help-email">${english ? 'Contact support' : 'Contactar soporte'}</button></div></div>
      <section class="guide-grid">${content}</section>`;
  }

  function calendarView() {
    const year = app.month.getFullYear();
    const month = app.month.getMonth();
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - offset);
    const count = 42;
    const events = tasks().filter(item => item.status !== 'completed').map(item => ({ date: new Date(item.dueAt), title: item.title, priority: item.priority, type: 'task' }))
      .concat(notes().filter(note => note.important && note.remindAt).map(note => ({ date: new Date(note.remindAt), title: note.title, type: 'note' })));
    const monday = new Date(2024, 0, 1);
    const days = Array.from({ length: 7 }, (_, index) => {
      const weekday = new Date(monday);
      weekday.setDate(monday.getDate() + index);
      return new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(weekday);
    });
    const cells = Array.from({ length: count }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const dayEvents = events.filter(event => !Number.isNaN(event.date.getTime()) && event.date.toDateString() === date.toDateString());
      const classes = `${date.getMonth() === month ? '' : 'muted'} ${date.toDateString() === new Date().toDateString() ? 'today' : ''}`;
      return `<div class="calendar-cell ${classes}"><span class="calendar-date">${date.getDate()}</span>${dayEvents.slice(0, 3).map(event => `<div class="calendar-event ${event.type === 'note' ? 'note' : event.priority === 'high' ? 'high' : ''}" title="${esc(event.title)}">${esc(event.title)}</div>`).join('')}</div>`;
    }).join('');
    return `<div class="page-heading"><div><span class="eyebrow">PLANEA CON CALMA</span><h1>Calendario</h1><p>Entregas y recordatorios en una vista mensual.</p></div><button class="button button-primary" data-action="new-task">＋ Nueva tarea</button></div>
      <section class="panel"><div class="calendar-toolbar"><button class="icon-button" data-action="month-prev" aria-label="Mes anterior">‹</button><h2>${esc(new Intl.DateTimeFormat(dateLocale(), { month: 'long', year: 'numeric' }).format(app.month))}</h2><button class="icon-button" data-action="month-next" aria-label="Mes siguiente">›</button></div><div class="calendar-grid">${days.map(day => `<div class="calendar-cell calendar-weekday">${day}</div>`).join('')}${cells}</div></section>`;
  }

  function noteView() {
    let list = notes().sort((a, b) => Number(Boolean(b.important)) - Number(Boolean(a.important)) || String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    if (app.query) list = list.filter(note => `${note.title} ${note.body} ${note.subject}`.toLowerCase().includes(app.query.toLowerCase()));
    if (app.noteFilter === 'important') list = list.filter(note => note.important);
    if (app.noteSubjectFilter !== 'all') {
      const subject = subjects().find(item => item.id === app.noteSubjectFilter);
      list = list.filter(note => note.subjectId === app.noteSubjectFilter || (!note.subjectId && subject && normalizeChatText(note.subject || '') === normalizeChatText(subject.name)));
    }
    const english = app.user?.settings?.language === 'en';
    const filters = [['all', english ? 'All notes' : 'Todas'], ['important', english ? 'Important' : 'Importantes']];
    const subjectFilters = `<button class="filter-chip ${app.noteSubjectFilter === 'all' ? 'active' : ''}" data-action="filter-notes-subject" data-id="all">${english ? 'All subjects' : 'Todas las materias'}</button>${subjects().map(subject => `<button class="filter-chip ${app.noteSubjectFilter === subject.id ? 'active' : ''}" data-action="filter-notes-subject" data-id="${esc(subject.id)}">${esc(subject.name)}</button>`).join('')}`;
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'YOUR IDEAS, ALWAYS AT HAND' : 'TUS IDEAS, SIEMPRE A MANO'}</span><h1>${english ? 'Notes' : 'Notas'}</h1><p>${english ? 'Notes are saved when you press Save.' : 'Las notas se guardan al pulsar Guardar.'}</p></div><button class="button button-primary" data-action="new-note">＋ ${english ? 'New note' : 'Nueva nota'}</button></div>
      <div class="notes-filters" role="group" aria-label="${english ? 'Filter notes' : 'Filtrar notas'}">${filters.map(([value, label]) => `<button class="filter-chip ${app.noteFilter === value ? 'active' : ''}" data-action="filter-notes" data-filter="${value}" aria-pressed="${app.noteFilter === value}">${label}</button>`).join('')}${subjectFilters}</div>
      ${list.length ? `<div class="note-grid">${list.map(note => `<article class="note-card ${note.important ? 'important' : ''}" data-id="${esc(note.id)}"><small>${esc(note.subject || (english ? 'General' : 'General'))} · ${esc(fmtDate(note.updatedAt))}</small>${note.important ? `<span class="note-important-badge">${english ? '★ IMPORTANT' : '★ IMPORTANTE'}</span>` : ''}<h3>${esc(note.title)}</h3><p>${esc(note.body || (english ? 'No content yet.' : 'Sin contenido todavía.'))}</p><div class="note-actions"><button class="icon-quiet" data-action="edit-note" aria-label="${english ? 'Edit note' : 'Editar nota'}">✎</button><button class="icon-quiet" data-action="trash-record" aria-label="${english ? 'Move note to trash' : 'Enviar nota a papelera'}">⌫</button></div></article>`).join('')}</div>` : `<section class="panel">${emptyState(english ? 'No notes in this view' : 'No hay notas en esta vista', app.noteFilter === 'important' ? (english ? 'Mark a note as important to see it here.' : 'Marca una nota como importante para verla aquí.') : (english ? 'Create a note to save ideas, study notes, or links.' : 'Crea una nota para guardar ideas, apuntes o enlaces.'), '▧')}</section>`}`;
  }

  function localDateInput(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function dayBlocks(date = localDateInput()) {
    return active('day-block').filter(block => block.date === date && timeToMinutes(block.startTime) !== null && timeToMinutes(block.endTime) !== null && timeToMinutes(block.endTime) > timeToMinutes(block.startTime))
      .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
  }

  function timeToMinutes(value) {
    if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
    return Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  }

  function blockDuration(block) {
    const start = timeToMinutes(block.startTime);
    const end = timeToMinutes(block.endTime);
    return start === null || end === null ? 0 : Math.max(0, end - start);
  }

  function plannerView() {
    const english = app.user?.settings?.language === 'en';
    const date = app.planDate || localDateInput();
    app.planDate = date;
    const blocks = dayBlocks(date);
    const planned = blocks.reduce((sum, block) => sum + blockDuration(block), 0);
    const categories = [
      ['class', english ? 'Classes' : 'Clases'],
      ['study', english ? 'Study' : 'Estudio'],
      ['task', english ? 'Tasks' : 'Tareas'],
      ['exam', english ? 'Exams' : 'Exámenes'],
      ['break', english ? 'Rest' : 'Descanso']
    ];
    const summaries = categories.map(([type, label]) => {
      const minutes = blocks.filter(block => block.category === type).reduce((sum, block) => sum + blockDuration(block), 0);
      const actual = blocks.filter(block => block.category === type && block.completed)
        .reduce((sum, block) => sum + Number(block.actualMinutes || blockDuration(block)), 0);
      return `<div class="planner-summary-item"><span>${label}</span><strong>${(minutes / 60).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })} h</strong><small>${english ? 'Actual completed' : 'Real completado'}: ${(actual / 60).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })} h</small></div>`;
    }).join('');
    const rows = blocks.map(block => {
      const duration = blockDuration(block);
      const subject = subjects().find(item => item.id === block.subjectId)?.name || block.subject || '';
      const task = block.taskId ? tasks().find(item => item.id === block.taskId) : null;
      const actual = Number(block.actualMinutes || 0);
      return `<article class="planner-block ${block.completed ? 'is-completed' : ''}" data-id="${esc(block.id)}"><div class="planner-block-time"><strong>${esc(block.startTime)}</strong><span>${esc(block.endTime)}</span></div><div class="planner-block-copy"><span class="planner-category ${esc(block.category)}">${esc((categories.find(([key]) => key === block.category) || ['', english ? 'Activity' : 'Actividad'])[1])}</span><h3>${esc(block.title)}</h3><small>${esc(subject || (english ? 'General' : 'Sin materia'))} · ${Math.floor(duration / 60)} h ${duration % 60} min ${english ? 'planned' : 'planeados'}${task ? ` · ${english ? 'Task' : 'Tarea'}: ${esc(task.title)}` : ''}${block.completed ? ` · ${english ? 'Actual' : 'Real'}: ${Math.floor(actual / 60)} h ${actual % 60} min` : block.startedAt ? ` · ${english ? 'In progress since' : 'En curso desde'} ${esc(fmtDate(block.startedAt, { timeStyle: 'short' }))}` : ''}</small>${block.notes ? `<p>${esc(block.notes)}</p>` : ''}</div><div class="planner-block-actions">${block.completed ? `<span class="tag">${english ? 'Done' : 'Completado'}</span>` : block.startedAt ? `<button class="button button-soft button-small" data-action="finish-day-block" data-id="${esc(block.id)}">${english ? 'Finish' : 'Finalizar'}</button>` : `<button class="button button-soft button-small" data-action="start-day-block" data-id="${esc(block.id)}">${english ? 'Start' : 'Iniciar'}</button>`}<button class="icon-quiet" data-action="edit-day-block" data-id="${esc(block.id)}" aria-label="${english ? 'Edit block' : 'Editar bloque'}">✎</button><button class="icon-quiet" data-action="trash-record" data-id="${esc(block.id)}" aria-label="${english ? 'Delete block' : 'Eliminar bloque'}">⌫</button></div></article>`;
    }).join('');
    const totalActual = blocks.filter(block => block.completed).reduce((sum, block) => sum + Number(block.actualMinutes || blockDuration(block)), 0);
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'A DAY THAT FITS YOUR LIFE' : 'UN DÍA A TU MEDIDA'}</span><h1>${english ? 'Day planner' : 'Plan del día'}</h1><p>${english ? 'Plan classes, study, tasks, exams, and rest; track actual time as you finish.' : 'Organiza clases, estudio, tareas, exámenes y descanso; registra el tiempo real al finalizar.'}</p></div></div>
      <section class="panel planner-controls"><label>${english ? 'Choose a day' : 'Elige un día'}<input id="planner-date" type="date" value="${esc(date)}"></label><div class="heading-actions"><button class="button button-primary" data-action="new-day-block">${english ? '+ Add block' : '+ Agregar bloque'}</button></div></section>
      <section class="planner-summary-grid">${summaries}<div class="planner-summary-item planner-total"><span>${english ? 'Planned' : 'Planeado'}</span><strong>${(planned / 60).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })} h</strong></div><div class="planner-summary-item planner-total"><span>${english ? 'Actual completed' : 'Real completado'}</span><strong>${(totalActual / 60).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })} h</strong></div></section>
      <section class="panel planner-timeline"><div class="panel-heading"><div><h2>${esc(fmtDate(dateFromKey(date), { weekday: 'long', month: 'long', day: 'numeric' }))}</h2><p>${blocks.length} ${english ? 'blocks' : 'bloques'} · ${english ? 'actual time is recorded when you finish a block' : 'el tiempo real se registra al finalizar un bloque'}</p></div></div>${blocks.length ? `<div class="planner-block-list">${rows}</div>` : emptyState(english ? 'No blocks planned' : 'No hay bloques planeados', english ? 'Add your first activity to the plan.' : 'Agrega tu primera actividad al plan.', '◷')}</section>`;
  }

  function showDayBlockModal(existing) {
    const { form } = showModal('day-block-modal-template', formNode => {
      const subjectSelect = formNode.elements.namedItem('subjectId');
      subjectSelect.replaceChildren(new Option('General / Sin materia', ''));
      subjects().forEach(subject => subjectSelect.add(new Option(subject.name, subject.id)));
      const defaults = existing || {
        date: app.planDate || localDateInput(),
        category: 'study',
        startTime: '09:00',
        endTime: '10:00'
      };
      ['id', 'taskId', 'title', 'category', 'date', 'startTime', 'endTime', 'notes'].forEach(name => {
        const field = formNode.elements.namedItem(name);
        if (field) field.value = defaults[name] || '';
      });
      subjectSelect.value = defaults.subjectId || '';
      if (existing) $('#day-block-modal-title', formNode.closest('.modal-card')).textContent = 'Editar bloque';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const start = timeToMinutes(values.startTime);
      const end = timeToMinutes(values.endTime);
      if (start === null || end === null) return toast('Indica una hora válida para el bloque.');
      if (end <= start) return toast('La hora de fin debe ser posterior a la hora de inicio.');
      const overlaps = dayBlocks(values.date).some(block => block.id !== existing?.id
        && start < timeToMinutes(block.endTime)
        && end > timeToMinutes(block.startTime));
      if (overlaps) return toast('Este horario se cruza con otro bloque del plan.');
      const subject = subjects().find(item => item.id === values.subjectId);
      const record = {
        ...(existing || {}),
        id: existing?.id || newId(),
        type: 'day-block',
        userId: app.user.document,
        title: values.title.trim(),
        category: values.category,
        subjectId: subject?.id || '',
        subject: subject?.name || '',
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
        notes: values.notes.trim(),
        taskId: values.taskId || '',
        completed: Boolean(existing?.completed),
        createdAt: existing?.createdAt || nowIso(),
        deleted: false
      };
      try {
        await saveRecord(record);
      } catch (error) {
        return toast(`No se guardó el bloque: ${error.message}`);
      }
      $('#modal-root').replaceChildren();
      app.planDate = values.date;
      render();
      toast('Bloque guardado en tu plan.');
    });
  }

  async function startDayBlock(id) {
    const block = app.records.find(item => item.id === id && item.type === 'day-block' && !item.deleted);
    if (!block || block.completed) return;
    block.startedAt = nowIso();
    await saveRecord(block);
    render();
  }

  async function finishDayBlock(id) {
    const block = app.records.find(item => item.id === id && item.type === 'day-block' && !item.deleted);
    if (!block || block.completed) return;
    if (!block.startedAt) return toast('Inicia el bloque antes de finalizarlo para registrar el tiempo real.');
    block.completed = true;
    block.completedAt = nowIso();
    block.actualMinutes = Math.max(1, Math.round((Date.now() - new Date(block.startedAt).getTime()) / 60000));
    await saveRecord(block);
    render();
    toast(`Bloque completado: ${block.actualMinutes} minutos registrados.`);
  }

  function attachmentItems() {
    const files = [];
    for (const task of tasks()) for (const file of task.attachments || []) files.push({ ...file, taskId: task.id, taskTitle: task.title, subject: task.subject });
    for (const file of active('file')) files.push(file);
    return files.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  function libraryView() {
    const files = attachmentItems().filter(file => !app.query || `${file.name} ${file.subject} ${file.taskTitle}`.toLowerCase().includes(app.query.toLowerCase()));
    return `<div class="page-heading"><div><span class="eyebrow">TUS MATERIALES</span><h1>Biblioteca</h1><p>Archivos guardados en tu dispositivo, organizados por actividad.</p></div><button class="button button-primary" data-action="upload-file">↑ Subir archivo</button></div>
      <section class="panel"><div class="panel-heading"><div><h2>Archivos y fotografías</h2><p>PDF, Office, texto e imágenes · máximo 8 MB por archivo.</p></div><span class="tag">${files.length} archivos</span></div>
      ${files.length ? `<div class="file-list">${files.map(file => `<div class="file-row" data-file-id="${esc(file.id || '')}" data-task-id="${esc(file.taskId || '')}"><span class="file-icon">${String(file.mimeType || file.type || '').startsWith('image/') ? '▧' : '▱'}</span><div><strong>${esc(file.name)}</strong><small>${esc(file.subject || 'Sin materia')} · ${esc(file.taskTitle || 'Biblioteca')} · ${esc(fmtDate(file.createdAt))}</small></div><span class="tag">${esc(formatBytes(file.size || file.blob?.size || 0))}</span><div class="row-actions"><button data-action="preview-file" aria-label="Vista previa de ${esc(file.name)}" title="Vista previa"><svg class="icon-eye" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/></svg></button><button data-action="download-file" aria-label="Descargar ${esc(file.name)}" title="Descargar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 19h16"/></svg></button>${file.taskId ? '' : `<button data-action="delete-file" aria-label="Enviar archivo a papelera" title="Enviar a papelera"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6"/></svg></button>`}</div></div>`).join('')}</div>` : emptyState('Tu biblioteca está vacía', 'Adjunta archivos a una tarea o sube materiales aquí.', '▱')}
      </section><input id="library-upload" class="hidden" type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg,.webp">`;
  }

  function formatBytes(bytes) {
    if (!bytes) return '—';
    return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function studyMinutes() {
    return active('study').filter(session => session.completed !== false).reduce((total, session) => total + Number(session.minutes || 0), 0);
  }

  function studyView() {
    const sessions = active('study').filter(session => session.completed !== false);
    const recent = sessions.slice(0, 8);
    const studyDuration = configuredStudyMinutes();
    const spotifyUrl = app.user.settings?.spotifyUrl || '';
    const spotify = spotifyEmbedInfo(spotifyUrl);
    const youtubeUrl = app.user.settings?.youtubeUrl || '';
    const youtube = youtubeEmbedInfo(youtubeUrl);
    const cycle = app.isRest ? (app.cycles % 4 || 4) : (app.cycles % 4) + 1;
    const timerDuration = (app.isRest ? breakMinutes() : (app.activeStudyMinutes || studyDuration)) * 60;
    const timerProgress = Math.round(Math.max(0, Math.min(1, 1 - app.secondsLeft / timerDuration)) * 100);
    const selectedMusic = app.musicTracks.some(track => track.id === app.currentMusicId)
      ? app.currentMusicId
      : app.musicTracks[0]?.id || '';
    const spotifyNote = spotify?.type === 'playlist'
      ? 'El reproductor conserva el orden de la playlist. Si está activado Aleatorio, desactívalo en Spotify. La duración de cada pista depende de las reglas y la cuenta de Spotify.'
      : 'Spotify aplica sus propias restricciones de cuenta y disponibilidad; algunas pistas pueden reproducirse solo como muestra.';
    return `<div class="page-heading study-page-heading"><div><span class="eyebrow">CONCENTRACIÓN CON PAUSAS</span><h1>Tiempo de estudio</h1><p>Estudia en bloques y registra tu avance por materia.</p></div></div>
      <section class="panel pomodoro-hero${app.isRest ? ' is-rest' : ''}" aria-label="Modo Concentración">
        <div class="pomodoro-hero-head"><span class="pomodoro-emblem" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l3 2M9 2h6m-3 0v3"></path></svg></span><div><span class="eyebrow">TU ESPACIO DE ESTUDIO</span><h2>Modo Concentración</h2></div><span id="timer-state" class="pomodoro-state">${app.isRest ? 'En descanso' : app.timer ? 'En curso' : 'Listo para empezar'}</span></div>
        <div class="pomodoro-stage"><div class="pomodoro-mascot"><img class="study-mascot-gif" src="./pomodoro-robot.gif" alt="Robotito estudiando feliz con su libro"></div><div class="pomodoro-clock"><div class="timer-ring"><span class="timer-time" id="timer-display" aria-live="polite">${formatTimer(app.secondsLeft)}</span></div><span class="timer-mode" id="timer-mode">${app.isRest ? `Descanso${app.cycles % 4 === 0 ? ' largo' : ''} · ${breakMinutes()} minutos` : `Bloque de estudio · ciclo ${cycle} de 4 · ${app.activeStudyMinutes || studyDuration} min`}</span><span class="pomodoro-clock-caption">Tu tiempo, a tu ritmo</span></div></div>
        <div class="pomodoro-stats"><div class="pomodoro-stat"><span aria-hidden="true">◷</span><div><small>Tiempo estudiado</small><strong id="study-minutes">${studyMinutes()} min</strong></div></div><div class="pomodoro-stat"><span aria-hidden="true">↻</span><div><small>Ciclo actual</small><strong id="timer-cycle">${cycle} de 4</strong></div></div><div class="pomodoro-stat"><span aria-hidden="true">◌</span><div><small>Progreso del bloque</small><strong id="timer-progress-text">${timerProgress}%</strong></div></div></div>
        <div class="pomodoro-controls"><div class="timer-actions"><button class="button button-primary" data-action="timer-toggle" id="timer-toggle">${app.timer ? 'Pausar' : 'Iniciar'}</button><button class="button button-quiet" data-action="timer-reset">Reiniciar</button></div><button class="button button-soft" data-action="focus">◎ Enfocarme en una tarea</button></div>
      </section>
      <div class="study-support-layout"><section class="panel study-history-panel"><div class="panel-heading"><div><h2>Duración e historial</h2><p>Las sesiones completadas se guardan por materia.</p></div></div><label class="settings-field">Duración de estudio (minutos)<input id="study-duration" type="number" min="1" max="1440" step="1" value="${studyDuration}"></label><small class="study-duration-hint">De 1 a 1440 minutos. El cambio se aplica al siguiente bloque.</small><div class="form-actions"><button class="button button-soft" data-action="save-study-duration">Guardar duración</button><button class="button button-quiet" data-action="cancel-study-duration">Cancelar</button></div><div class="panel-heading study-history-heading"><div><h2>Sesiones completadas</h2><p>${sessions.length} sesiones registradas</p></div></div>${recent.length ? `<div class="session-history">${recent.map(session => `<div class="session-row"><span>${esc(session.subject || 'Estudio libre')} · ${esc(fmtDate(session.createdAt))}</span><strong>${Number(session.minutes)} min</strong></div>`).join('')}</div>` : `<div class="empty-state"><p>Las sesiones completadas aparecerán aquí.</p></div>`}</section>
      <section class="panel study-media-panel"><div class="study-playlist youtube-playlist"><div class="panel-heading"><div><h2>YouTube / YouTube Music</h2><p>Reproduce videos y playlists completos gratis en el reproductor oficial; puede haber anuncios o restricciones.</p></div><span class="youtube-mark" aria-hidden="true">▶</span></div>
        <form id="youtube-form" class="spotify-connect-form"><label>Enlace de una canción, video o playlist<input name="youtubeUrl" type="url" required maxlength="500" autocomplete="url" placeholder="https://music.youtube.com/watch?v=..." value="${esc(youtubeUrl)}"></label><div class="spotify-form-actions"><button class="button button-soft button-small" type="submit">${youtube ? 'Actualizar enlace' : 'Conectar YouTube'}</button><button class="button button-quiet button-small" type="button" data-action="youtube-disconnect" ${youtube ? '' : 'disabled'}>Desconectar</button></div></form>
        ${youtube ? `<iframe class="youtube-embed" title="Reproductor oficial de YouTube" src="${esc(youtube.src)}" width="100%" height="${youtube.height}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a class="spotify-open-link" href="${esc(youtube.canonicalUrl)}" target="_blank" rel="noopener noreferrer">Abrir en YouTube ↗</a><p class="spotify-playback-note">La reproducción completa depende de la disponibilidad del video, el país y las reglas de YouTube; pueden aparecer anuncios.</p>` : `<p class="music-empty">Pega un enlace de YouTube o YouTube Music. No requiere una API de pago; la disponibilidad y los anuncios dependen de YouTube.</p>`}
      </div>
      <div class="study-playlist spotify-playlist"><div class="panel-heading"><div><h2>Spotify</h2><p>Conecta una canción, álbum o playlist en el reproductor oficial.</p></div><span class="spotify-mark" aria-hidden="true"><svg class="spotify-icon" viewBox="0 0 24 24"><path d="M4.6 8.8c4.6-1.4 10.2-.8 14.3 1.5M5.2 12.1c3.8-1.1 8.5-.6 11.6 1.2M6 15.4c2.8-.8 5.9-.3 8 .9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span></div>
        <form id="spotify-form" class="spotify-connect-form"><label>Enlace compartido de Spotify<input name="spotifyUrl" type="url" required maxlength="300" autocomplete="url" placeholder="https://open.spotify.com/playlist/..." value="${esc(spotifyUrl)}"></label><div class="spotify-form-actions"><button class="button button-soft button-small" type="submit">${spotify ? 'Actualizar enlace' : 'Conectar reproductor'}</button><button class="button button-quiet button-small" type="button" data-action="spotify-disconnect" ${spotify ? '' : 'disabled'}>Desconectar</button></div></form>
        ${spotify ? `<iframe class="spotify-embed" title="Reproductor oficial de Spotify" src="${esc(spotify.src)}" width="100%" height="${spotify.height}" loading="eager" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe><a class="spotify-open-link" href="${esc(spotify.canonicalUrl)}" target="_blank" rel="noopener noreferrer">${spotify.type === 'playlist' ? 'Abrir playlist en Spotify ↗' : 'Abrir en Spotify ↗'}</a><p class="spotify-playback-note">${spotifyNote}</p>` : `<p class="music-empty">Pega el enlace de Spotify. Inicia sesión en el reproductor si lo solicita; para escuchar la playlist completa, abre Spotify y usa una cuenta compatible. TaskPro no puede omitir las restricciones del servicio.</p>`}
      </div>
      <div class="study-playlist local-playlist"><div class="panel-heading"><div><h2>Música local sin conexión</h2><p>Opcional: agrega archivos de audio de tu dispositivo.</p></div></div><label class="music-upload">＋ Agregar canciones<input id="music-upload" type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.webm,.flac" multiple></label>
        <div class="music-player"><select id="music-track-select" aria-label="Seleccionar canción">${app.musicTracks.length ? app.musicTracks.map(track => `<option value="${esc(track.id)}" ${selectedMusic === track.id ? 'selected' : ''}>${esc(track.name)}</option>`).join('') : '<option value="">Agrega canciones a tu playlist</option>'}</select><button class="button button-quiet button-small" data-action="music-toggle" ${app.musicTracks.length ? '' : 'disabled'}>Reproducir</button><button class="button button-quiet button-small" data-action="music-next" aria-label="Siguiente canción" ${app.musicTracks.length ? '' : 'disabled'}>Siguiente →</button></div>
        ${app.musicTracks.length ? `<div class="music-track-list">${app.musicTracks.map(track => `<div class="music-track"><span>${esc(track.name)} <small>${formatBytes(track.size)}</small></span><div class="music-track-actions"><button class="icon-quiet" data-action="music-remove" data-id="${esc(track.id)}" aria-label="Quitar ${esc(track.name)} de la playlist">×</button></div></div>`).join('')}</div>` : '<p class="music-empty">Tus canciones se sincronizan con tu cuenta y quedan disponibles sin conexión; son independientes del sonido fijo de TaskPro.</p>'}
      </div></section></div>`;
  }

  function subjectIcon(subject) {
    const name = normalizeChatText(subject || '');
    if (/matemat|calculo|algebra|geometr/.test(name)) return '📐';
    if (/cienc|quim|fisic|biolog/.test(name)) return '🧪';
    if (/espanol|literatur|lectur|lengua/.test(name)) return '📖';
    if (/ingles|idioma|language/.test(name)) return '🌎';
    if (/historia|social|geograf|politic/.test(name)) return '🗺️';
    if (/arte|artist|dibujo|musica/.test(name)) return '🎨';
    if (/tecnolog|informat|comput|program/.test(name)) return '💻';
    return '📚';
  }

  function gradeView() {
    const term = termTasks();
    const value = taskAverage(term);
    const grades = term.filter(task => Number.isFinite(Number(task.grade)) && task.grade !== '' && task.grade != null);
    const groups = {};
    for (const task of grades) {
      const key = task.subject || 'Sin materia';
      groups[key] = groups[key] || [];
      groups[key].push(Number(task.grade));
    }
    const chart = Object.entries(groups).length ? `<div class="bar-chart" role="img" aria-label="Promedio por materia">${Object.entries(groups).map(([subject, values]) => {
      const score = values.reduce((sum, item) => sum + item, 0) / values.length;
      return `<div class="bar-column"><strong>${score.toFixed(1)}</strong><i style="height:${Math.max(3, Math.min(100, score))}%"></i><span class="subject-label"><span class="subject-icon" aria-hidden="true">${subjectIcon(subject)}</span>${esc(subject)}</span></div>`;
    }).join('')}</div>` : emptyState('Sin calificaciones todavía', 'Cuando recibas una nota, agrégala aquí y relaciónala con una tarea finalizada.', '⌁');
    return `    <div class="page-heading"><div><span class="eyebrow">REVISA TU PROGRESO</span><h1>Notas y reportes</h1><p>Promedios del periodo de cuatro meses y herramientas para planear.</p></div><div class="grade-export-actions"><button class="button button-quiet" data-action="export-csv" aria-label="Exportar a Excel">↓ Excel</button><button class="button button-quiet" data-action="export-word" aria-label="Exportar a Word">↓ Word</button><button class="button button-quiet" data-action="print-report">Imprimir / PDF</button></div></div>
      <div class="grade-grid"><section class="panel"><div class="panel-heading"><div><h2>Promedio del periodo</h2><p>${esc(currentTerm().replace('-', ' · '))} · escala de 0 a 100</p></div></div><div class="stat-card" style="--stat-tint:var(--mint);border:0;background:var(--surface-soft)"><span>Calificaciones registradas</span><strong>${value === null ? '—' : `${value.toFixed(1)}%`}</strong><small>${grades.length} notas registradas</small></div><p style="margin:15px 0 0;color:var(--muted);font-size: var(--tp-font-10, 10px)">Mejora continua: revisa las actividades que aún no tienen nota y pide retroalimentación cuando la necesites.</p></section>
      <section class="panel"><div class="panel-heading"><div><h2>Promedio por materia</h2><p>Calificaciones del periodo actual</p></div></div>${chart}</section></div>
      <section class="panel grade-calculator" style="margin-top:15px"><div class="panel-heading"><div><h2>Calculadora de notas</h2><p>Estima la calificación que necesitas en tu próxima actividad.</p></div></div><div class="form-grid"><label class="settings-field">Promedio actual<input id="calc-current" type="number" min="0" max="100" step="0.1" value="${value === null ? '' : value}" placeholder="Ej. 75"></label><label class="settings-field">Actividades calificadas<input id="calc-count" type="number" min="0" max="100" value="${grades.length || 3}"></label><label class="settings-field">Promedio objetivo<input id="calc-target" type="number" min="0" max="100" step="0.1" value="80"></label><label class="settings-field">Resultado<input id="calc-result" readonly placeholder="Completa los datos"></label></div><button class="button button-soft" style="margin-top:12px" data-action="calculate-grade">Calcular nota necesaria</button></section>
      <section class="panel" style="margin-top:15px"><div class="panel-heading"><div><h2>Tareas finalizadas</h2><p>Periodo actual · agrega la calificación cuando la conozcas</p></div><button class="text-button" data-action="new-grade">＋ Agregar calificación</button></div>${term.length ? `<div class="task-list">${term.map(task => `<div class="task-row grade-task-row"><span class="task-icon" aria-hidden="true">✓</span><div class="task-info"><p class="task-title">${esc(task.title)}</p><div class="task-meta">${esc(task.subject || 'Sin materia')} · ${task.result === 'approved' ? 'Aprobó' : task.result === 'not-approved' ? 'No aprobó' : 'Sin indicar'}</div></div><strong>${task.grade === '' || task.grade == null ? 'Sin nota' : `${esc(task.grade)}%`}</strong></div>`).join('')}</div>` : '<div class="empty-state"><p>Al completar tareas, podrás relacionar sus calificaciones con ellas desde aquí.</p></div>'}</section>`;
  }

  function textSizeSettingsControl(settings) {
    const english = app.user?.settings?.language === 'en';
    const selected = textSizePreference(settings);
    return `<label class="settings-field">${english ? 'Text size' : 'Tamaño de letra'}<select id="setting-text"><option value="small" ${selected === 'small' ? 'selected' : ''}>${english ? 'Small' : 'Pequeña'}</option><option value="medium" ${selected === 'medium' ? 'selected' : ''}>${english ? 'Medium' : 'Mediana'}</option><option value="large" ${selected === 'large' ? 'selected' : ''}>${english ? 'Large' : 'Grande'}</option></select></label>`;
  }

  function homeTaskbotSettingsControl(settings) {
    const english = app.user?.settings?.language === 'en';
    return `<div class="settings-actions"><button class="button button-quiet button-small" data-action="toggle-home-taskbot-card">${settings.hideHomeTaskbotCard ? (english ? 'Show Taskbot intro on Home' : 'Mostrar tarjeta de Taskbot en Inicio') : (english ? 'Hide Taskbot intro on Home' : 'Ocultar tarjeta de Taskbot en Inicio')}</button></div>`;
  }

  async function setHomeTaskbotCardVisible(visible) {
    const user = {
      ...app.user,
      settings: { ...(app.user.settings || {}), hideHomeTaskbotCard: !visible }
    };
    await storeRequest('users', 'put', user);
    app.user = user;
    render();
    toast(visible ? 'La tarjeta de Taskbot aparecerá en Inicio.' : 'La tarjeta de Taskbot se ocultó solo para esta cuenta.');
  }

  function settingsView() {
    const trash = app.records.filter(item => item.deleted && !item.purged);
    const emailStatus = app.user.emailVerified
      ? 'Correo verificado. Puedes recuperar tu contraseña mediante un código enviado a esta dirección.'
      : 'Verifica tu Gmail para proteger la recuperación de tu contraseña.';
    return `<div class="page-heading"><div><span class="eyebrow">A TU MANERA</span><h1>Configuración</h1><p>Personaliza TaskPro y administra tus datos.</p></div></div>
      <div class="settings-grid">
        <div class="settings-column settings-column--account">
          <section class="panel"><h2>Recuperación de cuenta</h2><p style="margin:13px 0;color:var(--muted);font-size: var(--tp-font-10, 10px);line-height:1.6">${emailStatus}</p>${app.user.emailVerified ? '' : '<button class="button button-soft button-small" data-action="verify-email">Verificar correo</button>'}</section>
          <section class="panel"><h2>Copias y datos</h2><p style="margin:13px 0;color:var(--muted);font-size: var(--tp-font-10, 10px);line-height:1.6">Exporta una copia de tus registros para guardarla. Importar agrega o actualiza elementos de esta cuenta.</p><div class="settings-actions"><button class="button button-quiet button-small" data-action="backup-export">↓ Descargar copia</button><button class="button button-quiet button-small" data-action="backup-import">↑ Restaurar copia</button><input id="backup-input" class="hidden" type="file" accept="application/json"></div><button class="button button-quiet button-small" style="margin-top:12px" data-view="trash">Abrir Papelera (${trash.length})</button></section>
          <section class="panel settings-help-panel"><h2>Ayuda y soporte</h2><p style="margin:13px 0;color:var(--muted);font-size: var(--tp-font-10, 10px);line-height:1.6">Taskbot ofrece IA online para preguntas generales si das permiso; sus herramientas locales de estudio y ayuda siguen funcionando sin conexión. El dictado y la lectura en voz alta dependen de las funciones de tu navegador.</p><div class="settings-actions"><button class="button button-soft" data-action="chat-toggle">Abrir Taskbot ✦</button><button class="button button-quiet button-small" data-action="help-email">Enviar correo de ayuda</button></div></section>
        </div>
        <div class="settings-column settings-column--preferences">
          <section class="panel"><h2>Seguridad y recordatorios</h2><p style="margin:13px 0;color:var(--muted);font-size: var(--tp-font-10, 10px);line-height:1.6">Tus datos se guardan primero en este dispositivo y, con sesión y conexión, se sincronizan en el servidor protegido de tu cuenta. Los archivos tienen un límite combinado de 500 MB por cuenta. La contraseña se deriva con PBKDF2 y nunca se almacena en texto legible; no reutilices contraseñas de otros servicios.</p><div class="settings-actions"><button class="button button-quiet button-small" data-action="enable-notifications">Activar avisos push</button><button class="button button-quiet button-small" data-action="disable-notifications">Desactivar avisos push</button></div><small style="display:block;margin-top:12px;color:var(--muted)">Los avisos push pueden llegar con TaskPro cerrada cuando el servidor esté configurado, este dispositivo tenga permiso y exista conexión a internet. Solo se sincronizan identificadores y horarios de entrega, no el contenido de las tareas.</small></section>
        </div>
      </div>`;
  }

  function trashView() {
    const deleted = app.records.filter(item => item.deleted && !item.purged)
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    const items = deleted.map(item => `<div class="session-row"><span>${esc(item.title || item.name || 'Elemento')} · ${esc(item.type)}</span><span><button class="text-button" data-action="restore-record" data-id="${esc(item.id)}">Recuperar</button> <button class="text-button" data-action="purge-record" data-id="${esc(item.id)}">Eliminar permanentemente</button></span></div>`).join('');
    return `<div class="page-heading"><div><span class="eyebrow">RECUPERA LO QUE NECESITES</span><h1>Papelera</h1><p>Los elementos eliminados se conservan hasta que los elimines permanentemente.</p></div></div><section class="panel">${deleted.length ? `<div class="session-history">${items}</div>` : '<div class="empty-state"><p>No hay elementos en la papelera.</p></div>'}</section>`;
  }

  function adminRecordsView() {
    const english = app.user?.settings?.language === 'en';
    const pageSize = 25;
    const pageCount = Math.max(1, Math.ceil(app.adminRecordsTotal / pageSize));
    const rows = app.adminRecords.map(record => {
      const created = new Date(record.createdAt);
      const createdLabel = Number.isNaN(created.getTime()) ? String(record.createdAt || '') : fmtDate(created);
      const age = record.ageGroup === 'minor' ? (english ? 'Under 18' : 'Menor de 18') : (english ? '18 or older' : 'Mayor de 18');
      const isAdmin = record.role === 'admin';
      const role = isAdmin ? (english ? 'Administrator' : 'Administrador') : (english ? 'Student' : 'Estudiante');
      return `<tr><td>${esc(record.documentType)} · ${esc(record.document)}</td><td>${esc(`${record.firstName} ${record.lastName}`.trim())}</td><td><span class="admin-record-role${isAdmin ? ' is-admin' : ''}">${role}</span></td><td>${esc(record.email)}</td><td>${esc(record.phone)}</td><td>${age}</td><td>${record.emailVerified ? (english ? 'Verified' : 'Verificado') : (english ? 'Pending' : 'Pendiente')}</td><td>${esc(createdLabel)}</td></tr>`;
    }).join('');
    return `<div class="page-heading"><div><span class="eyebrow">${english ? 'ADMINISTRATION' : 'ADMINISTRACIÓN'}</span><h1>${english ? 'Registrations' : 'Registros'}</h1><p>${english ? 'Protected directory of TaskPro accounts.' : 'Directorio protegido de cuentas de TaskPro.'}</p></div></div>
      <section class="panel">
        <form id="admin-records-search" class="admin-records-toolbar" role="search"><label>${english ? 'Search by document, name, email or phone' : 'Buscar por documento, nombre, correo o celular'}<input name="query" type="search" maxlength="100" value="${esc(app.adminRecordsQuery)}" placeholder="${english ? 'Type to search' : 'Escribe para buscar'}"></label><button class="button button-primary" type="submit">${english ? 'Search' : 'Buscar'}</button></form>
        <p class="form-footnote">${english ? `${app.adminRecordsTotal} registrations · personal details are visible only while the administrator session is active.` : `${app.adminRecordsTotal} registros · los datos personales solo se muestran mientras la sesión administrativa está activa.`}</p>
        ${app.adminRecordsLoading ? `<div class="empty-state"><p>${english ? 'Loading registrations…' : 'Cargando registros…'}</p></div>` : app.adminRecords.length ? `<div class="admin-records-table-wrap"><table class="admin-records-table"><thead><tr><th>${english ? 'Document' : 'Documento'}</th><th>${english ? 'Name' : 'Nombre'}</th><th>${english ? 'Role' : 'Rol'}</th><th>${english ? 'Email' : 'Correo'}</th><th>${english ? 'Phone' : 'Celular'}</th><th>${english ? 'Age' : 'Edad'}</th><th>${english ? 'Email status' : 'Estado del correo'}</th><th>${english ? 'Registered' : 'Registro'}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty-state"><p>${english ? 'No registrations match this search.' : 'No hay registros que coincidan con la búsqueda.'}</p></div>`}
        <div class="admin-records-pagination"><p>${english ? `Page ${app.adminRecordsPage} of ${pageCount}` : `Página ${app.adminRecordsPage} de ${pageCount}`}</p><div class="heading-actions"><button class="button button-quiet" data-action="admin-records-page" data-page="${app.adminRecordsPage - 1}" ${app.adminRecordsPage <= 1 || app.adminRecordsLoading ? 'disabled' : ''}>${english ? 'Previous' : 'Anterior'}</button><button class="button button-quiet" data-action="admin-records-page" data-page="${app.adminRecordsPage + 1}" ${app.adminRecordsPage >= pageCount || app.adminRecordsLoading ? 'disabled' : ''}>${english ? 'Next' : 'Siguiente'}</button></div></div>
      </section>`;
  }

  function profileView() {
    const isAdmin = app.user.role === 'admin';
    const fullName = `${app.user.firstName} ${app.user.lastName}`.trim();
    const settings = app.user.settings || {};
    const selectedFont = FONT_OPTIONS.some(font => font.id === settings.fontFamily) ? settings.fontFamily : FONT_OPTIONS[0].id;
    const initial = (app.user.firstName || 'E').slice(0, 1).toUpperCase();
    const avatar = app.user.profileImage
      ? `<img src="${esc(app.user.profileImage)}" alt="">`
      : esc(initial);
    return `<div class="page-heading"><div><span class="eyebrow">TU ESPACIO PERSONAL</span><h1>Mi perfil</h1><p>Tu información y preferencias de estudio.</p></div></div>
      <div class="profile-layout"><div class="profile-column"><section class="panel profile-hero"><div class="profile-avatar-area"><span class="avatar profile-avatar">${avatar}</span><div class="profile-image-actions"><button class="profile-image-picker" type="button" data-action="pick-profile-image">Elegir de galería</button><button class="profile-image-picker" type="button" data-action="take-profile-photo">Tomar foto</button></div><input id="profile-image-input" class="hidden" type="file" accept="image/*" aria-label="Elegir foto de perfil de la galería"><input id="profile-camera-input" class="hidden" type="file" accept="image/*" capture="user" aria-label="Tomar foto de perfil"></div><div><span class="tag">${isAdmin ? 'Administrador TaskPro' : 'Estudiante TaskPro'}</span><h2>${esc(fullName)}</h2><p>${esc(app.user.email || (isAdmin ? 'Acceso protegido por PIN' : ''))}</p></div></section>
      <section class="panel profile-details"><h2>Datos de cuenta</h2>${isAdmin ? '<div class="session-row"><span>Rol</span><strong>Administrador</strong></div><div class="session-row"><span>Acceso</span><strong>Sesión protegida por servidor</strong></div>' : `<div class="session-row"><span>Tipo de documento</span><strong>${esc(app.user.documentType)}</strong></div><div class="session-row"><span>Número de documento</span><strong>${esc(app.user.document)}</strong></div><div class="session-row"><span>Celular</span><strong>${esc(app.user.phone || 'Sin registrar')}</strong></div><div class="session-row"><span>Edad</span><strong>${app.user.ageGroup === 'minor' ? 'Menor de 18' : 'Mayor de 18'}</strong></div><div class="session-row"><span>Tareas completadas</span><strong>${completedTasks().length}</strong></div>`}</section>
      <section class="panel"><h2>Editar perfil</h2><label class="settings-field">Nombre<input id="profile-first" value="${esc(app.user.firstName)}" maxlength="60"></label><label class="settings-field">Apellidos<input id="profile-last" value="${esc(app.user.lastName)}" maxlength="80"></label><label class="settings-field">Tipo y número de documento<input value="${esc(app.user.documentType)} · ${esc(app.user.document)}" disabled></label><label class="settings-field">Correo<input value="${esc(app.user.email)}" disabled></label><div class="form-actions"><button class="button button-soft" data-action="save-profile">Guardar perfil</button><button class="button button-quiet" data-action="cancel-profile">Cancelar</button></div></section></div>
      <div class="profile-column"><section class="panel settings-preferences-panel"><h2>Preferencias y accesibilidad</h2><label class="settings-field">Idioma<select id="setting-language"><option value="es" ${settings.language !== 'en' ? 'selected' : ''}>Español</option><option value="en" ${settings.language === 'en' ? 'selected' : ''}>English</option></select></label><label class="settings-field">Tema<select id="setting-theme"><option value="light" ${settings.theme !== 'dark' ? 'selected' : ''}>Claro</option><option value="dark" ${settings.theme === 'dark' ? 'selected' : ''}>Oscuro</option></select></label><label class="settings-field">Tipo de letra (50 opciones)<select id="setting-font">${FONT_OPTIONS.map(font => `<option value="${font.id}" ${selectedFont === font.id ? 'selected' : ''}>${font.name}</option>`).join('')}</select></label><p id="font-preview" class="font-preview">Vista previa · TaskPro organiza tu día.</p>${textSizeSettingsControl(settings)}${homeTaskbotSettingsControl(settings)}<label class="settings-field">Color de fondo<input id="setting-background-color" type="color" value="${/^#[0-9a-f]{6}$/i.test(settings.backgroundColor || '') ? settings.backgroundColor : '#f6f2ff'}"></label><div id="setting-background-preview" class="background-preview" role="img" aria-label="Vista previa del fondo"><span>Vista previa del fondo</span></div><button class="button button-quiet button-small" data-action="clear-background-image">${app.clearBackgroundImage ? 'Cancelar quitar imagen' : 'Quitar imagen de fondo'}</button><div class="form-actions"><button class="button button-soft" data-action="save-settings">Guardar preferencias</button><button class="button button-quiet" data-action="cancel-settings">Cancelar</button></div></section>
      <section class="panel"><h2>Ayuda y soporte</h2><p style="margin:12px 0;color:var(--muted);font-size: var(--tp-font-11, 11px);line-height:1.6">¿Necesitas ayuda? Escríbenos y te orientaremos.</p><a class="text-button" href="mailto:cardozo.15guzman.07@gmail.com">cardozo.15guzman.07@gmail.com</a></section></div></div>`;
  }

  function shareView() {
    return `<div class="page-heading share-page-heading"><div><span class="eyebrow">COMPARTE LA PLATAFORMA</span><h1>TaskPro, a un escaneo de distancia.</h1><p>Comparte el acceso a TaskPro con tu comunidad. Escanea el código QR con la cámara del celular o toca el botón para compartir el enlace desde tu dispositivo.</p></div></div><section class="panel share-qr-panel" aria-labelledby="share-qr-heading"><h2 id="share-qr-heading">Escanea y comparte</h2><a class="share-qr-image" href="./taskpro-share-qr.png" download="TaskPro-QR.png" aria-label="Descargar el código QR de TaskPro"><img src="./taskpro-share-qr.png" alt="Código QR original de TaskPro para escanear y compartir"></a><button class="button button-primary share-qr-share-button" data-action="share-taskpro" type="button"><span aria-hidden="true">↗</span> Compartir TaskPro</button><a class="text-button share-qr-download" href="./taskpro-share-qr.png" download="TaskPro-QR.png">Descargar QR para compartir</a></section>`;
  }

  async function shareTaskPro() {
    const shareData = {
      title: localizedText('TaskPro · organiza tu aprendizaje'),
      text: localizedText('Organiza tus tareas académicas con TaskPro.'),
      url: new URL('./', window.location.href).href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast('TaskPro compartido.');
      } catch (error) {
        if (error?.name === 'AbortError') return;
        console.error('TaskPro could not open the native share dialog.', error);
      }
    }
    return copyShareLink(shareData.url);
  }

  async function copyShareLink(url) {
    if (!navigator.clipboard?.writeText) {
      return window.prompt(localizedText('Copia y comparte este enlace:'), url);
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Enlace de TaskPro copiado.');
    } catch (error) {
      console.error('TaskPro could not copy the share link.', error);
      window.prompt(localizedText('Copia y comparte este enlace:'), url);
    }
  }

  function focusView() {
    const unfinished = tasks().filter(item => item.status !== 'completed');
    const task = unfinished.find(item => item.id === app.focusId) || unfinished[0];
    if (!task) return `<div class="focus-screen"><div class="focus-card focus-card--empty"><span class="insight-emoji">✦</span><h2>No tienes tareas pendientes</h2><p>Agrega una actividad para iniciar una sesión de concentración.</p><button class="button button-primary" data-action="new-task">Crear tarea</button><button class="text-button focus-exit" data-action="go-back">Volver</button></div></div>`;
    return `<div class="focus-screen"><section class="focus-card focus-card--study">
      <div class="focus-card-head"><div><span class="eyebrow">MODO CONCENTRACIÓN</span><span class="tag">${esc(task.subject || 'Sin materia')} · ${Number(task.progress || 0)}% de avance</span></div><button class="icon-quiet focus-close" data-action="go-back" aria-label="Salir del modo concentración">×</button></div>
      <div class="focus-task-heading"><h2>${esc(task.title)}</h2>${task.description ? `<p>${esc(task.description)}</p>` : ''}</div>
      <div class="focus-stage"><div class="focus-mascot"><img class="study-mascot-gif" src="./study-robot-focus.gif" alt="Robot blanco y verde estudiando con un libro"></div><div class="focus-clock"><div class="timer-ring"><span id="timer-display" class="timer-time" aria-live="polite">${formatTimer(app.secondsLeft)}</span></div><span class="timer-mode" id="timer-mode"></span><span class="pomodoro-clock-caption">Tu tiempo, a tu ritmo</span></div></div>
      <div class="pomodoro-stats focus-stats"><div class="pomodoro-stat"><span aria-hidden="true">◷</span><div><small>Tiempo estudiado</small><strong id="study-minutes">${studyMinutes()} min</strong></div></div><div class="pomodoro-stat"><span aria-hidden="true">↻</span><div><small>Ciclo actual</small><strong id="timer-cycle">${app.isRest ? (app.cycles % 4 || 4) : (app.cycles % 4) + 1} de 4</strong></div></div><div class="pomodoro-stat"><span aria-hidden="true">✓</span><div><small>Avance de la tarea</small><strong>${Number(task.progress || 0)}%</strong></div></div></div>
      <div class="focus-controls"><button id="timer-toggle" class="button button-primary" data-action="timer-toggle">${app.timer ? 'Pausar' : 'Iniciar'}</button><button class="button button-quiet" data-action="timer-reset">Reiniciar</button><button class="button button-soft" data-action="toggle-task" data-id="${esc(task.id)}">Completar tarea ✓</button></div>
      <button class="text-button focus-exit" data-action="go-back">Salir del modo concentración</button>
    </section></div>`;
  }

  function emptyState(title, message, icon) {
    return `<div class="empty-state"><span class="empty-graphic">${icon}</span><strong>${esc(title)}</strong><p>${esc(message)}</p></div>`;
  }

  function render() {
    if (!app.user) return;
    const content = $('#content');
    $('#workspace').classList.toggle('home-view', app.view === 'home' && !app.query);
    $('#workspace').classList.toggle('study-focus-view', !app.query && (app.view === 'study' || app.view === 'focus'));
    const lang = STRINGS[app.user.settings?.language || 'es'];
    const names = {
      ...lang,
      focus: app.user.settings?.language === 'en' ? 'Focus' : 'Concentración',
      search: app.user.settings?.language === 'en' ? 'Search results' : 'Resultados de búsqueda',
      'admin-records': app.user.settings?.language === 'en' ? 'Registrations' : 'Registros'
    };
    if (app.query) {
      const foundTasks = tasks().filter(item => `${item.title} ${item.subject} ${item.description}`.toLowerCase().includes(app.query.toLowerCase()));
      const foundNotes = notes().filter(item => `${item.title} ${item.subject} ${item.body}`.toLowerCase().includes(app.query.toLowerCase()));
      app.view = app.view === 'focus' ? app.view : app.view;
      $('#current-section').textContent = names.search;
      content.innerHTML = `<div class="page-heading"><div><span class="eyebrow">RESULTADOS</span><h1>Buscar: “${esc(app.query)}”</h1><p>${foundTasks.length} tareas y ${foundNotes.length} notas</p></div></div><section class="panel"><div class="panel-heading"><h2>Tareas</h2></div><div class="task-list">${foundTasks.length ? foundTasks.map(item => taskRow(item, true)).join('') : '<p class="form-footnote">No hay tareas que coincidan.</p>'}</div></section><section class="panel"><div class="panel-heading"><h2>Notas</h2></div>${foundNotes.length ? `<div class="note-grid">${foundNotes.map(note => `<article class="note-card" data-id="${esc(note.id)}"><h3>${esc(note.title)}</h3><p>${esc(note.body)}</p><div class="note-actions"><button class="icon-quiet" data-action="edit-note">✎</button></div></article>`).join('')}</div>` : '<p class="form-footnote">No hay notas que coincidan.</p>'}</section>`;
      positionTaskbotLauncher();
      translateUi($('#workspace'));
      return;
    }
    if (app.view !== 'focus') $('#current-section').textContent = names[app.view] || 'Inicio';
    $('[data-admin-nav]').classList.toggle('hidden', app.user.role !== 'admin');
    $$('.nav-item[data-view]').forEach(button => {
      button.classList.toggle('active', button.dataset.view === app.view);
      const label = button.hasAttribute('data-admin-nav') ? names['admin-records'] : lang[button.dataset.view];
      if (label) {
        const count = button.dataset.view === 'tasks' ? `<b id="task-count" class="nav-count">${tasks().filter(item => item.status !== 'completed').length}</b>` : '';
        button.innerHTML = `${navigationIconMarkup(button.dataset.icon)} ${esc(label)}${count}`;
      }
    });
    $$('.mobile-tab[data-view]').forEach(button => {
      const active = button.dataset.view === app.view;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
      const label = $('.mobile-tab-label', button);
      if (label) label.textContent = lang[button.dataset.view] || button.dataset.view;
      const icon = $('.mobile-tab-icon', button);
      if (icon) icon.outerHTML = navigationIconMarkup(button.dataset.icon, true);
    });
    const chatNav = $('.nav-item[data-action="chat-toggle"]', $('#sidebar'));
    if (chatNav) chatNav.innerHTML = `<span class="nav-assistant-avatar assistant-drone-avatar" aria-hidden="true">${taskbotAvatarArt()}</span> ${esc(lang.chat)}`;
    $$('.mobile-tab-avatar').forEach(avatar => { avatar.innerHTML = taskbotAvatarArt(); });
    const logout = $('#logout');
    if (logout) logout.innerHTML = `${navigationIconMarkup('logout')} ${esc(lang.logout)}`;
    const views = { home: homeView, tasks: taskView, calendar: calendarView, plan: plannerView, notes: noteView, profile: profileView, subjects: subjectsView, instructors: instructorsView, practices: practicesView, library: libraryView, study: studyView, grades: gradeView, settings: settingsView, trash: trashView, help: guideView, share: shareView, focus: focusView, 'admin-records': adminRecordsView };
    content.innerHTML = (views[app.view] || homeView)();
    applyVisualPreferences();
    updateNotificationButton();
    updateAmbientSoundButton();
    updateMusicControls();
    const motto = $('#daily-motto');
    if (motto) motto.textContent = dailyPhrase();
    refreshTaskbotMascots();
    positionTaskbotLauncher();
    $('#task-count').textContent = String(tasks().filter(item => item.status !== 'completed').length);
    updateSyncStatus();
    updateTimerDisplay();
    translateUi($('#workspace'));
  }

  function showModal(templateId, fill) {
    if (app.previewUrl) {
      URL.revokeObjectURL(app.previewUrl);
      app.previewUrl = null;
    }
    const holder = document.createElement('div');
    holder.innerHTML = $(`#${templateId}`).innerHTML;
    const backdrop = holder.firstElementChild;
    $('#modal-root').replaceChildren(backdrop);
    const form = $('form', backdrop);
    if (fill) fill(form);
    translateUi($('#modal-root'));
    backdrop.addEventListener('click', event => {
      if (event.target.matches('[data-close]')) {
        if (app.previewUrl) {
          URL.revokeObjectURL(app.previewUrl);
          app.previewUrl = null;
        }
        $('#modal-root').replaceChildren();
        render();
      }
    });
    return { backdrop, form };
  }

  async function readFiles(fileList) {
    const files = [];
    for (const file of fileList) {
      if (file.size > MAX_FILE_SIZE) throw new Error(`${file.name}: el tamaño máximo es 8 MB.`);
      const validExtension = /\.(pdf|docx?|pptx?|xlsx?|txt|png|jpe?g|webp)$/i.test(file.name);
      if (!validExtension || (file.type && !ALLOWED_TYPES.has(file.type))) throw new Error(`${file.name}: tipo de archivo no permitido.`);
      files.push({ id: newId(), name: file.name, type: file.type || 'application/octet-stream', size: file.size, blob: file.slice(0, file.size, file.type), createdAt: nowIso() });
    }
    return files;
  }

  function editTask(id) {
    const existing = app.records.find(item => item.id === id);
    if (!existing) return;
    const { form } = showModal('task-modal-template', formNode => {
      $('#modal-title', formNode.closest('.modal-card')).textContent = 'Editar tarea';
      for (const [key, value] of Object.entries(existing)) {
        const field = formNode.elements.namedItem(key);
        if (!field || key === 'attachments' || key === 'dueAt' || key === 'reminder24' || key === 'reminder1') continue;
        field.value = value ?? '';
      }
      populateSubjectSelect(formNode.elements.namedItem('subjectId'), existing.subjectId, existing.subject);
      formNode.elements.namedItem('dueAt').value = toLocalInput(existing.dueAt);
      formNode.elements.namedItem('reminder24').checked = existing.reminder24 !== false;
      formNode.elements.namedItem('reminder1').checked = existing.reminder1 !== false;
    });
    form.addEventListener('submit', event => saveTask(event, existing).catch(error => toast(`No se guardó la tarea: ${error.message}`)));
  }

  function populateSubjectSelect(select, selectedId = '', selectedName = '') {
    const available = subjects();
    const english = app.user?.settings?.language === 'en';
    select.replaceChildren(new Option(english ? 'No subject' : 'Sin materia', ''));
    for (const subject of available) {
      const label = subject.instructor ? `${subject.name} · ${subject.instructor}` : subject.name;
      select.add(new Option(label, subject.id));
    }
    let selected = selectedId;
    if (!selected && selectedName) {
      selected = available.find(subject => normalizeChatText(subject.name) === normalizeChatText(selectedName))?.id || '';
    }
    const previous = app.records.find(record => record.type === 'subject' && record.id === selected);
    if (selected && !available.some(subject => subject.id === selected) && previous) {
      select.add(new Option(`${previous.name} (${english ? 'archived' : 'archivada'})`, previous.id));
    }
    select.value = selected || '';
  }

  function newTask() {
    const { form } = showModal('task-modal-template', formNode => {
      populateSubjectSelect(formNode.elements.namedItem('subjectId'));
      formNode.elements.namedItem('dueAt').value = toLocalInput(Date.now() + 86400000);
    });
    form.addEventListener('submit', event => saveTask(event, null).catch(error => toast(`No se guardó la tarea: ${error.message}`)));
  }

  async function saveTask(event, existing) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const dueDate = new Date(values.dueAt);
    if (Number.isNaN(dueDate.getTime())) return toast('Selecciona una fecha de entrega válida.');
    if (dueDate.getTime() <= Date.now() && existing?.status !== 'completed') return toast('La fecha de entrega debe estar en el futuro.');
    let attachments = existing?.attachments || [];
    try { attachments = attachments.concat(await readFiles(form.elements.attachment.files)); }
    catch (error) { return toast(error.message); }
    const complete = existing?.status === 'completed';
    const dueAt = dueDate.toISOString();
    const dueChanged = Boolean(existing && existing.dueAt !== dueAt);
    const selectedSubject = app.records.find(record => record.type === 'subject' && record.id === values.subjectId);
    const item = {
      ...(existing || {}), id: existing?.id || newId(), type: 'task', userId: app.user.document,
      title: values.title.trim(), subjectId: selectedSubject?.id || '', subject: selectedSubject?.name || '', priority: values.priority, dueAt,
      estimate: Number(values.estimate || 0), progress: complete ? 100 : Number(existing?.progress || 0), description: values.description.trim(),
      result: existing?.result || '', grade: existing?.grade ?? '', term: periodFor(dueDate),
      status: complete ? 'completed' : 'pending', attachments, deleted: false, createdAt: existing?.createdAt || nowIso(),
      reminder24: form.elements.reminder24.checked, reminder1: form.elements.reminder1.checked,
      reminded24: dueChanged ? false : existing?.reminded24 || false,
      reminded1: dueChanged ? false : existing?.reminded1 || false
    };
    await saveRecord(item);
    if (app.view === 'calendar') app.month = new Date(dueDate.getFullYear(), dueDate.getMonth(), 1);
    $('#modal-root').replaceChildren();
    render();
    toast(existing
      ? 'Tarea actualizada; la fecha también se refleja en el calendario.'
      : 'Tarea guardada y añadida al calendario. Activa los avisos push para recibir recordatorios con la app cerrada.');
    await syncPushRemindersWithNotice();
  }

  async function savePracticeEntry(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const hours = Number(values.hours);
    const company = String(app.user.settings?.practiceCompany || '').trim();
    if (!company) return toast('Configura primero el nombre de la empresa de prácticas.');
    const practiceDate = app.selectedPracticeDate || dateKey(new Date());
    const practiceEntries = app.records.filter(record => record.type === 'practice' && !record.deleted);
    const totalHours = practiceEntries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
    const existingDayHours = practiceEntries
      .filter(entry => entry.practiceDate === practiceDate)
      .reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
    if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) return toast('Ingresa entre 0,25 y 24 horas para la jornada.');
    if (totalHours + hours > 900) return toast(app.user.settings?.language === 'en'
      ? 'The total practice log cannot exceed 900 hours.'
      : 'El total de prácticas registradas no puede superar 900 horas.');
    if (existingDayHours + hours > 24) return toast(app.user.settings?.language === 'en'
      ? 'A day cannot have more than 24 practice hours.'
      : 'Un día no puede tener más de 24 horas registradas.');
    await saveRecord({
      id: newId(),
      type: 'practice',
      userId: app.user.document,
      company,
      activity: values.activity.trim(),
      title: values.activity.trim(),
      practiceDate,
      hours,
      shift: values.shift,
      supervisor: values.supervisor.trim(),
      notes: values.notes.trim(),
      deleted: false,
      createdAt: nowIso()
    });
    render();
    toast(app.user.settings?.language === 'en' ? 'Workday saved.' : 'Jornada guardada en tus prácticas.');
  }

  async function savePracticeCompany(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const company = form.elements.namedItem('company').value.trim();
    if (!company) return toast('Escribe el nombre de la empresa.');
    const existing = app.records.find(record => record.id === PRACTICE_SETTINGS_ID);
    app.user.settings = { ...(app.user.settings || {}), practiceCompany: company };
    try {
      await storeRequest('users', 'put', app.user);
      await saveRecord({
        ...(existing || {}),
        id: PRACTICE_SETTINGS_ID,
        type: 'practice-settings',
        userId: app.user.document,
        company,
        deleted: false,
        createdAt: existing?.createdAt || nowIso()
      });
    } catch (error) {
      return toast(`No se guardó la empresa: ${error.message}`);
    }
    render();
    toast('Empresa guardada; se usará automáticamente en cada jornada.');
  }

  async function savePracticeTarget(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const target = Number(new FormData(form).get('target'));
    if (!Number.isInteger(target) || target < 1 || target > 900) {
      return toast(app.user.settings?.language === 'en'
        ? 'Choose a whole-hour target between 1 and 900.'
        : 'Elige una meta de horas enteras entre 1 y 900.');
    }
    app.user.settings = { ...(app.user.settings || {}), practiceTargetHours: target };
    try {
      await storeRequest('users', 'put', app.user);
    } catch (error) {
      return toast(`No se guardó la meta: ${error.message}`);
    }
    render();
    toast(app.user.settings?.language === 'en' ? 'Practice target saved.' : 'Meta de prácticas guardada.');
  }

  function populateInstructorSelect(select, selectedId = '', selectedName = '') {
    const english = app.user?.settings?.language === 'en';
    const options = instructorOptions();
    select.replaceChildren(new Option(english ? 'Not assigned' : 'Sin asignar', ''));
    for (const instructor of options) {
      select.add(new Option(instructor.name, instructor.id));
    }
    let selected = selectedId;
    if (!selected && selectedName) {
      selected = options.find(item => normalizeChatText(item.name) === normalizeChatText(selectedName))?.id || '';
    }
    if (!selected) {
      const defaultId = app.user.settings?.defaultInstructorId || '';
      if (options.some(item => item.id === defaultId)) selected = defaultId;
    }
    select.value = selected;
  }

  function resolveInstructorSelection(id) {
    if (!id) return { id: '', name: '' };
    const instructor = instructorOptions().find(item => item.id === id);
    if (!instructor) return { id: '', name: '' };
    return instructor.legacy ? { id: '', name: instructor.name } : { id: instructor.id, name: instructor.name };
  }

  async function applyDefaultInstructor(instructor) {
    for (const subject of subjects()) {
      subject.instructorId = instructor?.id || '';
      subject.instructor = instructor?.name || '';
      await saveRecord(subject);
    }
  }

  function newSubject(existing) {
    const { form } = showModal('subject-modal-template', formNode => {
      if (existing) {
        formNode.elements.namedItem('id').value = existing.id;
        formNode.elements.namedItem('name').value = existing.name || '';
        $('#subject-modal-title', formNode.closest('.modal-card')).textContent = 'Editar materia';
      }
      populateInstructorSelect(formNode.elements.namedItem('instructorId'), existing?.instructorId || '', existing?.instructor || '');
      formNode.elements.namedItem('sharedInstructor').checked = Boolean(app.user.settings?.defaultInstructorId);
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const name = values.name.trim();
      const instructor = resolveInstructorSelection(values.instructorId);
      if (!name) return toast('Escribe el nombre de la materia.');
      if (form.elements.sharedInstructor.checked && !instructor.id) {
        return toast('Para establecer un instructor predeterminado, primero regístralo en el directorio de Instructores.');
      }
      const duplicate = subjects().find(subject => subject.id !== existing?.id && normalizeChatText(subject.name) === normalizeChatText(name));
      if (duplicate) return toast('Ya existe una materia con ese nombre.');
      const item = {
        ...(existing || {}), id: existing?.id || newId(), type: 'subject', userId: app.user.document,
        name, instructor: instructor.name, instructorId: instructor.id,
        createdAt: existing?.createdAt || nowIso(), deleted: false
      };
      try {
        await saveRecord(item);
        if (existing && existing.name !== name) {
          for (const task of app.records.filter(record => record.type === 'task' && record.subjectId === item.id)) {
            task.subject = name;
            await saveRecord(task);
          }
        }
        if (form.elements.sharedInstructor.checked) {
          app.user.settings = { ...(app.user.settings || {}), defaultInstructorId: instructor.id };
          await storeRequest('users', 'put', app.user);
          await applyDefaultInstructor(instructor);
        } else if (app.user.settings?.defaultInstructorId) {
          app.user.settings = { ...(app.user.settings || {}), defaultInstructorId: '' };
          await storeRequest('users', 'put', app.user);
        }
      } catch (error) {
        return toast(`No se guardó la materia: ${error.message}`);
      }
      $('#modal-root').replaceChildren();
      render();
      toast(existing ? 'Materia actualizada.' : 'Materia guardada.');
    });
  }

  function newInstructor(existing) {
    const { form } = showModal('instructor-modal-template', formNode => {
      if (existing) {
        formNode.elements.namedItem('id').value = existing.id;
        formNode.elements.namedItem('name').value = existing.name || '';
        $('#instructor-modal-title', formNode.closest('.modal-card')).textContent = 'Editar instructor';
      }
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const name = form.elements.namedItem('name').value.trim();
      if (!name) return toast('Escribe el nombre del instructor.');
      if (instructors().some(item => item.id !== existing?.id && normalizeChatText(item.name) === normalizeChatText(name))) {
        return toast('Ya existe un instructor con ese nombre.');
      }
      const item = {
        ...(existing || {}), id: existing?.id || newId(), type: 'instructor', userId: app.user.document,
        name, createdAt: existing?.createdAt || nowIso(), deleted: false
      };
      try {
        await saveRecord(item);
        if (existing && existing.name !== name) {
          for (const subject of subjects().filter(subject => subject.instructorId === item.id || (!subject.instructorId && normalizeChatText(subject.instructor) === normalizeChatText(existing.name)))) {
            subject.instructorId = item.id;
            subject.instructor = name;
            await saveRecord(subject);
          }
        }
      } catch (error) {
        return toast(`No se guardó el instructor: ${error.message}`);
      }
      $('#modal-root').replaceChildren();
      render();
      toast(existing ? 'Instructor actualizado.' : 'Instructor guardado.');
    });
  }

  async function deleteInstructor(id) {
    const instructor = instructors().find(item => item.id === id);
    if (!instructor) return;
    const assigned = subjects().some(subject => subject.instructorId === id || (!subject.instructorId && normalizeChatText(subject.instructor) === normalizeChatText(instructor.name)));
    if (assigned) return toast('Este instructor está asignado a una o más materias. Asígnales otro antes de eliminarlo.');
    if (app.user.settings?.defaultInstructorId === id) {
      app.user.settings = { ...(app.user.settings || {}), defaultInstructorId: '' };
      await storeRequest('users', 'put', app.user);
    }
    await trashRecord(id);
  }

  async function saveDefaultInstructor(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const id = new FormData(form).get('instructorId');
    const instructor = instructors().find(item => item.id === id);
    if (id && !instructor) return toast('Selecciona un instructor válido.');
    app.user.settings = { ...(app.user.settings || {}), defaultInstructorId: instructor?.id || '' };
    try {
      await storeRequest('users', 'put', app.user);
      if (instructor) await applyDefaultInstructor(instructor);
    } catch (error) {
      return toast(`No se guardó el instructor predeterminado: ${error.message}`);
    }
    render();
    toast(instructor ? 'Instructor predeterminado aplicado a todas las materias.' : 'Se quitó el instructor predeterminado.');
  }

  function newGrade() {
    const finished = completedTasks().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    if (!finished.length) {
      toast('Primero marca una tarea como finalizada; podrás agregar su nota cuando la conozcas.');
      return;
    }
    const { form } = showModal('grade-modal-template', formNode => {
      const select = formNode.elements.namedItem('taskId');
      select.replaceChildren(new Option('Selecciona una tarea', ''));
      for (const task of finished) {
        const subjectName = task.subject || 'Sin materia';
        const instructor = subjects().find(subject => subject.id === task.subjectId)?.instructor;
        const label = `${task.title} · ${subjectName}${instructor ? ` · ${instructor}` : ''}`;
        select.add(new Option(label, task.id));
      }
      const updateDetails = () => {
        const task = finished.find(item => item.id === select.value);
        const gradeInput = formNode.elements.namedItem('grade');
        const instructor = subjects().find(subject => subject.id === task?.subjectId)?.instructor;
        const english = app.user?.settings?.language === 'en';
        formNode.elements.namedItem('result').value = task?.result || '';
        gradeInput.value = task?.grade ?? '';
        $('#grade-task-details', formNode).textContent = task
          ? `${task.subject || (english ? 'No subject' : 'Sin materia')}${instructor ? ` · ${instructor}` : ''}${task.grade !== '' && task.grade != null ? ` · ${english ? 'Current grade' : 'Nota actual'}: ${task.grade}` : ''}`
          : 'Elige la actividad a la que corresponde esta nota.';
      };
      select.addEventListener('change', updateDetails);
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const task = completedTasks().find(item => item.id === values.taskId);
      const grade = Number(values.grade);
      if (!task) return toast('Selecciona una tarea que ya esté finalizada.');
      if (!Number.isFinite(grade) || grade < 0 || grade > 100) return toast('La calificación debe estar entre 0 y 100.');
      task.grade = grade;
      task.gradeTerm = task.term || currentTerm();
      task.gradeRecordedAt = nowIso();
      task.result = values.result || '';
      try {
        await saveRecord(task);
      } catch (error) {
        return toast(`No se guardó la calificación: ${error.message}`);
      }
      $('#modal-root').replaceChildren();
      render();
      toast('Calificación guardada y vinculada con la tarea.');
    });
  }

  function newNote(existing, preselectedSubjectId = '') {
    const { form } = showModal('note-modal-template', formNode => {
      const subjectSelect = formNode.elements.namedItem('subjectId');
      subjectSelect.replaceChildren(new Option('General / Sin materia', ''));
      subjects().forEach(subject => subjectSelect.add(new Option(subject.name, subject.id)));
      if (existing) {
        formNode.elements.namedItem('id').value = existing.id;
        formNode.elements.namedItem('title').value = existing.title || '';
        const matchingSubject = subjects().find(subject => subject.id === existing.subjectId
          || (!existing.subjectId && normalizeChatText(subject.name) === normalizeChatText(existing.subject || '')));
        if (matchingSubject) subjectSelect.value = matchingSubject.id;
        else if (existing.subject) {
          const legacyValue = `legacy:${existing.subject}`;
          subjectSelect.add(new Option(`${existing.subject} (anterior)`, legacyValue));
          subjectSelect.value = legacyValue;
        }
        formNode.elements.namedItem('body').value = existing.body || '';
        formNode.elements.namedItem('important').checked = Boolean(existing.important);
        $('#note-modal-title', formNode.closest('.modal-card')).textContent = 'Editar nota';
      } else subjectSelect.value = preselectedSubjectId;
    });
    const id = existing?.id || newId();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      if (!values.title.trim()) return toast('Escribe un título para la nota.');
      const isLegacySubject = String(values.subjectId || '').startsWith('legacy:');
      const subject = subjects().find(item => item.id === values.subjectId);
      try {
        await saveRecord({
          ...(existing || {}),
          id,
          type: 'note',
          userId: app.user.document,
          title: values.title.trim(),
          subjectId: subject?.id || '',
          subject: subject?.name || (isLegacySubject ? String(values.subjectId).slice(7) : ''),
          body: values.body || '',
          important: form.elements.important.checked,
          deleted: false,
          createdAt: existing?.createdAt || nowIso()
        });
      } catch (error) {
        return toast(`No se guardó la nota: ${error.message}`);
      }
      $('#modal-root').replaceChildren();
      render();
      toast('Nota guardada.');
    });
  }

  async function toggleTask(id) {
    const item = app.records.find(record => record.id === id);
    if (!item) return;
    const completed = item.status !== 'completed';
    item.status = completed ? 'completed' : 'pending';
    item.progress = completed ? 100 : Math.min(75, Number(item.progress || 0));
    if (completed) item.completedAt = nowIso();
    else delete item.completedAt;
    await saveRecord(item);
    render();
    if (completed) {
      showTaskCelebration(item);
      toast('Tarea finalizada. Cuando conozcas la nota, puedes agregarla desde Notas y reportes.');
    }
    else toast('Tarea marcada como pendiente.');
    await syncPushRemindersWithNotice();
  }

  function showTaskCelebration(task) {
    const template = $('#completion-modal-template');
    const holder = document.createElement('div');
    holder.innerHTML = template.innerHTML;
    const backdrop = holder.firstElementChild;
    $('#modal-root').replaceChildren(backdrop);
    $('.completion-title', backdrop).textContent = task.title;
    const mascot = $('.completion-mascot', backdrop);
    mascot.innerHTML = studyMascotAnimation('celebration');
    mascot.setAttribute('aria-label', 'Taskbot celebra tu tarea completada');
    backdrop.addEventListener('click', event => {
      if (event.target.matches('[data-close]')) $('#modal-root').replaceChildren();
    });
  }

  async function trashRecord(id) {
    const record = app.records.find(item => item.id === id);
    if (!record) return;
    if (record.type === 'task') return restoreRecord(id, true);
    record.deleted = true;
    await saveRecord(record);
    render();
    toast('Se movió a la Papelera. Puedes recuperarlo desde esa sección.');
    if (record.type === 'task') await syncPushRemindersWithNotice();
  }

  async function uploadLibraryFiles(files) {
    try {
      const selected = await readFiles(files);
      for (const file of selected) await saveRecord({ ...file, mimeType: file.type, type: 'file', userId: app.user.document, subject: '', deleted: false });
      render();
      toast(`${selected.length} archivo(s) guardado(s); se sincronizarán con tu cuenta al conectarte.`);
    } catch (error) { toast(error.message); }
  }

  function downloadBlob(blob, filename, type) {
    if (!blob) return toast('No se encontró el archivo en este dispositivo.');
    const url = URL.createObjectURL(blob instanceof Blob ? blob : new Blob([blob], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename || 'archivo';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function fileByIds(fileId, taskId) {
    const task = app.records.find(item => item.id === taskId);
    return task?.attachments?.find(file => file.id === fileId) || app.records.find(item => item.id === fileId && item.type === 'file');
  }

  async function downloadFile(button) {
    const file = fileByIds(button.closest('.file-row').dataset.fileId, button.closest('.file-row').dataset.taskId);
    if (!file) return toast('No se encontró el archivo.');
    downloadBlob(file.blob, file.name, file.mimeType || file.type);
  }

  async function previewFile(button) {
    const row = button.closest('.file-row');
    const file = row && fileByIds(row.dataset.fileId, row.dataset.taskId);
    if (!file || !file.blob) return toast('No se encontró el archivo para mostrar.');
    const mimeType = file.mimeType || file.type || '';
    const blob = file.blob instanceof Blob
      ? file.blob
      : typeof file.blob === 'string'
        ? base64ToBlob(file.blob, mimeType)
        : new Blob([file.blob], { type: mimeType });
    const extension = String(file.name || '').split('.').pop().toLowerCase();
    const { backdrop } = showModal('file-preview-modal-template');
    $('#file-preview-title', backdrop).textContent = file.name || 'Archivo';
    const content = $('#file-preview-content', backdrop);
    const previewType = mimeType || (extension === 'txt' ? 'text/plain' : '');
    if (previewType.startsWith('image/')) {
      app.previewUrl = URL.createObjectURL(blob);
      const image = document.createElement('img');
      image.src = app.previewUrl;
      image.alt = file.name || 'Vista previa del archivo';
      content.append(image);
    } else if (previewType === 'application/pdf' || extension === 'pdf') {
      app.previewUrl = URL.createObjectURL(blob);
      const frame = document.createElement('iframe');
      frame.src = app.previewUrl;
      frame.title = `Vista previa: ${file.name || 'PDF'}`;
      content.append(frame);
    } else if (previewType.startsWith('text/') || extension === 'txt') {
      const text = document.createElement('pre');
      try {
        text.textContent = await blob.text();
      } catch (error) {
        text.textContent = `No se pudo leer el archivo: ${error.message}`;
      }
      content.append(text);
    } else {
      const message = document.createElement('p');
      message.className = 'file-preview-message';
      message.textContent = 'Este formato no se puede previsualizar en el navegador. Puedes descargar el archivo para abrirlo con una aplicación compatible.';
      content.append(message);
    }
    $('[data-action="download-preview-file"]', backdrop).addEventListener('click', () => downloadBlob(blob, file.name, previewType));
  }

  async function readBackgroundImage(file) {
    if (!BACKGROUND_IMAGE_TYPES.has(file.type)) {
      throw new Error('Elige una imagen PNG, JPG, WebP o GIF.');
    }
    if (file.size > MAX_BACKGROUND_IMAGE_SIZE) {
      throw new Error('La imagen de fondo debe pesar como máximo 2 MB.');
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error || new Error('No se pudo leer la imagen de fondo.'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
    if (typeof dataUrl !== 'string' || !BACKGROUND_IMAGE_PATTERN.test(dataUrl)) {
      throw new Error('No se pudo validar la imagen seleccionada.');
    }
    return dataUrl;
  }

  function textSizePreference(settings = {}) {
    if (['small', 'medium', 'large'].includes(settings.textSize)) return settings.textSize;
    return settings.largeText ? 'large' : 'medium';
  }

  function taskbotHeaderInk(backgroundColor) {
    const luminance = [0.2126, 0.7152, 0.0722].reduce((total, weight, index) => {
      const channel = parseInt(backgroundColor.slice(1 + index * 2, 3 + index * 2), 16) / 255;
      const linearChannel = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      return total + linearChannel * weight;
    }, 0);
    return luminance > 0.179 ? '#000000' : '#ffffff';
  }

  function applyVisualPreferences(settings = app.user?.settings || {}) {
    const font = FONT_OPTIONS.find(option => option.id === settings.fontFamily) || FONT_OPTIONS[0];
    document.body.dataset.textSize = textSizePreference(settings);
    document.documentElement.style.setProperty('--app-font', font.family);
    const color = /^#[0-9a-f]{6}$/i.test(settings.backgroundColor || '') ? settings.backgroundColor : '';
    if (color) {
      document.documentElement.style.setProperty('--user-background-color', color);
      document.documentElement.style.setProperty('--taskbot-header-background', color);
      document.documentElement.style.setProperty('--taskbot-header-ink', taskbotHeaderInk(color));
    } else {
      document.documentElement.style.removeProperty('--user-background-color');
      document.documentElement.style.removeProperty('--taskbot-header-background');
      document.documentElement.style.removeProperty('--taskbot-header-ink');
    }
    const savedImage = typeof settings.backgroundImage === 'string'
      && settings.backgroundImage.length <= MAX_BACKGROUND_IMAGE_SIZE * 1.5 + 128
      && BACKGROUND_IMAGE_PATTERN.test(settings.backgroundImage)
      ? settings.backgroundImage
      : '';
    const image = app.clearBackgroundImage ? '' : savedImage;
    const previewImage = ['settings', 'profile'].includes(app.view) && app.pendingBackgroundImage ? app.pendingBackgroundImage : image;
    if (previewImage) document.documentElement.style.setProperty('--user-background-image', `url("${previewImage}")`);
    else document.documentElement.style.removeProperty('--user-background-image');
    document.body.classList.toggle('has-user-background-image', Boolean(previewImage));
    document.body.classList.toggle('dark', settings.theme === 'dark');
    const fontPreview = $('#font-preview');
    if (fontPreview) {
      fontPreview.style.fontFamily = font.family;
      fontPreview.textContent = `Vista previa · ${font.name}: TaskPro organiza tu día.`;
    }
    const backgroundPreview = $('#setting-background-preview');
    if (backgroundPreview) {
      backgroundPreview.style.backgroundColor = color || '#f6f2ff';
      backgroundPreview.style.backgroundImage = previewImage
        ? `linear-gradient(rgba(255,255,255,.28), rgba(255,255,255,.28)), url("${previewImage}")`
        : 'linear-gradient(135deg, #eee7ff, #e2f8e9)';
    }
  }

  async function saveSettings() {
    const previousSettings = app.user.settings || {};
    const selectedFile = $('#setting-background-image')?.files?.[0];
    let backgroundImage = previousSettings.backgroundImage || '';
    if (app.clearBackgroundImage) backgroundImage = '';
    else if (app.pendingBackgroundImage) backgroundImage = app.pendingBackgroundImage;
    else if (selectedFile) backgroundImage = await readBackgroundImage(selectedFile);
    const textSize = $('#setting-text')?.value || textSizePreference(previousSettings);
    const updatedAt = nowIso();
    const backgroundChanged = backgroundImage !== (previousSettings.backgroundImage || '');
    const user = {
      ...app.user,
      visualSettingsUpdatedAt: updatedAt,
      backgroundImageUpdatedAt: backgroundChanged ? updatedAt : app.user.backgroundImageUpdatedAt,
      backgroundImageDeleted: backgroundChanged ? !backgroundImage : app.user.backgroundImageDeleted,
      settings: {
        ...previousSettings,
        language: $('#setting-language')?.value || previousSettings.language || 'es',
        theme: $('#setting-theme')?.value || previousSettings.theme || 'light',
        textSize,
        largeText: textSize === 'large',
        fontFamily: $('#setting-font')?.value || previousSettings.fontFamily || FONT_OPTIONS[0].id,
        backgroundColor: $('#setting-background-color')?.value || previousSettings.backgroundColor || '#f6f2ff',
        backgroundImage
      }
    };
    await storeRequest('users', 'put', user);
    app.user = user;
    app.clearBackgroundImage = false;
    app.pendingBackgroundImage = '';
    scheduleCloudSync();
    applyVisualPreferences();
    render();
    toast('Preferencias guardadas. Se sincronizarán con tus otros dispositivos al conectarte.');
  }

  function cancelSettingsChanges() {
    app.clearBackgroundImage = false;
    app.pendingBackgroundImage = '';
    render();
  }

  function cancelProfileChanges() {
    render();
  }

  async function saveStudyDuration() {
    const minutes = Number($('#study-duration').value);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return toast('Elige una duración entre 1 y 1440 minutos.');
    app.user.settings = { ...(app.user.settings || {}), studyMinutes: minutes };
    await storeRequest('users', 'put', app.user);
    if (!app.timer && !app.isRest) {
      app.activeStudyMinutes = minutes;
      app.secondsLeft = minutes * 60;
    }
    updateTimerDisplay();
    toast(app.timer || app.isRest
      ? 'Duración guardada para el próximo bloque de estudio.'
      : 'Duración guardada y aplicada al temporizador.');
  }

  function cancelStudyDuration() {
    const input = $('#study-duration');
    if (input) input.value = String(configuredStudyMinutes());
  }

  async function profileSave() {
    const firstName = $('#profile-first').value.trim();
    const lastName = $('#profile-last').value.trim();
    if (!firstName || !lastName) return toast('Escribe tu nombre y apellidos.');
    app.user.firstName = firstName;
    app.user.lastName = lastName;
    await storeRequest('users', 'put', app.user);
    updateAvatar($('#top-avatar'), app.user);
    $('#top-profile-name').textContent = firstName.split(' ')[0];
    toast('Perfil actualizado.');
  }

  async function saveProfileImage(file) {
    if (!file.type.startsWith('image/') || file.type.toLowerCase() === 'image/svg+xml') return toast('Selecciona una imagen compatible desde la galería o la cámara.');
    if (file.size > MAX_PROFILE_IMAGE_SIZE) return toast('La foto no puede superar 10 MB.');
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('No se pudo leer la imagen.'));
      reader.onerror = () => reject(reader.error || new Error('No se pudo leer la imagen.'));
      reader.readAsDataURL(file);
    });
    const source = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Este formato de imagen no es compatible con el navegador.'));
      image.src = dataUrl;
    });
    if (!source.naturalWidth || !source.naturalHeight) return toast('El archivo no contiene una imagen válida.');
    if (source.naturalWidth > 6000 || source.naturalHeight > 6000 || source.naturalWidth * source.naturalHeight > 24000000) {
      return toast('La imagen tiene una resolución demasiado grande.');
    }
    const scale = Math.min(1, 512 / Math.max(source.naturalWidth, source.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo preparar la foto de perfil.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    let profileImage = canvas.toDataURL('image/webp', 0.84);
    if (!profileImage.startsWith('data:image/webp')) profileImage = canvas.toDataURL('image/jpeg', 0.84);
    const updatedUser = {
      ...app.user,
      profileImage,
      profileImageUpdatedAt: nowIso(),
      profileImageDeleted: false
    };
    await storeRequest('users', 'put', updatedUser);
    app.user = updatedUser;
    scheduleCloudSync();
    updateAvatar($('#top-avatar'), app.user);
    render();
    toast('Foto de perfil guardada y pendiente de sincronización con tus otros dispositivos.');
  }

  function reportRows() {
    const term = termTasks();
    return [['Actividad','Materia','Entrega','Estado','Avance','Aprobación','Nota','Periodo'], ...term.map(task => [task.title, task.subject || '', task.dueAt, task.status, task.progress, task.result === 'approved' ? 'Aprobó' : task.result === 'not-approved' ? 'No aprobó' : 'Sin indicar', task.grade ?? '', task.gradeTerm || task.term])];
  }

  function exportCsv() {
    const csv = reportRows().map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadBlob(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), `TaskPro-${currentTerm()}.csv`);
  }

  function exportWord() {
    const rows = reportRows().map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('');
    const average = currentAverage();
    const html = `<html><meta charset="utf-8"><h1>Reporte TaskPro · ${esc(currentTerm())}</h1><p>Promedio: ${average === null ? 'Sin notas' : `${average.toFixed(1)}%`}</p><table border="1" cellspacing="0" cellpadding="6">${rows}</table></html>`;
    downloadBlob(new Blob([html], { type: 'application/msword' }), `TaskPro-${currentTerm()}.doc`);
  }

  function printReport() {
    const report = termTasks();
    const average = currentAverage();
    const win = window.open('', '_blank');
    if (!win) return toast('Permite ventanas emergentes para imprimir el reporte.');
    win.opener = null;
    const rows = report.map(task => `<tr><td>${esc(task.title)}</td><td>${esc(task.subject || '—')}</td><td>${esc(task.result === 'approved' ? 'Aprobó' : task.result === 'not-approved' ? 'No aprobó' : 'Sin evaluar')}</td><td>${task.grade === '' ? '—' : esc(task.grade)}</td></tr>`).join('');
    win.document.write(`<html lang="es"><meta charset="utf-8"><title>Reporte TaskPro</title><style>body{font: var(--tp-font-14, 14px) Arial;margin:35px;color:#24352d}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccd7ce;padding:9px;text-align:left}th{background:#eaf3ed}h1{color:#27765d}</style><h1>Reporte académico · TaskPro</h1><p>Periodo: ${esc(currentTerm())} · Promedio: ${average === null ? 'Sin notas' : `${average.toFixed(1)}%`}</p><table><tr><th>Actividad</th><th>Materia</th><th>Resultado</th><th>Nota</th></tr>${rows || '<tr><td colspan="4">No hay calificaciones para este periodo.</td></tr>'}</table><script>window.onload=()=>window.print();</script></html>`);
    win.document.close();
  }

  async function exportBackup() {
    await refreshRecords();
    const records = [];
    for (const record of app.records) {
      const copy = { ...record };
      if (record.blob instanceof Blob) copy.blob = await blobToBase64(record.blob);
      if (record.attachments) copy.attachments = await Promise.all(record.attachments.map(async file => ({
        ...file, blob: file.blob instanceof Blob ? await blobToBase64(file.blob) : ''
      })));
      records.push(copy);
    }
    const backup = { format: 'taskpro-backup-v1', exportedAt: nowIso(), user: { ...app.user, salt: undefined, passwordHash: undefined, syncToken: undefined }, records };
    downloadBlob(new Blob([JSON.stringify(backup)], { type: 'application/json' }), `TaskPro-copia-${new Date().toISOString().slice(0, 10)}.json`);
  }

  async function blobToBase64(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 8192) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
    }
    return btoa(binary);
  }

  function base64ToBlob(value, type) {
    const binary = atob(value || '');
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return new Blob([bytes], { type });
  }

  async function importBackup(file) {
    try {
      const backup = JSON.parse(await file.text());
      if (backup.format !== 'taskpro-backup-v1' || !Array.isArray(backup.records)) throw new Error('El archivo no es una copia válida de TaskPro.');
      const backupTypes = new Set(['task', 'note', 'study', 'file', 'subject', 'instructor', 'practice', 'practice-settings', 'day-block']);
      let restoredCount = 0;
      for (const record of backup.records) {
        if (typeof record.id !== 'string' || !backupTypes.has(record.type)
          || app.records.some(existing => existing.id === record.id)) continue;
        const restored = { ...record, userId: app.user.document };
        if (restored.type === 'file' && typeof restored.blob === 'string') restored.blob = base64ToBlob(restored.blob, restored.mimeType);
        if (restored.attachments) restored.attachments = restored.attachments.map(attachment => ({
          ...attachment,
          blob: typeof attachment.blob === 'string' ? base64ToBlob(attachment.blob, attachment.type) : attachment.blob
        }));
        await saveRecord(restored);
        if (restored.type === 'practice-settings') {
          app.user.settings = { ...(app.user.settings || {}), practiceCompany: restored.company || '' };
          await storeRequest('users', 'put', app.user);
        }
        restoredCount += 1;
      }
      await refreshRecords();
      render();
      toast(restoredCount
        ? `Copia restaurada: ${restoredCount} registros nuevos. Los existentes no se reemplazaron.`
        : 'No había registros nuevos para restaurar; los existentes no se modificaron.');
    } catch (error) { toast(`No se pudo restaurar: ${error.message}`); }
  }

  async function restoreRecord(id, purge = false) {
    const record = app.records.find(item => item.id === id);
    if (!record) return;
    if (purge) {
      const confirmation = record.type === 'task'
        ? '¿Eliminar esta tarea permanentemente de todos tus dispositivos? No aparecerá en Mis tareas ni en Papelera.'
        : '¿Eliminar este elemento permanentemente de todos tus dispositivos?';
      if (!window.confirm(confirmation)) return;
      if (record.type === 'task') {
        for (const attachment of record.attachments || []) {
          await queueCloudAssetPurge(app.user, 'attachment', attachment.id);
        }
      }
      if (SYNCABLE_RECORD_TYPES.has(record.type)) {
        const tombstone = {
          id: record.id,
          type: 'deleted',
          userId: app.user.document,
          deleted: true,
          purged: true,
          purgePending: true,
          updatedAt: nowIso(),
          syncVersion: Number(record.syncVersion) || 0
        };
        await storeRequest('records', 'put', tombstone);
        replaceCachedRecord(tombstone);
        scheduleCloudSync();
      } else {
        if (record.type === 'file') await queueCloudAssetPurge(app.user, 'library', record.id);
        await storeRequest('records', 'delete', id);
        app.records = app.records.filter(item => item.id !== id);
        if (record.type === 'file') scheduleCloudSync();
      }
      render();
      toast(record.type === 'task' ? 'Tarea eliminada permanentemente.' : 'Elemento eliminado permanentemente.');
      if (record.type === 'task') await syncPushRemindersWithNotice();
      return;
    }
    record.deleted = false;
    await saveRecord(record);
    render();
    toast('Elemento recuperado.');
    if (record.type === 'task') await syncPushRemindersWithNotice();
  }

  async function saveStudySession(minutes) {
    await saveRecord({ id: newId(), type: 'study', userId: app.user.document, subject: '', minutes, completed: true, createdAt: nowIso(), deleted: false });
  }

  function configuredStudyMinutes() {
    const minutes = Number(app.user?.settings?.studyMinutes);
    return Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440 ? minutes : 25;
  }

  function breakMinutes() {
    return app.cycles % 4 === 0 ? 15 : 5;
  }

  function formatTimer(seconds) {
    const safe = Math.max(0, seconds);
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
  }

  function spotifyEmbedInfo(sharedUrl) {
    if (typeof sharedUrl !== 'string') return null;
    let url;
    try {
      url = new URL(sharedUrl);
    } catch {
      return null;
    }
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com' || url.username || url.password) return null;
    const match = url.pathname.match(/^\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{22})\/?$/i);
    if (!match) return null;
    const type = match[1].toLowerCase();
    const id = match[2];
    return {
      type,
      canonicalUrl: `https://open.spotify.com/${type}/${id}`,
      src: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
      height: ['playlist', 'album', 'artist', 'show'].includes(type) ? 352 : 152
    };
  }

  function youtubeEmbedInfo(sharedUrl) {
    if (typeof sharedUrl !== 'string') return null;
    let url;
    try {
      url = new URL(sharedUrl);
    } catch {
      return null;
    }
    const hosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'];
    if (url.protocol !== 'https:' || !hosts.includes(url.hostname) || url.username || url.password) return null;
    const videoPattern = /^[A-Za-z0-9_-]{11}$/;
    const listPattern = /^[A-Za-z0-9_-]{2,128}$/;
    let videoId = '';
    if (url.hostname === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] || '';
    } else if (url.pathname === '/watch') {
      videoId = url.searchParams.get('v') || '';
    } else {
      videoId = url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || '';
    }
    const providedListId = url.searchParams.get('list') || '';
    const playlistId = listPattern.test(providedListId) ? providedListId : '';
    if (!videoPattern.test(videoId)) videoId = '';
    if (!videoId && !playlistId) return null;

    const query = new URLSearchParams();
    if (playlistId) query.set('list', playlistId);
    query.set('rel', '0');
    const type = playlistId ? 'playlist' : 'video';
    return {
      type,
      canonicalUrl: videoId
        ? `https://www.youtube.com/watch?v=${videoId}${playlistId ? `&list=${playlistId}` : ''}`
        : `https://www.youtube.com/playlist?list=${playlistId}`,
      src: videoId
        ? `https://www.youtube-nocookie.com/embed/${videoId}?${query.toString()}`
        : `https://www.youtube-nocookie.com/embed/videoseries?${query.toString()}`,
      height: playlistId ? 352 : 220
    };
  }

  async function saveOnlineMusicLink(event, { inputName, settingKey, parser, service, invalidMessage }) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const player = parser(form.elements[inputName].value.trim());
    if (!player) return toast(invalidMessage);
    const previousSettings = app.user.settings || {};
    const previousVisualUpdatedAt = app.user.visualSettingsUpdatedAt;
    app.user.settings = { ...previousSettings, [settingKey]: player.canonicalUrl };
    app.user.visualSettingsUpdatedAt = nowIso();
    try {
      await storeRequest('users', 'put', app.user);
    } catch (error) {
      app.user.settings = previousSettings;
      app.user.visualSettingsUpdatedAt = previousVisualUpdatedAt;
      return toast(`No se guardó el enlace de ${service}: ${error.message}`);
    }
    scheduleCloudSync();
    render();
    toast(`Reproductor de ${service} conectado. Pulsa reproducir en el reproductor.`);
  }

  function saveSpotifyLink(event) {
    return saveOnlineMusicLink(event, {
      inputName: 'spotifyUrl',
      settingKey: 'spotifyUrl',
      parser: spotifyEmbedInfo,
      service: 'Spotify',
      invalidMessage: 'Pega un enlace seguro de Spotify a una canción, álbum, playlist, episodio o artista.'
    });
  }

  function saveYouTubeLink(event) {
    return saveOnlineMusicLink(event, {
      inputName: 'youtubeUrl',
      settingKey: 'youtubeUrl',
      parser: youtubeEmbedInfo,
      service: 'YouTube',
      invalidMessage: 'Pega un enlace seguro de YouTube o YouTube Music a una canción o playlist.'
    });
  }

  async function disconnectSpotify() {
    return disconnectOnlineMusic('spotifyUrl', 'Spotify');
  }

  async function disconnectYouTube() {
    return disconnectOnlineMusic('youtubeUrl', 'YouTube');
  }

  async function disconnectOnlineMusic(settingKey, service) {
    const previousSettings = app.user.settings || {};
    const previousVisualUpdatedAt = app.user.visualSettingsUpdatedAt;
    const nextSettings = { ...previousSettings };
    delete nextSettings[settingKey];
    app.user.settings = nextSettings;
    app.user.visualSettingsUpdatedAt = nowIso();
    try {
      await storeRequest('users', 'put', app.user);
    } catch (error) {
      app.user.settings = previousSettings;
      app.user.visualSettingsUpdatedAt = previousVisualUpdatedAt;
      return toast(`No se desconectó ${service}: ${error.message}`);
    }
    scheduleCloudSync();
    render();
    toast(`Se quitó el reproductor de ${service}.`);
  }

  function updateTimerDisplay() {
    const english = app.user?.settings?.language === 'en';
    const visualMode = studyTimerVisualMode();
    const paused = visualMode === 'paused';
    const display = $('#timer-display');
    if (display) display.textContent = formatTimer(app.secondsLeft);
    const hero = $('.pomodoro-hero');
    if (hero) hero.classList.toggle('is-rest', app.isRest);
    const focusCard = $('.focus-card--study');
    if (focusCard) focusCard.classList.toggle('is-rest', app.isRest);
    const cycle = app.isRest ? (app.cycles % 4 || 4) : (app.cycles % 4) + 1;
    const mode = $('#timer-mode');
    if (mode) mode.textContent = app.isRest
      ? `${app.cycles % 4 === 0 ? (english ? 'Long break' : 'Descanso largo') : (english ? 'Break' : 'Descanso')} · ${breakMinutes()} ${english ? 'minutes' : 'minutos'}`
      : `${english ? 'Study block' : 'Bloque de estudio'} · ${english ? 'cycle' : 'ciclo'} ${cycle} ${english ? 'of' : 'de'} 4 · ${app.activeStudyMinutes || configuredStudyMinutes()} min`;
    const toggle = $('#timer-toggle');
    if (toggle) toggle.textContent = app.timer
      ? (english ? 'Pause' : 'Pausar')
      : paused
        ? (english ? 'Continue' : 'Continuar')
        : (english ? 'Start' : 'Iniciar');
    const state = $('#timer-state');
    if (state) state.textContent = app.isRest
      ? (english ? 'On break' : 'En descanso')
      : app.timer
        ? (english ? 'In progress' : 'En curso')
        : paused
          ? (english ? 'Paused' : 'En pausa')
          : (english ? 'Ready to start' : 'Listo para empezar');
    const cycleDisplay = $('#timer-cycle');
    if (cycleDisplay) cycleDisplay.textContent = `${cycle} de 4`;
    const minutesDisplay = $('#study-minutes');
    if (minutesDisplay) minutesDisplay.textContent = `${studyMinutes()} min`;
    const ring = $('.timer-ring');
    const scene = $('[data-study-mascot-scene="timer"]');
    if (scene) scene.dataset.mode = visualMode;
    if (ring) {
      const duration = app.isRest ? breakMinutes() * 60 : (app.activeStudyMinutes || configuredStudyMinutes()) * 60;
      const progress = 1 - app.secondsLeft / duration;
      const boundedProgress = Math.max(0, Math.min(1, progress));
      ring.style.setProperty('--timer-progress', `${boundedProgress * 360}deg`);
      const progressDisplay = $('#timer-progress-text');
      if (progressDisplay) progressDisplay.textContent = `${Math.round(boundedProgress * 100)}%`;
    }
  }

  function updateMusicControls() {
    const audio = $('#study-audio');
    const button = $('[data-action="music-toggle"]');
    const select = $('#music-track-select');
    if (select && app.currentMusicId) select.value = app.currentMusicId;
    if (button) {
      button.textContent = audio && !audio.paused ? 'Pausar' : 'Reproducir';
      button.setAttribute('aria-pressed', String(Boolean(audio && !audio.paused)));
    }
  }

  async function addMusicFiles(fileList, { silent = false } = {}) {
    const files = [...fileList];
    if (!files.length) return;
    const supportedExtensions = /\.(?:mp3|m4a|aac|wav|ogg|opus|webm|flac)$/i;
    const invalid = files.find(file => !(file.type.startsWith('audio/') || supportedExtensions.test(file.name))
      || file.size === 0 || file.size > MAX_MUSIC_FILE_SIZE);
    if (invalid) {
      throw new Error(`${invalid.name}: selecciona audio compatible de hasta 25 MB.`);
    }
    const addedTracks = [];
    for (const file of files) {
      const extension = file.name.split('.').pop().toLowerCase();
      const inferredType = {
        mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav',
        ogg: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm', flac: 'audio/flac'
      }[extension] || 'audio/mpeg';
      const type = file.type.startsWith('audio/') ? file.type : inferredType;
      const createdAt = nowIso();
      const track = { id: newId(), userId: app.user.document, name: file.name, type, size: file.size, blob: file, createdAt, updatedAt: createdAt };
      await storeRequest('music', 'put', track);
      addedTracks.push(track);
    }
    app.musicTracks = (await storeRequest('music', 'getAllByUser', app.user.document))
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    if (!app.currentMusicId && app.musicTracks.length) app.currentMusicId = app.musicTracks[0].id;
    scheduleCloudSync();
    if (app.view === 'study') render();
    if (!silent) toast(files.length === 1 ? 'Canción agregada a tu playlist offline.' : `${files.length} canciones agregadas a tu playlist offline.`);
    return addedTracks;
  }

  async function playMusicTrack(trackId = app.currentMusicId) {
    const track = app.musicTracks.find(item => item.id === trackId) || app.musicTracks[0];
    if (!track) throw new Error('Agrega canciones de audio a tu playlist para reproducirlas sin conexión.');
    const audio = $('#study-audio');
    if (!audio) throw new Error('El reproductor de música no está disponible.');
    if (app.currentMusicId !== track.id || !audio.src) {
      if (app.musicUrl) URL.revokeObjectURL(app.musicUrl);
      const blob = track.blob.type === track.type ? track.blob : new Blob([track.blob], { type: track.type });
      app.musicUrl = URL.createObjectURL(blob);
      app.currentMusicId = track.id;
      audio.src = app.musicUrl;
      audio.load();
    }
    try {
      await audio.play();
    } catch (error) {
      throw new Error(`No se pudo reproducir ${track.name}: ${error.message}`);
    }
    updateMusicControls();
  }

  async function toggleMusicPlayback() {
    const audio = $('#study-audio');
    if (audio && !audio.paused) {
      audio.pause();
      app.musicStartedByTimer = false;
      updateMusicControls();
      return;
    }
    app.musicStartedByTimer = false;
    await playMusicTrack($('#music-track-select')?.value || app.currentMusicId);
  }

  async function playNextMusicTrack() {
    if (!app.musicTracks.length) return;
    const currentIndex = app.musicTracks.findIndex(track => track.id === app.currentMusicId);
    const next = app.musicTracks[(currentIndex + 1) % app.musicTracks.length];
    await playMusicTrack(next.id);
  }

  async function removeMusicTrack(id) {
    await queueCloudAssetPurge(app.user, 'music', id, nowIso());
    const wasPlaying = app.currentMusicId === id && !$('#study-audio').paused;
    await storeRequest('music', 'delete', id);
    app.musicTracks = app.musicTracks.filter(track => track.id !== id);
    if (app.currentMusicId === id) {
      $('#study-audio').pause();
      $('#study-audio').removeAttribute('src');
      if (app.musicUrl) URL.revokeObjectURL(app.musicUrl);
      app.musicUrl = null;
      app.currentMusicId = app.musicTracks[0]?.id || '';
      if (wasPlaying && app.currentMusicId) await playMusicTrack(app.currentMusicId);
    }
    scheduleCloudSync();
    render();
  }

  async function startTimer() {
    if (app.timer) {
      clearInterval(app.timer);
      app.timer = null;
      if (app.musicStartedByTimer) {
        $('#study-audio').pause();
        app.musicStartedByTimer = false;
      }
      updateMusicControls();
      updateTimerDisplay();
      return;
    }
    if (!app.isRest && !app.activeStudyMinutes) app.activeStudyMinutes = configuredStudyMinutes();
    if (!app.isRest && !app.ambientAudio && app.musicTracks.length && !spotifyEmbedInfo(app.user.settings?.spotifyUrl) && !youtubeEmbedInfo(app.user.settings?.youtubeUrl)) {
      try {
        await playMusicTrack(app.currentMusicId);
        app.musicStartedByTimer = true;
      } catch (error) {
        toast(error.message);
      }
    }
    app.timer = setInterval(async () => {
      app.secondsLeft -= 1;
      updateTimerDisplay();
      if (app.secondsLeft <= 0) {
        clearInterval(app.timer);
        app.timer = null;
        if (!app.isRest) {
          app.cycles += 1;
          await saveStudySession(app.activeStudyMinutes || configuredStudyMinutes());
          app.isRest = true;
          app.activeStudyMinutes = null;
          app.secondsLeft = breakMinutes() * 60;
        } else {
          app.isRest = false;
          app.activeStudyMinutes = configuredStudyMinutes();
          app.secondsLeft = app.activeStudyMinutes * 60;
        }
        if (app.view === 'study') render();
        updateTimerDisplay();
        toast(app.isRest ? '¡Bloque completado! Toma un descanso.' : 'Descanso terminado. Puedes iniciar otro bloque.');
      }
    }, 1000);
    updateTimerDisplay();
  }

  function readPushToken() {
    try {
      const token = localStorage.getItem(PUSH_TOKEN_KEY);
      return token && /^[a-f0-9]{64}$/i.test(token) ? token.toLowerCase() : null;
    } catch (error) {
      console.warn('No se pudo leer la suscripción push guardada.', error);
      return null;
    }
  }

  function updateNotificationButton() {
    const button = $('#notification-button');
    if (!button) return;
    const active = Boolean(app.user && app.pushReady);
    const pendingNotifications = app.user ? notificationItems() : [];
    const hasNotifications = pendingNotifications.length > 0;
    const english = app.user?.settings?.language === 'en';
    button.classList.toggle('is-active', active);
    button.classList.toggle('has-notifications', hasNotifications);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active
      ? (english ? 'View TaskPro notifications' : 'Ver notificaciones de TaskPro')
      : (english ? 'Enable TaskPro notifications' : 'Activar avisos de TaskPro'));
    button.title = active
      ? (english ? 'View notifications' : 'Ver notificaciones')
      : (english ? 'Enable task reminders' : 'Activar avisos de tareas');
    if (hasNotifications) {
      app.notificationEmptyCleanup = false;
      if (typeof navigator.setAppBadge === 'function') {
        navigator.setAppBadge(pendingNotifications.length).catch(error => {
          console.warn('No se pudo actualizar el indicador de la app.', error);
        });
      }
    } else if (!app.notificationEmptyCleanup) {
      app.notificationEmptyCleanup = true;
      if (typeof navigator.clearAppBadge === 'function') {
        navigator.clearAppBadge().catch(error => {
          console.warn('No se pudo limpiar el indicador de la app.', error);
        });
      }
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(registration => registration?.getNotifications())
          .then(notifications => {
            for (const notification of notifications || []) {
              if (/^(?:taskpro-)?[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}-/i.test(notification.tag || '')) notification.close();
            }
          })
          .catch(error => console.warn('No se pudieron limpiar avisos anteriores de TaskPro.', error));
      }
    }
  }

  function updateAmbientSoundButton() {
    const button = $('#ambient-sound-button');
    if (!button) return;
    const active = Boolean(app.ambientAudio);
    const english = app.user?.settings?.language === 'en';
    const label = active
      ? (english ? 'Stop TaskPro sound' : 'Detener sonido de TaskPro')
      : (english ? 'Play TaskPro sound' : 'Reproducir sonido de TaskPro');
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  async function toggleAmbientSound() {
    if (app.ambientAudio) {
      stopAmbientSound();
      toast(app.user?.settings?.language === 'en' ? 'TaskPro sound stopped.' : 'Sonido de TaskPro detenido.');
      return;
    }

    const player = $('#ambient-sound');
    if (!player) throw new Error('No se encontró el archivo de sonido de TaskPro.');
    player.volume = 0.42;
    try {
      await player.play();
    } catch (error) {
      throw new Error(`No se pudo reproducir el sonido de TaskPro: ${error.message}`);
    }
    app.ambientAudio = player;
    updateAmbientSoundButton();
    toast('Sonido de TaskPro reproduciéndose.');
  }

  function stopAmbientSound() {
    const audio = app.ambientAudio;
    if (!audio) return;
    app.ambientAudio = null;
    audio.pause();
    audio.currentTime = 0;
    updateAmbientSoundButton();
  }

  function createPushToken() {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
    try {
      localStorage.setItem(PUSH_TOKEN_KEY, token);
    } catch (error) {
      throw new Error(`No se pudo guardar la suscripción segura en este dispositivo: ${error.message}`);
    }
    return token;
  }

  function decodePushKey(value) {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
    return Uint8Array.from(atob(base64), character => character.charCodeAt(0));
  }

  async function pushApiRequest(endpoint, { token, method = 'GET', body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    let response;
    try {
      response = await fetch(`./api/${endpoint}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
        signal: controller.signal
      });
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('El servidor de avisos tardó demasiado en responder.');
      throw new Error('No se pudo conectar con el servidor de avisos.');
    } finally {
      window.clearTimeout(timeout);
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('El servidor de avisos no devolvió JSON. Verifica que Alwaysdata esté configurado para ejecutar PHP.');
    }
    if (!response.ok) throw new Error(typeof payload?.error === 'string'
      ? payload.error
      : `El servidor de avisos respondió HTTP ${response.status}.`);
    return payload;
  }

  async function syncPushReminders(subscriptionOverride) {
    const token = readPushToken();
    if (!token || !app.user || !('Notification' in window) || Notification.permission !== 'granted'
      || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      app.pushReady = false;
      updateNotificationButton();
      return false;
    }

    const registration = await navigator.serviceWorker.ready;
    const subscription = subscriptionOverride || await registration.pushManager.getSubscription();
    if (!subscription) {
      app.pushReady = false;
      updateNotificationButton();
      throw new Error('No hay una suscripción de este dispositivo. Vuelve a activar los avisos push.');
    }

    await pushApiRequest('push-subscription.php', {
      token,
      method: 'POST',
      body: { subscription: subscription.toJSON() }
    });
    const reminders = tasks().filter(task => task.id && task.dueAt && task.status !== 'completed'
      && (task.reminder24 !== false || task.reminder1 !== false)).map(task => ({
      taskId: task.id,
      dueAt: task.dueAt,
      completed: false,
      reminder24: task.reminder24 !== false && !task.reminded24,
      reminder1: task.reminder1 !== false && !task.reminded1
    }));
    await pushApiRequest('push-reminders.php', {
      token,
      method: 'PUT',
      body: { reminders }
    });
    app.pushReady = true;
    updateNotificationButton();
    return true;
  }

  async function syncPushRemindersWithNotice() {
    if (!readPushToken()) return;
    try {
      await syncPushReminders();
    } catch (error) {
      app.pushReady = false;
      updateNotificationButton();
      console.error('TaskPro push reminder sync failed.', error);
      toast(`Los datos se guardaron en este dispositivo, pero no se sincronizaron los avisos: ${error.message}`);
    }
  }

  async function clearPushScheduleOnSignOut() {
    const token = readPushToken();
    if (!token) return;
    try {
      await pushApiRequest('push-reminders.php', { token, method: 'PUT', body: { reminders: [] } });
    } catch (error) {
      console.error('TaskPro could not clear reminders at sign-out.', error);
      toast(`Se cerrará la sesión, pero no se pudieron quitar los avisos del servidor: ${error.message}`);
    }
    app.pushReady = false;
    updateNotificationButton();
  }

  async function enableNotifications() {
    try {
      if (!app.user) throw new Error('Inicia sesión para activar los avisos de tus tareas.');
      if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error('Este navegador no admite notificaciones push.');
      }
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('No se concedió permiso para mostrar notificaciones.');
      const config = await pushApiRequest('push-config.php');
      if (!config || typeof config.publicKey !== 'string' || !config.publicKey) {
        throw new Error('El servidor no tiene una clave pública push configurada.');
      }

      await navigator.serviceWorker.register('./sw.js');
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodePushKey(config.publicKey)
        });
      }

      if (!readPushToken()) createPushToken();
      app.pushReady = false;
      if (!await syncPushReminders(subscription)) {
        throw new Error('No se pudo sincronizar la programación de avisos de esta cuenta.');
      }
      updateNotificationButton();
      toast('Avisos push activados. Llegarán aunque cierres TaskPro, si el dispositivo está conectado y permite notificaciones.');
      checkReminders();
    } catch (error) {
      app.pushReady = false;
      updateNotificationButton();
      console.error('TaskPro push activation failed.', error);
      toast(`No se pudieron activar los avisos push: ${error.message}`);
    }
  }

  async function disableNotifications() {
    const token = readPushToken();
    if (!token) {
      app.pushReady = false;
      updateNotificationButton();
      return toast('No hay avisos push activados en este dispositivo.');
    }
    let serverRemoved = false;
    try {
      await pushApiRequest('push-subscription.php', { token, method: 'DELETE' });
      serverRemoved = true;
    } catch (error) {
      console.error('TaskPro could not remove the server push subscription.', error);
    }

    let browserRemoved = false;
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      browserRemoved = subscription ? await subscription.unsubscribe() : true;
    } catch (error) {
      console.error('TaskPro could not remove the browser push subscription.', error);
    }

    try {
      localStorage.removeItem(PUSH_TOKEN_KEY);
    } catch (error) {
      console.error('TaskPro could not clear the local push token.', error);
    }
    app.pushReady = false;
    updateNotificationButton();
    toast(serverRemoved && browserRemoved
      ? 'Avisos push desactivados en este dispositivo.'
      : 'Se intentó desactivar los avisos, pero no se pudo confirmar la limpieza completa. Conéctate y vuelve a intentarlo.');
  }

  function notificationItems() {
    const now = Date.now();
    const horizon = now + 7 * 24 * 60 * 60 * 1000;
    const items = tasks().filter(task => task.status !== 'completed' && task.dueAt).map(task => {
      const due = new Date(task.dueAt).getTime();
      if (!Number.isFinite(due) || due > horizon) return null;
      const when = new Intl.DateTimeFormat(dateLocale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(due));
      const english = app.user?.settings?.language === 'en';
      return {
        id: `task:${task.id}:${task.updatedAt || task.dueAt || ''}`,
        kind: 'task',
        overdue: due < now,
        sortAt: due,
        title: task.title,
        detail: `${task.subject ? `${task.subject} · ` : ''}${english ? (due < now ? 'Overdue' : 'Due') : (due < now ? 'Vencimiento atrasado' : 'Entrega')}: ${when}`
      };
    }).filter(Boolean);
    for (const note of notes().filter(item => item.important)) {
      const updated = new Date(note.updatedAt || note.createdAt || 0).getTime();
      items.push({
        id: `note:${note.id}:${note.updatedAt || note.createdAt || ''}`,
        kind: 'note',
        overdue: false,
        sortAt: Number.isFinite(updated) ? updated : 0,
        title: note.title,
        detail: note.body ? note.body.trim().slice(0, 120) : (app.user?.settings?.language === 'en' ? 'Important note' : 'Nota marcada como importante')
      });
    }
    const dismissed = new Set(Array.isArray(app.user?.settings?.dismissedNotificationIds)
      ? app.user.settings.dismissedNotificationIds
      : []);
    return items.filter(item => !dismissed.has(item.id)).sort((a, b) => a.sortAt - b.sortAt).slice(0, 30);
  }

  async function dismissNotification(id) {
    const previousSettings = app.user.settings || {};
    const previousIds = Array.isArray(previousSettings.dismissedNotificationIds)
      ? previousSettings.dismissedNotificationIds.filter(value => typeof value === 'string')
      : [];
    const dismissedNotificationIds = [...new Set([...previousIds, id])].slice(-150);
    const user = {
      ...app.user,
      settings: { ...previousSettings, dismissedNotificationIds }
    };
    await storeRequest('users', 'put', user);
    app.user = user;
    updateNotificationButton();
    const backdrop = $('#notification-list')?.closest('.modal-backdrop');
    if (backdrop) renderNotificationCenter(backdrop);
  }

  function renderNotificationCenter(backdrop) {
    const english = app.user?.settings?.language === 'en';
    const items = notificationItems();
    $('#notification-status', backdrop).textContent = app.pushReady
      ? (english ? 'Push notifications are active on this device. You can turn them off here.' : 'Los avisos push están activos en este dispositivo. Puedes desactivarlos aquí.')
      : (english ? 'Push notifications are off. Enable them to receive task reminders when TaskPro is closed.' : 'Los avisos push están desactivados. Actívalos para recibir recordatorios aunque TaskPro esté cerrada.');
    $('#notification-list', backdrop).innerHTML = items.length
      ? items.map(item => `<article class="notification-item ${item.overdue ? 'overdue' : ''}" data-notification-id="${esc(item.id)}"><span class="notification-item-icon" aria-hidden="true">${item.kind === 'note' ? '✦' : '♧'}</span><div class="notification-item-copy"><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></div><time>${item.kind === 'note' ? (english ? 'Important' : 'Importante') : (item.overdue ? (english ? 'Overdue' : 'Atrasada') : (english ? 'Upcoming' : 'Próxima'))}</time></article>`).join('')
      : `<div class="empty-state"><strong>${english ? 'You are all caught up' : 'Todo al día'}</strong><p>${english ? 'Upcoming tasks and important notes will appear here.' : 'Aquí aparecerán las tareas próximas y las notas importantes.'}</p></div>`;
    const toggle = $('#notification-center-toggle', backdrop);
    toggle.textContent = app.pushReady
      ? (english ? 'Turn off notifications' : 'Desactivar avisos')
      : (english ? 'Enable notifications' : 'Activar avisos');
    toggle.setAttribute('aria-pressed', String(app.pushReady));
  }

  function showNotificationCenter() {
    const { backdrop } = showModal('notifications-modal-template');
    renderNotificationCenter(backdrop);
    const list = $('#notification-list', backdrop);
    let swipeStart = null;
    list.addEventListener('pointerdown', event => {
      const item = event.target.closest('.notification-item');
      if (!item || (event.pointerType === 'mouse' && event.button !== 0)) return;
      swipeStart = { item, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });
    list.addEventListener('pointermove', event => {
      if (!swipeStart || event.pointerId !== swipeStart.pointerId) return;
      const deltaX = event.clientX - swipeStart.x;
      const deltaY = event.clientY - swipeStart.y;
      if (Math.abs(deltaX) < 10 || Math.abs(deltaX) < Math.abs(deltaY)) return;
      swipeStart.item.classList.add('is-swiping');
      swipeStart.item.style.transform = `translateX(${deltaX}px)`;
      swipeStart.item.style.opacity = String(Math.max(.3, 1 - Math.abs(deltaX) / 220));
    });
    list.addEventListener('pointerup', event => {
      if (!swipeStart || event.pointerId !== swipeStart.pointerId) return;
      const start = swipeStart;
      swipeStart = null;
      const deltaX = event.clientX - start.x;
      const deltaY = event.clientY - start.y;
      if (Math.abs(deltaX) < 70 || Math.abs(deltaX) < Math.abs(deltaY) * 1.3) {
        start.item.classList.remove('is-swiping');
        start.item.style.removeProperty('transform');
        start.item.style.removeProperty('opacity');
        return;
      }
      dismissNotification(start.item.dataset.notificationId).catch(error => {
        start.item.classList.remove('is-swiping');
        start.item.style.removeProperty('transform');
        start.item.style.removeProperty('opacity');
        toast(`No se pudo descartar la notificación: ${error.message}`);
      });
    });
    list.addEventListener('pointercancel', event => {
      if (!swipeStart || event.pointerId !== swipeStart.pointerId) return;
      swipeStart.item.classList.remove('is-swiping');
      swipeStart.item.style.removeProperty('transform');
      swipeStart.item.style.removeProperty('opacity');
      swipeStart = null;
    });
    $('#notification-center-toggle', backdrop).addEventListener('click', async event => {
      const toggle = event.currentTarget;
      toggle.disabled = true;
      if (app.pushReady) await disableNotifications();
      else await enableNotifications();
      updateNotificationButton();
      renderNotificationCenter(backdrop);
      toggle.disabled = false;
    });
  }

  async function handleNotificationButton() {
    if (app.pushReady) return showNotificationCenter();
    await enableNotifications();
  }

  async function checkReminders() {
    if (app.pushReady || !('Notification' in window) || Notification.permission !== 'granted') return;
    const current = Date.now();
    for (const task of tasks()) {
      if (task.status === 'completed' || !task.dueAt) continue;
      const due = new Date(task.dueAt).getTime();
      for (const [hours, field, enabled] of [[24, 'reminded24', task.reminder24 !== false], [1, 'reminded1', task.reminder1 !== false]]) {
        if (!enabled) continue;
        const start = due - hours * 3600000;
        if (!task[field] && current >= start && current < start + 3600000) {
          new Notification(`Entrega en ${hours} h`, { body: `${task.title}${task.subject ? ` · ${task.subject}` : ''}`, icon: './taskpro-icon-192.png', tag: `taskpro-${task.id}-${field}` });
          task[field] = true;
          await saveRecord(task);
        }
      }
    }
  }

  function setQuickTaskbotCallButton(active) {
    const button = $('#quick-taskbot-call-toggle');
    if (!button) return;
    const panel = $('#quick-taskbot-panel');
    const label = active ? 'Finalizar llamada' : panel?.classList.contains('is-ended') ? 'Volver a hablar' : 'Iniciar llamada';
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', `${label} por voz`);
    button.classList.toggle('is-active', active);
    $('#quick-taskbot-call-label').textContent = label;
  }

  function stopQuickTaskbotCall(message = '') {
    app.quickTaskbotCallActive = false;
    app.quickTaskbotCallBusy = false;
    app.quickTaskbotRequestId++;
    clearTimeout(app.quickTaskbotRestartTimer);
    app.quickTaskbotRestartTimer = null;
    const recognition = app.quickTaskbotRecognition;
    app.quickTaskbotRecognition = null;
    recognition?.abort();
    app.miniChatController?.abort();
    app.miniChatController = null;
    window.speechSynthesis?.cancel();
    const panel = $('#quick-taskbot-panel');
    panel?.classList.remove('is-listening', 'is-speaking');
    panel?.classList.add('is-ended');
    $('#quick-taskbot-call-speaker').textContent = 'Tú';
    setQuickTaskbotCallButton(false);
    if (message) $('#quick-taskbot-status').textContent = message;
  }

  function closeQuickTaskbot() {
    const panel = $('#quick-taskbot-panel');
    stopQuickTaskbotCall();
    panel?.classList.add('hidden');
    $('#assist-launcher')?.setAttribute('aria-expanded', 'false');
    $('#auth-taskbot-launcher')?.setAttribute('aria-expanded', 'false');
  }

  function enableQuickTaskbotPanelControls(panel) {
    if (!panel || panel.dataset.controlsEnabled === 'true') return;
    panel.dataset.controlsEnabled = 'true';
    let pointerState = null;
    const clampPanelToViewport = () => {
      if (panel.classList.contains('hidden')) return;
      const rect = panel.getBoundingClientRect();
      const width = Math.min(rect.width, Math.max(280, window.innerWidth - 20));
      const height = Math.min(rect.height, Math.max(320, window.innerHeight - 20));
      panel.style.width = `${width}px`;
      panel.style.height = `${height}px`;
      panel.style.left = `${Math.max(10, Math.min(rect.left, window.innerWidth - width - 10))}px`;
      panel.style.top = `${Math.max(10, Math.min(rect.top, window.innerHeight - height - 10))}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    };
    const positionByLauncher = () => {
      const launcher = ['#assist-launcher', '#auth-taskbot-launcher']
        .map(selector => $(selector))
        .find(element => element && element.getBoundingClientRect().width > 0);
      const panelRect = panel.getBoundingClientRect();
      const width = Math.min(panelRect.width || 390, Math.max(280, window.innerWidth - 20));
      const height = Math.min(panelRect.height || 520, Math.max(320, window.innerHeight - 20));
      const launcherRect = launcher?.getBoundingClientRect();
      let left = launcherRect ? launcherRect.right - width : window.innerWidth - width - 18;
      let top = launcherRect ? launcherRect.top - height - 12 : window.innerHeight - height - 96;
      if (top < 10 && launcherRect) top = launcherRect.bottom + 12;
      panel.style.width = `${width}px`;
      panel.style.height = `${height}px`;
      panel.style.left = `${Math.max(10, Math.min(left, window.innerWidth - width - 10))}px`;
      panel.style.top = `${Math.max(10, Math.min(top, window.innerHeight - height - 10))}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    };
    panel.addEventListener('pointerdown', event => {
      const handle = event.target.closest('[data-quick-taskbot-resize]');
      const header = event.target.closest('.quick-taskbot-head');
      if (!handle && (!header || event.target.closest('button, a, input, select'))) return;
      const rect = panel.getBoundingClientRect();
      pointerState = {
        pointerId: event.pointerId,
        mode: handle ? 'resize' : 'move',
        direction: handle?.dataset.quickTaskbotResize || '',
        x: event.clientX,
        y: event.clientY,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
      panel.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    panel.addEventListener('pointermove', event => {
      if (!pointerState || pointerState.pointerId !== event.pointerId) return;
      const deltaX = event.clientX - pointerState.x;
      const deltaY = event.clientY - pointerState.y;
      if (pointerState.mode === 'move') {
        panel.style.left = `${Math.max(10, Math.min(pointerState.left + deltaX, window.innerWidth - panel.offsetWidth - 10))}px`;
        panel.style.top = `${Math.max(10, Math.min(pointerState.top + deltaY, window.innerHeight - panel.offsetHeight - 10))}px`;
        return;
      }
      const direction = pointerState.direction;
      const minWidth = Math.min(280, window.innerWidth - 20);
      const minHeight = Math.min(320, window.innerHeight - 20);
      const maxWidth = Math.min(640, window.innerWidth - 20);
      const maxHeight = Math.min(760, window.innerHeight - 20);
      const fromWest = direction.includes('w');
      const fromNorth = direction.includes('n');
      const widthDelta = fromWest ? -deltaX : deltaX;
      const heightDelta = fromNorth ? -deltaY : deltaY;
      const width = Math.max(minWidth, Math.min(maxWidth, pointerState.width + widthDelta));
      const height = Math.max(minHeight, Math.min(maxHeight, pointerState.height + heightDelta));
      panel.style.width = `${width}px`;
      panel.style.height = `${height}px`;
      panel.style.left = `${Math.max(10, Math.min(fromWest ? pointerState.left + pointerState.width - width : pointerState.left, window.innerWidth - width - 10))}px`;
      panel.style.top = `${Math.max(10, Math.min(fromNorth ? pointerState.top + pointerState.height - height : pointerState.top, window.innerHeight - height - 10))}px`;
    });
    panel.addEventListener('keydown', event => {
      if (!event.target.closest('[data-quick-taskbot-resize]') || !event.key.startsWith('Arrow')) return;
      event.preventDefault();
      const step = event.shiftKey ? 32 : 12;
      const widthDelta = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
      const heightDelta = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
      const width = Math.max(280, Math.min(Math.min(640, window.innerWidth - 20), panel.offsetWidth + widthDelta));
      const height = Math.max(320, Math.min(Math.min(760, window.innerHeight - 20), panel.offsetHeight + heightDelta));
      panel.style.width = `${width}px`;
      panel.style.height = `${height}px`;
      panel.style.left = `${Math.max(10, Math.min(panel.offsetLeft, window.innerWidth - width - 10))}px`;
      panel.style.top = `${Math.max(10, Math.min(panel.offsetTop, window.innerHeight - height - 10))}px`;
    });
    const finishPointer = event => {
      if (pointerState?.pointerId !== event.pointerId) return;
      pointerState = null;
      if (panel.hasPointerCapture(event.pointerId)) panel.releasePointerCapture(event.pointerId);
    };
    panel.addEventListener('pointerup', finishPointer);
    panel.addEventListener('pointercancel', finishPointer);
    window.addEventListener('resize', clampPanelToViewport);
    panel.positionByLauncher = positionByLauncher;
  }

  function toggleQuickTaskbot() {
    const panel = $('#quick-taskbot-panel');
    if (!panel) return;
    if (!panel.classList.contains('hidden')) {
      closeQuickTaskbot();
      return;
    }
    enableQuickTaskbotPanelControls(panel);
    panel.classList.remove('hidden', 'is-ended');
    panel.positionByLauncher();
    const consent = $('#quick-taskbot-ai-consent');
    try {
      const savedConsent = localStorage.getItem('taskpro-taskbot-voice-ai-consent');
      consent.checked = savedConsent === null ? true : savedConsent === 'true';
      if (savedConsent === null) localStorage.setItem('taskpro-taskbot-voice-ai-consent', 'true');
    } catch (error) {
      consent.checked = true;
      console.warn('No se pudo leer la preferencia de IA por voz de Taskbot.', error);
    }
    $('#quick-taskbot-transcript').textContent = '';
    $('#assist-launcher')?.setAttribute('aria-expanded', 'true');
    $('#auth-taskbot-launcher')?.setAttribute('aria-expanded', 'true');
    app.quickTaskbotCallActive = false;
    app.quickTaskbotCallBusy = false;
    setQuickTaskbotCallButton(false);
    $('#quick-taskbot-call-speaker').textContent = 'Tú';
    $('#quick-taskbot-status').textContent = 'Listo para escucharte. Pulsa «Iniciar llamada» cuando quieras.';
  }

  function toggleQuickTaskbotCall() {
    if (app.quickTaskbotCallActive) {
      stopQuickTaskbotCall('Llamada finalizada. Pulsa “Volver a hablar” para retomarla.');
      return;
    }
    const panel = $('#quick-taskbot-panel');
    if (!panel || panel.classList.contains('hidden')) return;
    app.quickTaskbotCallActive = true;
    app.quickTaskbotCallBusy = false;
    panel.classList.remove('is-ended');
    setQuickTaskbotCallButton(true);
    $('#quick-taskbot-status').textContent = 'Solicitando acceso al micrófono…';
    startQuickTaskbotRecognition();
  }

  function startQuickTaskbotRecognition() {
    const panel = $('#quick-taskbot-panel');
    if (!app.quickTaskbotCallActive || !panel || panel.classList.contains('hidden') || app.quickTaskbotCallBusy || app.quickTaskbotRecognition) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      stopQuickTaskbotCall('El reconocimiento de voz no está disponible en este navegador.');
      return;
    }
    if (!window.isSecureContext) {
      stopQuickTaskbotCall('El micrófono requiere una conexión segura. Abre TaskPro con su dirección HTTPS.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = app.user?.settings?.language === 'en' ? 'en-US' : 'es-CO';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    app.quickTaskbotRecognition = recognition;
    recognition.onstart = () => {
      app.quickTaskbotRestartDelay = 500;
      panel.classList.add('is-listening');
      $('#quick-taskbot-status').textContent = 'Escuchando… habla con naturalidad.';
    };
    recognition.onresult = event => {
      const results = Array.from(event.results).slice(event.resultIndex || 0);
      const interim = results.filter(result => !result.isFinal).map(result => result[0]?.transcript || '').join(' ').trim();
      const transcript = results.filter(result => result.isFinal).map(result => result[0]?.transcript || '').join(' ').trim();
      if (interim) {
        $('#quick-taskbot-status').textContent = 'Te escucho…';
        $('#quick-taskbot-transcript').textContent = interim;
      }
      if (!transcript || app.quickTaskbotCallBusy) return;
      app.quickTaskbotCallBusy = true;
      $('#quick-taskbot-transcript').textContent = `Tú: ${transcript}`;
      recognition.stop();
      answerQuickTaskbotByVoice(transcript);
    };
    recognition.onerror = event => {
      const errors = {
        'not-allowed': 'El navegador bloqueó el micrófono. Revisa el permiso de TaskPro y vuelve a iniciar.',
        'service-not-allowed': 'El navegador no permite usar el servicio de reconocimiento de voz.',
        'audio-capture': 'No se pudo iniciar el micrófono. Comprueba el dispositivo y sus permisos.',
        network: 'Se interrumpió el servicio de dictado; intentaré reconectar.',
        'no-speech': 'No detecté voz; sigo escuchando.',
        aborted: ''
      };
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) {
        stopQuickTaskbotCall(errors[event.error]);
      } else if (['network', 'no-speech'].includes(event.error)) {
        $('#quick-taskbot-status').textContent = errors[event.error];
      }
    };
    recognition.onend = () => {
      if (app.quickTaskbotRecognition === recognition) app.quickTaskbotRecognition = null;
      panel.classList.remove('is-listening');
      if (app.quickTaskbotCallActive && !app.quickTaskbotCallBusy && !panel.classList.contains('hidden')) {
        clearTimeout(app.quickTaskbotRestartTimer);
        const delay = Math.min(app.quickTaskbotRestartDelay || 500, 5000);
        app.quickTaskbotRestartDelay = Math.min(Math.round(delay * 1.7), 5000);
        app.quickTaskbotRestartTimer = window.setTimeout(startQuickTaskbotRecognition, delay);
      }
    };
    try {
      recognition.start();
    } catch (error) {
      stopQuickTaskbotCall(`No se pudo iniciar el micrófono: ${error.message}`);
    }
  }

  function finishQuickTaskbotAnswer(requestId, status) {
    const panel = $('#quick-taskbot-panel');
    if (requestId !== app.quickTaskbotRequestId || !panel || panel.classList.contains('hidden')) return;
    panel.classList.remove('is-speaking');
    panel.querySelector('.quick-taskbot-call-avatar')?.classList.remove('is-listening');
    $('#quick-taskbot-call-speaker').textContent = 'Tú';
    app.quickTaskbotCallBusy = false;
    if (!app.quickTaskbotCallActive) return;
    $('#quick-taskbot-status').textContent = status || 'Respuesta lista. Puedes seguir hablando.';
    clearTimeout(app.quickTaskbotRestartTimer);
    app.quickTaskbotRestartTimer = window.setTimeout(startQuickTaskbotRecognition, 350);
  }

  function speakQuickTaskbotAnswer(text, requestId) {
    const panel = $('#quick-taskbot-panel');
    const language = app.user?.settings?.language === 'en' ? 'en' : 'es';
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      finishQuickTaskbotAnswer(requestId, 'Taskbot respondió; la lectura en voz alta no está disponible aquí.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'en' ? 'en-US' : 'es-CO';
    utterance.voice = selectTaskbotVoice(language);
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.volume = 1;
    utterance.onstart = () => {
      if (requestId !== app.quickTaskbotRequestId || !panel || panel.classList.contains('hidden')) return;
      panel.classList.add('is-speaking');
      panel.querySelector('.quick-taskbot-call-avatar')?.classList.add('is-listening');
      $('#quick-taskbot-call-speaker').textContent = 'Taskbot';
      $('#quick-taskbot-status').textContent = 'Taskbot está respondiendo…';
    };
    utterance.onend = () => finishQuickTaskbotAnswer(requestId, 'Respuesta lista. Puedes seguir hablando.');
    utterance.onerror = () => finishQuickTaskbotAnswer(requestId, 'No se pudo reproducir la respuesta; sigo escuchando.');
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function taskbotOfflineFallback(message, mode, reason = '') {
    const localAnswer = answerChat(message, mode);
    const explanation = reason ? `${reason} ` : '';
    return app.user?.settings?.language === 'en'
      ? `${explanation}Taskbot used its local tools instead. ${localAnswer}`
      : `${explanation}Taskbot usó sus herramientas locales. ${localAnswer}`;
  }

  async function answerQuickTaskbotByVoice(rawMessage) {
    const panel = $('#quick-taskbot-panel');
    const message = String(rawMessage || '').trim();
    if (!message || !app.quickTaskbotCallActive || !panel || panel.classList.contains('hidden')) return;
    const requestId = ++app.quickTaskbotRequestId;
    const consent = $('#quick-taskbot-ai-consent').checked;
    const personalAnswer = answerPersonalTaskbot(message);
    const responseMode = taskbotQuestionMode(message, 'academic');
    const useOnlineAI = consent && !personalAnswer;
    app.miniChatMessages.push({ text: message, user: true, localOnly: Boolean(personalAnswer) });
    $('#quick-taskbot-status').textContent = personalAnswer
      ? 'Taskbot está revisando tus tareas guardadas en este dispositivo…'
      : useOnlineAI
        ? 'Taskbot está pensando…'
        : 'Responderé con mis herramientas locales; activa IA online si quieres consultar el servicio externo.';
    let answer;
    let answerLocalOnly = Boolean(personalAnswer);
    try {
      answer = personalAnswer || (useOnlineAI
        ? await requestTaskbotOnline(responseMode, app.miniChatMessages, 'miniChatController')
        : answerChat(message, responseMode));
    } catch (error) {
      if (requestId !== app.quickTaskbotRequestId || !app.quickTaskbotCallActive) return;
      console.error('Taskbot voice request failed.', error);
      answer = taskbotOfflineFallback(message, responseMode, error instanceof TaskbotServiceError ? error.message : '');
      answerLocalOnly = true;
    }
    if (requestId !== app.quickTaskbotRequestId || !app.quickTaskbotCallActive || panel.classList.contains('hidden')) return;
    app.miniChatController = null;
    app.miniChatMessages.push({ text: answer, user: false, localOnly: answerLocalOnly });
    $('#quick-taskbot-transcript').textContent = `Tú: ${message}\nTaskbot: ${answer}`;
    speakQuickTaskbotAnswer(answer, requestId);
  }

  function showChat({ startVoice = false } = {}) {
    closeQuickTaskbot();
    const existing = $('.chat-panel');
    if (existing) {
      if (startVoice) toggleChatVoice(existing);
      else if (!startVoice) closeChat(existing);
      return existing;
    }
    const english = app.user?.settings?.language === 'en';
    if (!app.chatMessages.length) {
      app.chatMessages.push({
        text: english
          ? `Hi${app.user?.firstName ? `, ${app.user.firstName}` : ''}! I'm Taskbot, your personal study assistant. Ask what tasks and reminders you have today or how to use TaskPro.`
          : `¡Hola${app.user?.firstName ? `, ${app.user.firstName}` : ''}! Soy Taskbot, tu asistente personal de estudio. Pregúntame qué tareas y recordatorios tienes hoy o cómo usar TaskPro.`,
        user: false
      });
    }
    document.body.classList.add('chat-open');
    closeMobileSidebar();
    const mobileChatTab = $('.mobile-tab[data-action="chat-toggle"]');
    mobileChatTab?.classList.add('active');
    mobileChatTab?.setAttribute('aria-pressed', 'true');
    const panel = document.createElement('section');
    panel.className = 'chat-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Taskbot de TaskPro');
    panel.innerHTML = `<header class="chat-head" title="Taskbot, asistente de estudio">
      <button class="chat-bot-avatar assistant-drone-avatar" type="button" aria-label="Toca la mascota para hablar con Taskbot" aria-pressed="false">${taskbotMascotLayers()}</button>
      <span class="chat-brand"><strong>Taskbot</strong><small>Tu asistente de estudio · aquí para ayudarte</small></span>
      <div class="chat-head-actions"><label class="sr-only" for="chat-mode">Modo del asistente</label><select id="chat-mode" aria-label="Modo de ayuda"><option value="academic">General</option><option value="taskpro">TaskPro</option></select><button class="chat-close" type="button" aria-label="Cerrar chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></div>
    </header>
    <div class="chat-body">
      <div class="chat-messages" id="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
      <form class="chat-form" id="chat-form"><label class="sr-only" for="chat-input">Mensaje para Taskbot</label><textarea id="chat-input" name="message" rows="1" maxlength="1200" placeholder="Escribe tu pregunta…" autocomplete="off"></textarea><button id="chat-send" type="submit" aria-label="Enviar pregunta" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3-7-8-1Zm8 1 8-9" /></svg></button></form>
      <label class="chat-ai-consent"><input id="chat-ai-consent" type="checkbox" checked><span>Enviar esta pregunta y el contexto reciente a Groq (externo). Recordar selección</span></label>
      <p class="chat-status" id="chat-status" aria-live="polite">Toca la mascota de Taskbot para iniciar una conversación por voz.</p>
      <small class="chat-disclaimer">IA online de Groq; puede tener límites. TaskPro intenta ocultar correos, teléfonos, documentos identificados y algunos nombres antes de enviar; aun así, no incluyas contraseñas ni datos sensibles y verifica datos importantes. <a href="https://groq.com/privacy-policy/" target="_blank" rel="noopener noreferrer">Privacidad</a>. La conversación por voz puede depender de servicios externos del navegador.</small>
    </div>`;
    document.body.append(panel);
    translateUi(panel);
    const modeSelect = panel.querySelector('#chat-mode');
    const aiConsent = panel.querySelector('#chat-ai-consent');
    modeSelect.value = app.mode;
    try {
      const savedConsent = localStorage.getItem(AI_CONSENT_KEY);
      app.aiConsent = savedConsent === null ? true : savedConsent === 'true';
      if (savedConsent === null) localStorage.setItem(AI_CONSENT_KEY, String(app.aiConsent));
    } catch (error) {
      console.warn('No se pudo leer la preferencia de IA de Taskbot.', error);
      panel.querySelector('#chat-status').textContent = 'No se pudo guardar la preferencia en este navegador.';
    }
    aiConsent.checked = app.aiConsent;
    aiConsent.addEventListener('change', () => {
      app.aiConsent = aiConsent.checked;
      try {
        localStorage.setItem(AI_CONSENT_KEY, String(app.aiConsent));
      } catch (error) {
        console.warn('No se pudo guardar la preferencia de IA de Taskbot.', error);
        panel.querySelector('#chat-status').textContent = 'No se pudo recordar esta preferencia en este navegador.';
      }
    });
    modeSelect.addEventListener('change', event => {
      app.mode = event.target.value;
    });
    panel.querySelector('.chat-close').addEventListener('click', () => closeChat(panel));
    panel.querySelector('.chat-bot-avatar').addEventListener('click', () => toggleChatVoice(panel));
    panel.querySelector('#chat-form').addEventListener('submit', event => {
      event.preventDefault();
      sendChatMessage(panel, event.currentTarget.elements.message.value);
    });
    const input = panel.querySelector('#chat-input');
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 90)}px`;
      refreshChatSend(panel);
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        panel.querySelector('#chat-form').requestSubmit();
      }
    });
    app.chatMessages.forEach(message => appendChatBubble(panel, message));
    refreshChatSend(panel);
    enableChatDragging(panel);
    if (startVoice) toggleChatVoice(panel);
  }

  function closeChat(panel = $('.chat-panel')) {
    if (app.chatTimeout) {
      window.clearTimeout(app.chatTimeout);
      app.chatTimeout = null;
    }
    app.voiceConversation = false;
    app.voiceAwaitingReply = false;
    app.chatRecognition?.abort();
    app.chatRecognition = null;
    app.chatController?.abort();
    app.chatController = null;
    window.speechSynthesis?.cancel();
    document.body.classList.remove('chat-open');
    const mobileChatTab = $('.mobile-tab[data-action="chat-toggle"]');
    mobileChatTab?.classList.remove('active');
    mobileChatTab?.setAttribute('aria-pressed', 'false');
    panel?.remove();
    app.chatMessages = [];
  }

  function enableChatDragging(panel) {
    if (window.matchMedia('(max-width: 760px)').matches) return;
    const handle = panel.querySelector('.chat-head');
    let dragState = null;
    handle.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button, select')) return;
      const bounds = panel.getBoundingClientRect();
      dragState = { pointerId: event.pointerId, offsetX: event.clientX - bounds.left, offsetY: event.clientY - bounds.top };
      panel.style.left = `${bounds.left}px`;
      panel.style.top = `${bounds.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    handle.addEventListener('pointermove', event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const left = Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, event.clientX - dragState.offsetX));
      const top = Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, event.clientY - dragState.offsetY));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    });
    const stopDragging = event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      dragState = null;
    };
    handle.addEventListener('pointerup', stopDragging);
    handle.addEventListener('pointercancel', stopDragging);
  }

  function appendChatBubble(panel, message) {
    const messages = panel.querySelector('#chat-messages');
    const row = document.createElement('div');
    row.className = `chat-message${message.user ? ' user' : ''}`;
    if (!message.user) {
      const avatar = document.createElement('span');
      avatar.className = 'chat-message-avatar assistant-drone-avatar';
      avatar.setAttribute('role', 'img');
      avatar.setAttribute('aria-label', 'Taskbot');
      avatar.innerHTML = taskbotAvatarArt();
      row.append(avatar);
    }
    const bubble = document.createElement('p');
    bubble.className = message.user ? 'assistant-question' : 'assistant-answer';
    bubble.textContent = message.text;
    row.append(bubble);
    messages.append(row);
    messages.scrollTop = messages.scrollHeight;
  }

  function stopVoiceConversation(panel, message) {
    app.voiceConversation = false;
    app.voiceAwaitingReply = false;
    const recognition = app.chatRecognition;
    app.chatRecognition = null;
    recognition?.abort();
    window.speechSynthesis?.cancel();
    if (!panel.isConnected) return;
    panel.classList.remove('voice-mode');
    panel.querySelector('.chat-bot-avatar .taskbot-mascot__frame')?.classList.remove('is-listening');
    const mascot = panel.querySelector('.chat-bot-avatar');
    mascot?.setAttribute('aria-pressed', 'false');
    mascot?.setAttribute('aria-label', 'Toca la mascota para hablar con Taskbot');
    panel.querySelector('#chat-status').textContent = message;
  }

  function startChatRecognition(panel) {
    if (!app.voiceConversation || !panel.isConnected) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const status = panel.querySelector('#chat-status');
    if (!Recognition) {
      stopVoiceConversation(panel, 'El micrófono no está disponible en este navegador. Escribe tu pregunta.');
      return;
    }
    if (!window.isSecureContext) {
      stopVoiceConversation(panel, 'El micrófono requiere una conexión segura. Abre TaskPro con su dirección HTTPS.');
      return;
    }
    const recognition = new Recognition();
    const input = panel.querySelector('#chat-input');
    recognition.lang = app.user?.settings?.language === 'en' ? 'en-US' : 'es-CO';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    app.chatRecognition = recognition;
    status.textContent = 'Solicitando acceso al micrófono…';
    recognition.onstart = () => {
      panel.querySelector('.chat-bot-avatar .taskbot-mascot__frame')?.classList.add('is-listening');
      status.textContent = 'Escuchando…';
    };
    recognition.onresult = event => {
      const results = Array.from(event.results).slice(event.resultIndex || 0);
      const interim = results.filter(result => !result.isFinal).map(result => result[0]?.transcript || '').join(' ').trim();
      if (interim) status.textContent = 'Te escucho…';
      const transcript = results.filter(result => result.isFinal).map(result => result[0]?.transcript || '').join(' ').trim();
      if (!transcript) return;
      app.voiceAwaitingReply = true;
      input.value = transcript;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      panel.querySelector('#chat-form').requestSubmit();
    };
    recognition.onerror = event => {
      const errors = {
        'not-allowed': 'El navegador bloqueó el micrófono. Revisa el permiso de TaskPro y vuelve a iniciar.',
        'service-not-allowed': 'El navegador no permite usar el servicio de dictado.',
        'no-speech': 'No se detectó voz. Inténtalo de nuevo.',
        network: 'El dictado requiere conexión en este navegador.',
        aborted: 'Se canceló el dictado.'
      };
      const message = errors[event.error] || 'No se pudo reconocer la voz. Puedes escribir tu pregunta.';
      if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(event.error)) {
        stopVoiceConversation(panel, message);
      } else if (event.error !== 'aborted') {
        status.textContent = message;
      }
    };
    recognition.onend = () => {
      if (app.chatRecognition === recognition) app.chatRecognition = null;
      panel.querySelector('.chat-bot-avatar .taskbot-mascot__frame')?.classList.remove('is-listening');
      if (app.voiceConversation && !app.voiceAwaitingReply && panel.isConnected) {
        window.setTimeout(() => startChatRecognition(panel), 400);
      }
    };
    try {
      recognition.start();
    } catch (error) {
      stopVoiceConversation(panel, `No se pudo iniciar el micrófono: ${error.message}`);
    }
  }

  function toggleChatVoice(panel) {
    if (app.voiceConversation) {
      stopVoiceConversation(panel, 'Conversación por voz pausada.');
      return;
    }
    app.voiceConversation = true;
    app.voiceAwaitingReply = false;
    panel.classList.add('voice-mode');
    const mascot = panel.querySelector('.chat-bot-avatar');
    mascot?.setAttribute('aria-pressed', 'true');
    mascot?.setAttribute('aria-label', 'Pausar conversación por voz con Taskbot');
    startChatRecognition(panel);
  }

  function selectTaskbotVoice(language) {
    const voices = window.speechSynthesis?.getVoices() || [];
    const prefix = language === 'en' ? /^en[-_]/i : /^es[-_]/i;
    const locale = language === 'en' ? /^en[-_]US$/i : /^es[-_]CO$/i;
    const preferred = voices.filter(voice => prefix.test(voice.lang));
    const femaleVoice = /female|femenina|mujer|sabina|helena|laura|elena|m[oó]nica|paulina|luc[ií]a|isabella|zira|samantha|[#_]f\d/i;
    return preferred.find(voice => locale.test(voice.lang) && femaleVoice.test(voice.name))
      || preferred.find(voice => femaleVoice.test(voice.name))
      || preferred.find(voice => locale.test(voice.lang))
      || preferred[0]
      || null;
  }

  function speakChatMessage(text, panel, onComplete) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      panel.querySelector('#chat-status').textContent = 'La lectura en voz alta no está disponible en este navegador.';
      onComplete?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const language = app.user?.settings?.language === 'en' ? 'en' : 'es';
    utterance.lang = language === 'en' ? 'en-US' : 'es-CO';
    utterance.voice = selectTaskbotVoice(language);
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.volume = 1;
    const mascotFrame = panel.querySelector('.chat-bot-avatar .taskbot-mascot__frame');
    utterance.onstart = () => {
      mascotFrame?.classList.add('is-listening');
      panel.querySelector('#chat-status').textContent = 'Taskbot está respondiendo…';
    };
    utterance.onend = () => {
      mascotFrame?.classList.remove('is-listening');
      if (panel.isConnected) panel.querySelector('#chat-status').textContent = '';
      onComplete?.();
    };
    utterance.onerror = () => {
      mascotFrame?.classList.remove('is-listening');
      if (panel.isConnected) panel.querySelector('#chat-status').textContent = 'No se pudo reproducir la respuesta en voz alta.';
      onComplete?.();
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function addChatBubble(text, user, panel = $('.chat-panel'), localOnly = false) {
    const message = { text, user, localOnly };
    app.chatMessages.push(message);
    if (panel) appendChatBubble(panel, message);
  }

  function refreshChatSend(panel) {
    const input = panel.querySelector('#chat-input');
    const sendButton = panel.querySelector('#chat-send');
    sendButton.disabled = input.disabled || !input.value.trim();
    panel.querySelector('#chat-mode').disabled = input.disabled;
    panel.querySelector('#chat-ai-consent').disabled = input.disabled;
  }

  function sendChatMessage(panel, rawMessage) {
    const input = panel.querySelector('#chat-input');
    const message = String(rawMessage || '').trim();
    if (!message || input.disabled) return;
    const mode = taskbotQuestionMode(message, app.mode);
    const useOnlineAI = panel.querySelector('#chat-ai-consent').checked;
    const personalAnswer = answerPersonalTaskbot(message);
    const voiceReply = app.voiceConversation && app.voiceAwaitingReply;
    input.value = '';
    input.style.height = '';
    addChatBubble(message, true, panel, Boolean(personalAnswer));
    input.disabled = true;
    refreshChatSend(panel);
    const status = panel.querySelector('#chat-status');
    status.textContent = personalAnswer
      ? 'Taskbot está revisando tus tareas guardadas en este dispositivo…'
      : useOnlineAI
        ? 'Taskbot está consultando la IA online…'
        : 'Taskbot está preparando una respuesta…';
    app.chatTimeout = window.setTimeout(async () => {
      app.chatTimeout = null;
      if (!panel.isConnected) return;
      let spokenText = '';
      try {
        const answer = personalAnswer || (useOnlineAI ? await requestTaskbotOnline(mode) : answerChat(message, mode));
        spokenText = answer;
        if (panel.isConnected) addChatBubble(answer, false, panel, Boolean(personalAnswer));
      } catch (error) {
        if (!panel.isConnected) return;
        console.error('Taskbot request failed.', error);
        spokenText = taskbotOfflineFallback(message, mode, error instanceof TaskbotServiceError ? error.message : '');
        addChatBubble(spokenText, false, panel, true);
      } finally {
        if (panel.isConnected) {
          input.disabled = false;
          refreshChatSend(panel);
          if (voiceReply && spokenText) {
            speakChatMessage(spokenText, panel, () => {
              if (voiceReply) {
                app.voiceAwaitingReply = false;
                if (app.voiceConversation && panel.isConnected) startChatRecognition(panel);
              }
            });
          } else {
            status.textContent = '';
            if (!app.voiceConversation) input.focus();
          }
        }
      }
    }, 250);
  }

  async function requestTaskbotOnline(mode = app.mode, messageHistory = app.chatMessages, controllerKey = 'chatController') {
    const conversation = Array.isArray(messageHistory) ? messageHistory : [];
    const latestQuestion = [...conversation].reverse().find(message => message.user)?.text || '';
    const normalizedQuestion = normalizeChatText(latestQuestion);
    const contextDependent = /\b(?:it|that|this|they|them|he|she|there|lo|la|los|las|eso|esa|ese|esto|esta|este|ellos|ellas|all[ií])\b/.test(normalizedQuestion);
    const cacheKey = contextDependent ? '' : `${mode}:${normalizedQuestion}`;
    if (cacheKey && app.chatAnswerCache.has(cacheKey)) return app.chatAnswerCache.get(cacheKey);
    const controller = new AbortController();
    app[controllerKey] = controller;
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    const history = conversation.filter(message => !message.localOnly).slice(-8).map(message => ({
      role: message.user ? 'user' : 'assistant',
      content: anonymizeTaskbotText(String(message.text).slice(0, 1200))
    }));
    try {
      const token = app.adminSessionToken || app.user?.syncToken || '';
      if (!token) {
        throw new TaskbotServiceError('Inicia sesión y sincroniza tu cuenta para usar la IA online.');
      }
      const response = await fetch('./api/taskbot.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        cache: 'no-store',
        body: JSON.stringify({ mode, messages: history }),
        signal: controller.signal
      });
      let payload;
      try {
        payload = await response.json();
      } catch {
        throw new TaskbotServiceError('El servicio de IA online devolvió una respuesta no válida.');
      }
      if (!response.ok) {
        throw new TaskbotServiceError(payload.error || `La IA online no respondió correctamente (${response.status}).`);
      }
      const result = cleanTaskbotOnlineAnswer(payload.answer);
      if (!result) {
        throw new TaskbotServiceError('La IA online no devolvió una respuesta utilizable.');
      }
      if (cacheKey) {
        app.chatAnswerCache.set(cacheKey, result);
        if (app.chatAnswerCache.size > 50) app.chatAnswerCache.delete(app.chatAnswerCache.keys().next().value);
      }
      return result;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new TaskbotServiceError('La consulta a la IA online tardó demasiado. Inténtalo de nuevo.');
      }
      if (error instanceof TaskbotServiceError) throw error;
      console.error('Taskbot Groq request failed.', error);
      throw new TaskbotServiceError('No se pudo conectar con la IA online.');
    } finally {
      window.clearTimeout(timeout);
      if (app[controllerKey] === controller) app[controllerKey] = null;
    }
  }

  function anonymizeTaskbotText(value) {
    let text = String(value || '');
    text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[correo omitido]');
    text = text.replace(
      /\b((?:(?:documento|c[eé]dula|identificaci[oó]n)(?:\s+(?:CC|TI))?|CC|TI|ID)\s*(?:(?:n[uú]mero|nro\.?|#|:|es)\s*)?)\d[\d .-]{3,14}\b/gi,
      '$1[número omitido]'
    );
    text = text.replace(/\b((?:celular|tel[eé]fono|m[oó]vil|whatsapp)\s*(?::|es)?\s*)\+?\d[\d ().-]{5,}\d/gi, '$1[número omitido]');
    text = text.replace(/(?<!\w)(?:\+?57[\s.-]?)?3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}(?!\w)/g, '[teléfono omitido]');
    text = text.replace(
      /\b((?:[Mm]i (?:hijo|hija)|[Ee]l estudiante|[Ll]a estudiante|[Ee]l docente|[Ll]a docente|estudiante|docente|profesor(?:a)?)\s+)([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,2})\b/g,
      '$1[persona omitida]'
    );
    const fullName = [app.user?.firstName, app.user?.lastName].filter(Boolean).join(' ').trim();
    if (fullName.length >= 5) {
      const escapedName = fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      text = text.replace(new RegExp(escapedName, 'gi'), '[persona omitida]');
    }
    return text;
  }

  function cleanTaskbotOnlineAnswer(value) {
    const lines = String(value || '').replace(/\r\n?/g, '\n').split('\n');
    const cleaned = lines.map(line => {
      let text = line.trim();
      if (!text) return '';
      text = text.replace(/^(?:(?:\*\*|__)\s*)?[-*+]\s+/, '');
      text = text.replace(/^\d+[.)]\s+/, '');
      text = text.replace(/^#{1,3}\s+/, '');
      text = text.replace(/^```(?:\w+)?\s*$/, '');
      if (/^[*_#=-]{3,}$/.test(text)) return '';
      text = text.replace(/\*\*(.+?)\*\*|__(.+?)__/g, '$1$2');
      text = text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1');
      text = text.replace(/`([^`]+)`/g, '$1');
      return text;
    }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return cleaned.slice(0, 4000);
  }

  function normalizeChatText(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  }

  function extractStudyText(text) {
    const colon = text.indexOf(':');
    if (colon >= 0) return text.slice(colon + 1).trim();
    return text.replace(/^\s*(?:por favor\s+)?(?:resumir|resume|resumen|preguntas?|quiz|repaso|tarjetas|flashcards)\b\s*(?:de|sobre)?\s*/i, '').trim();
  }

  function extractArithmeticExpression(text) {
    const command = text.match(/(?:resuelve|calcula|cu[aá]nto\s+es|resultado\s+de|operaci[oó]n|explica\s+paso\s+a\s+paso)\s*[:=]?\s*([0-9\s()+\-*/×÷−.,]+)/i);
    if (command) return command[1].trim().replace(/[?=]+$/, '');
    const expression = text.trim().replace(/[?=]+$/, '');
    return /^[0-9\s()+\-*/×÷−.,]+$/.test(expression) ? expression : null;
  }

  function solveArithmetic(expression) {
    if (expression.length > 100) return { error: 'La operación es demasiado larga. Divide el ejercicio en partes.' };
    const normalized = expression.replace(/,/g, '.').replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-').replace(/\s+/g, '');
    const tokens = normalized.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+\-*/])/g);
    if (!tokens || tokens.join('') !== normalized) return { error: 'Usa solo números, paréntesis y los signos +, −, × o ÷.' };
    let position = 0;
    const steps = [];
    function parseExpression() {
      let value = parseTerm();
      while (tokens[position] === '+' || tokens[position] === '-') {
        const operator = tokens[position++];
        const left = value;
        const right = parseTerm();
        value = operator === '+' ? left + right : left - right;
        steps.push(`${left} ${operator} ${right} = ${value}`);
      }
      return value;
    }
    function parseTerm() {
      let value = parseFactor();
      while (tokens[position] === '*' || tokens[position] === '/') {
        const operator = tokens[position++];
        const left = value;
        const right = parseFactor();
        if (operator === '/' && right === 0) throw new Error('No se puede dividir por cero.');
        value = operator === '*' ? left * right : left / right;
        steps.push(`${left} ${operator === '*' ? '×' : '÷'} ${right} = ${value}`);
      }
      return value;
    }
    function parseFactor() {
      const token = tokens[position++];
      if (token === '+' || token === '-') return token === '-' ? -parseFactor() : parseFactor();
      if (token === '(') {
        const value = parseExpression();
        if (tokens[position++] !== ')') throw new Error('Falta cerrar un paréntesis.');
        return value;
      }
      if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) throw new Error('Revisa el orden de los números y signos.');
      return Number(token);
    }
    try {
      const value = parseExpression();
      if (position !== tokens.length || !Number.isFinite(value)) return { error: 'No pude interpretar esa operación.' };
      return { value, steps };
    } catch (error) {
      return { error: error.message };
    }
  }

  function explainArithmetic(text) {
    const expression = extractArithmeticExpression(text);
    if (!expression) return null;
    const solution = solveArithmetic(expression);
    if (solution.error) return `No pude resolver esa operación: ${solution.error}`;
    if (!solution.steps.length) return `El resultado es ${Number(solution.value.toFixed(8))}.`;
    const describeStep = step => {
      const match = step.match(/^(-?\d+(?:\.\d+)?)\s+([+\-×÷])\s+(-?\d+(?:\.\d+)?)\s+=\s+(-?\d+(?:\.\d+)?)$/);
      if (!match) return step;
      const [, left, operator, right, result] = match;
      const explanations = {
        '+': `sumo ${left} y ${right}`,
        '-': `resto ${right} a ${left}`,
        '×': `multiplico ${left} por ${right}`,
        '÷': `divido ${left} entre ${right}`
      };
      return `${explanations[operator]}: ${left} ${operator} ${right} = ${result}`;
    };
    return `${solution.steps.map((step, index) => `${index === 0 ? 'Primero' : 'Luego'}, ${describeStep(step)}`).join('. ')}. Así, el resultado es ${Number(solution.value.toFixed(8))}.`;
  }

  function taskbotGradeAnswer(lower) {
    const english = app.user?.settings?.language === 'en';
    const graded = completedTasks().filter(task => task.grade !== '' && task.grade != null && Number.isFinite(Number(task.grade)));
    if (!graded.length) return english
      ? 'There are no saved grades yet. When you receive one, open “Grades and reports”, choose “Add grade”, and link it to a completed task.'
      : 'Todavía no hay calificaciones guardadas. Cuando recibas una nota, ve a “Notas y reportes”, pulsa “Agregar calificación” y relaciónala con una tarea finalizada.';
    const selectedSubject = subjects().find(subject => lower.includes(normalizeChatText(subject.name)));
    const explicitSubject = lower.match(/(?:en|de|por|in|for|of)\s+(?:(?:la|el)\s+)?(?:materia|asignatura|subject|course)?\s*(.+?)(?:\?|$)/);
    const subjectQuery = selectedSubject?.name || (explicitSubject && !/^(?:todas|cada materia|materia|todas las materias)$/.test(explicitSubject[1].trim())
      ? explicitSubject[1].trim().replace(/[.!]+$/, '')
      : '');
    const matching = subjectQuery
      ? graded.filter(task => normalizeChatText(task.subject || '').includes(normalizeChatText(subjectQuery)))
      : graded;
    if (!matching.length) return english
      ? `I couldn't find saved grades for ${subjectQuery ? `“${subjectQuery}”` : 'that subject'}. Check the subject or add the grade in “Grades and reports”.`
      : `No encuentro calificaciones registradas para ${subjectQuery ? `“${subjectQuery}”` : 'esa materia'}. Revisa la materia o agrega la nota desde “Notas y reportes”.`;
    if (subjectQuery) {
      const average = taskAverage(matching);
      const results = matching.map(task => `${task.title}: ${Number(task.grade)}${task.result ? ` (${english ? (task.result === 'approved' ? 'passed' : 'not passed') : (task.result === 'approved' ? 'aprobó' : 'no aprobó')})` : ''}`).join('; ');
      return english
        ? `Your saved grades in ${subjectQuery} are: ${results}. The average is ${average.toFixed(1)}.`
        : `En ${subjectQuery}, tus notas registradas son: ${results}. El promedio de esas notas es ${average.toFixed(1)}.`;
    }
    const grouped = new Map();
    for (const task of matching) {
      const name = task.subject || (english ? 'No subject' : 'Sin materia');
      if (!grouped.has(name)) grouped.set(name, []);
      grouped.get(name).push(task);
    }
    const summary = [...grouped.entries()].map(([name, items]) => `${name}: ${items.map(task => `${task.title} ${Number(task.grade)}`).join(', ')} (promedio ${taskAverage(items).toFixed(1)})`);
    return english
      ? `Your saved grades are: ${summary.join('; ')}.`
      : `Estas son tus calificaciones guardadas: ${summary.join('; ')}.`;
  }

  function answerPersonalTaskbot(input) {
    const lower = normalizeChatText(String(input || '').trim());
    if (!lower) return null;
    const english = app.user?.settings?.language === 'en';
    const taskWords = /\b(?:tareas?|actividades?|entregas?|pendientes?|obligaciones?|tasks?|assignments?|homework)\b/.test(lower);
    const scheduleWords = /\b(?:agenda|calendario|calendar|schedule)\b/.test(lower);
    const asksToday = /\b(?:hoy|today)\b/.test(lower);
    const asksTomorrow = /\b(?:manana|tomorrow)\b/.test(lower);
    const asksWeek = /\b(?:esta semana|this week)\b/.test(lower);
    const asksOverdue = /\b(?:atrasad\w*|vencid\w*|overdue|late)\b/.test(lower);
    const asksReminder = /\b(?:recordatorios?|avisos?|reminders?|notifications?)\b/.test(lower);
    const asksHowToSetReminder = asksReminder && /\b(?:como|activar|configurar|crear|habilitar|desactivar|how to|how do i|how can i|set|set up|enable|create|turn on|turn off)\b/.test(lower);
    const dateTimeFormat = timestamp => new Intl.DateTimeFormat(dateLocale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp));
    const describeTask = task => {
      const details = [
        task.subject || (english ? 'No subject' : 'Sin materia'),
        task.dueAt ? `${english ? 'due' : 'entrega'} ${fmtDue(task.dueAt)}` : (english ? 'no due date' : 'sin fecha de entrega'),
        `${english ? 'priority' : 'prioridad'} ${priorityLabel(task.priority).toLocaleLowerCase()}`,
        `${english ? 'progress' : 'avance'} ${Math.max(0, Math.min(100, Number(task.progress) || 0))}%`
      ];
      if (Number(task.estimate) > 0) details.push(`${task.estimate} ${english ? 'min estimated' : 'min estimados'}`);
      return `${task.title}: ${details.join(', ')}`;
    };
    const pending = tasks().filter(task => task.status !== 'completed');
    const sortedPending = [...pending].sort((first, second) => {
      const firstDue = first.dueAt ? new Date(first.dueAt).getTime() : Infinity;
      const secondDue = second.dueAt ? new Date(second.dueAt).getTime() : Infinity;
      return (Number.isFinite(firstDue) ? firstDue : Infinity) - (Number.isFinite(secondDue) ? secondDue : Infinity);
    });

    const mentionedTask = [...tasks()]
      .filter(task => normalizeChatText(task.title).length >= 4 && lower.includes(normalizeChatText(task.title)))
      .sort((first, second) => second.title.length - first.title.length)[0];
    if (mentionedTask && /\b(?:cuando|fecha|hora|vence|entrega|progreso|avance|estado|prioridad|reminder|recordatorio)\b/.test(lower)) {
      return describeTask(mentionedTask);
    }

    if (asksReminder && !asksHowToSetReminder) {
      const now = new Date();
      let start = now.getTime();
      let end = start + 7 * 24 * 60 * 60 * 1000;
      const dayStart = offset => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + offset);
        return date.getTime();
      };
      if (asksToday) {
        start = Math.max(start, dayStart(0));
        end = dayStart(1);
      } else if (asksTomorrow) {
        start = dayStart(1);
        end = dayStart(2);
      } else if (asksWeek) {
        const weekStart = dayStart(-((now.getDay() + 6) % 7));
        start = Math.max(start, weekStart);
        end = weekStart + 7 * 24 * 60 * 60 * 1000;
      }

      const reminders = [];
      for (const task of pending) {
        const due = new Date(task.dueAt).getTime();
        if (!Number.isFinite(due)) continue;
        for (const [hours, enabled, sent] of [
          [24, task.reminder24 !== false, Boolean(task.reminded24)],
          [1, task.reminder1 !== false, Boolean(task.reminded1)]
        ]) {
          const remindAt = due - hours * 60 * 60 * 1000;
          if (enabled && !sent && remindAt >= start && remindAt < end) {
            reminders.push({
              at: remindAt,
              text: english
                ? `${task.title}: ${hours}-hour reminder at ${dateTimeFormat(remindAt)}; due ${fmtDue(task.dueAt)}`
                : `${task.title}: aviso ${hours} h antes, ${dateTimeFormat(remindAt)}; entrega ${fmtDue(task.dueAt)}`
            });
          }
        }
      }
      for (const note of notes().filter(item => item.important && item.remindAt)) {
        const remindAt = new Date(note.remindAt).getTime();
        if (Number.isFinite(remindAt) && remindAt >= start && remindAt < end) {
          reminders.push({
            at: remindAt,
            text: english
              ? `Important note “${note.title}” at ${dateTimeFormat(remindAt)}`
              : `Nota importante «${note.title}» el ${dateTimeFormat(remindAt)}`
          });
        }
      }
      reminders.sort((first, second) => first.at - second.at);
      if (!reminders.length) return english
        ? 'You have no upcoming task reminders in that period. Check that reminders are enabled on each task and push notifications are allowed on this device.'
        : 'No encuentro avisos de tareas próximos en ese periodo. Revisa que los recordatorios estén activados en cada tarea y que este dispositivo permita las notificaciones.';
      return `${english ? 'Your upcoming reminders are:' : 'Tus próximos recordatorios son:'} ${reminders.slice(0, 8).map(reminder => reminder.text).join('; ')}${reminders.length > 8 ? (english ? `; and ${reminders.length - 8} more.` : `; y ${reminders.length - 8} más.`) : '.'}`;
    }

    const asksPersonalSchedule = /\b(?:que tengo|que hay|cuales son|mi agenda|mi calendario|agenda|my schedule|my calendar|what do i have|show me)\b/.test(lower);
    const asksOwnTaskList = (taskWords || scheduleWords) && (asksToday || asksTomorrow || asksWeek || asksOverdue
      || /\b(?:mis|tengo|programad\w*|my|i have|what|show|list)\b/.test(lower))
      || asksPersonalSchedule && (asksToday || asksTomorrow || asksWeek);
    if (!asksOwnTaskList) return null;

    let matching = sortedPending;
    let period = english ? 'pending' : 'pendientes';
    if (asksOverdue) {
      matching = matching.filter(task => Number.isFinite(new Date(task.dueAt).getTime()) && new Date(task.dueAt).getTime() < Date.now());
      period = english ? 'overdue' : 'atrasadas';
    } else if (asksToday || asksTomorrow || asksWeek) {
      const now = new Date();
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      if (asksTomorrow) start.setDate(start.getDate() + 1);
      if (asksWeek) start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
      const end = new Date(start);
      if (asksWeek) end.setDate(end.getDate() + 7);
      else end.setDate(end.getDate() + 1);
      matching = matching.filter(task => {
        const due = new Date(task.dueAt).getTime();
        return Number.isFinite(due) && due >= start.getTime() && due < end.getTime();
      });
      period = asksWeek
        ? (english ? 'this week' : 'de esta semana')
        : asksTomorrow
          ? (english ? 'tomorrow' : 'para mañana')
          : (english ? 'today' : 'para hoy');
    }

    if (!matching.length) {
      const emptyPeriod = period === 'today'
        ? 'tasks due today'
        : period === 'tomorrow'
          ? 'tasks due tomorrow'
          : period === 'this week'
            ? 'tasks due this week'
            : `${period === 'overdue' ? 'overdue' : 'pending'} tasks`;
      const empty = english
        ? `You have no ${emptyPeriod} saved in TaskPro.`
        : `No tienes tareas ${period} guardadas en TaskPro.`;
      const next = sortedPending.find(task => Number.isFinite(new Date(task.dueAt).getTime()) && new Date(task.dueAt).getTime() >= Date.now());
      return next && (asksToday || asksTomorrow)
        ? `${empty} ${english ? 'Your next task is' : 'Tu próxima tarea es'} ${describeTask(next)}.`
        : empty;
    }

    const countText = english
      ? period === 'pending'
        ? `${matching.length} pending ${matching.length === 1 ? 'task' : 'tasks'}`
        : period === 'overdue'
          ? `${matching.length} overdue ${matching.length === 1 ? 'task' : 'tasks'}`
          : `${matching.length} ${matching.length === 1 ? 'task' : 'tasks'} due ${period}`
      : period === 'pendientes'
        ? `${matching.length} tarea${matching.length === 1 ? '' : 's'} pendiente${matching.length === 1 ? '' : 's'}`
        : period === 'atrasadas'
          ? `${matching.length} tarea${matching.length === 1 ? '' : 's'} atrasada${matching.length === 1 ? '' : 's'}`
          : `${matching.length} tarea${matching.length === 1 ? '' : 's'} ${period}`;
    const details = matching.slice(0, 8).map(describeTask).join('; ');
    return english
      ? `You have ${countText}: ${details}${matching.length > 8 ? `; and ${matching.length - 8} more` : ''}.`
      : `Tienes ${countText}: ${details}${matching.length > 8 ? `; y ${matching.length - 8} más` : ''}.`;
  }

  function taskbotQuestionMode(input, preferredMode) {
    if (preferredMode === 'taskpro') return preferredMode;
    const lower = normalizeChatText(input);
    const appTopic = /\b(?:taskpro|taskbot|aplicacion|app|calendario|calendar|biblioteca|pomodoro|perfil|configuracion|papelera|notas y reportes|grades and reports|recordatorios|reminders|modo concentracion|focus mode|asistente de voz|voice assistant)\b/.test(lower);
    const asksHowTo = /\b(?:como|donde|que|cual|puedo|hago|ver|consultar|usar|uso|utilizar|utilizo|abrir|configurar|activar|desactivar|guardar|crear|editar|exportar|imprimir|funciona|what|where|how|use|open|see|check|set up|enable|can i)\b/.test(lower);
    return appTopic && asksHowTo ? 'taskpro' : preferredMode;
  }

  function answerChat(input, mode) {
    const text = input.trim();
    const lower = normalizeChatText(text);
    if (/^(?:hola|buenas(?: tardes| noches)?|buenos dias|gracias|ayuda)[!.,\s]*$/.test(lower)) {
      return mode === 'taskpro'
        ? '¡Hola! Puedo revisar tus tareas y recordatorios guardados, además de explicarte cómo usar cada sección de TaskPro.'
        : '¡Hola! Puedo consultar tus tareas y recordatorios guardados, ayudarte a organizar el día y responder preguntas sobre TaskPro.';
    }
    const personalAnswer = answerPersonalTaskbot(text);
    if (personalAnswer) return personalAnswer;
    const arithmeticAnswer = explainArithmetic(text);
    if (arithmeticAnswer) return arithmeticAnswer;
    if (/(?:que (?:hago|debo hacer) primero|por donde empiezo|prioriza(?:r)? mis tareas|ruta de estudio|organiza(?:r)? mi estudio|planifica(?:r)? mi estudio|what should i do first|study route|prioritize my tasks)/.test(lower)) {
      const english = app.user?.settings?.language === 'en';
      const route = studyRouteTasks();
      if (!route.length) return english
        ? 'You have no pending tasks saved on this device. Add one and I can suggest a next step.'
        : 'No tienes tareas pendientes guardadas en este dispositivo. Agrega una y te sugeriré por dónde empezar.';
      return `${english ? 'Based on your saved deadlines and priorities, I suggest:' : 'Según las fechas y prioridades que tienes guardadas, te sugiero:'} ${route.map((item, index) => `${index + 1}. ${item.task.title}${item.task.subject ? ` (${item.task.subject})` : ''} — ${studyRouteReason(item, english)}${Number(item.task.estimate || 0) ? `, about ${item.task.estimate} min` : ''}`).join('; ')}. ${english ? 'This recommendation is calculated locally on your device.' : 'Esta recomendación se calcula localmente en tu dispositivo.'}`;
    }
    if (mode !== 'taskpro') {
      const offlineAnswer = answerKnownGeneral(lower);
      if (offlineAnswer) return offlineAnswer;
    }
    if (mode === 'taskpro') {
      const asksForGrades = /calific|promed|\b(?:grades?|scores?|average)\b/.test(lower)
        || (/notas?/.test(lower) && (/\b(?:tengo|saque|obtuve|ingres|registr|agreg|pon)\w*/.test(lower) || subjects().some(subject => lower.includes(normalizeChatText(subject.name)))));
      if (asksForGrades) return taskbotGradeAnswer(lower);
      if (/(?:guia|manual|funciones de taskpro|explicame taskpro|como funciona (?:taskpro|todo)|como se usa (?:taskpro|la app|el programa))/.test(lower)) {
        const english = app.user?.settings?.language === 'en';
        const sections = TASKPRO_GUIDE.map(section => `${section.title[english ? 'en' : 'es']}: ${section.body[english ? 'en' : 'es']}`).join('\n\n');
        return `${english ? 'Here is the TaskPro guide:' : 'Aquí tienes la guía de TaskPro:'}\n\n${sections}\n\n${english ? 'You can also open User guide from the left menu.' : 'También puedes abrir “Guía de uso” desde el menú lateral.'}`;
      }
      if (/reporte|excel|word|pdf/.test(lower)) return 'En “Notas y reportes” consulta el promedio del periodo, calcula una nota objetivo y exporta CSV o Word; también puedes imprimir o guardar el reporte como PDF.';
      if (/practic|empresa|bitacora|jornada|placement/.test(lower)) return app.user?.settings?.language === 'en'
        ? 'Open “Work placement” from the left menu to set a target of up to 900 hours and use the monthly calendar. Select a day to log morning or afternoon hours, company, activity, and supervisor. Daily hours are totaled automatically; entries sync with your account when online.'
         : 'Abre “Prácticas empresariales” en el menú lateral, fija una meta de hasta 900 horas y usa el calendario mensual. Selecciona un día para registrar horas de mañana o tarde, empresa, actividad y supervisor. El total diario se calcula automáticamente y los registros se sincronizan con tu cuenta cuando hay conexión.';
      if (/(?:papelera|borrar|eliminar|recuperar|restaurar)/.test(lower)) return 'Las tareas, notas y archivos eliminados van a la Papelera. Abre esa sección para restaurarlos o eliminarlos permanentemente.';
      if (/(?:mis tareas|pendientes|entregas)/.test(lower)) {
        const pending = tasks().filter(task => task.status !== 'completed').sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
        return pending.length
          ? `Tienes ${pending.length} tarea${pending.length === 1 ? '' : 's'} pendiente${pending.length === 1 ? '' : 's'}: ${pending.slice(0, 5).map(task => `${task.title}${task.subject ? ` (${task.subject})` : ''}, entrega ${fmtDue(task.dueAt)}`).join('; ')}.`
          : 'No tienes tareas pendientes guardadas en este dispositivo.';
      }
      if (/tarea|actividad|entrega|recordatorio/.test(lower)) return 'Para crear una actividad, abre “Mis tareas” y pulsa “Agregar tarea”. Selecciona una materia de la lista; si no tienes ninguna, créala primero en “Materias”. Define fecha y hora de entrega, prioridad y tiempo estimado; también puedes adjuntar archivos y activar avisos de 24 y 1 hora. Al guardar, aparece en el calendario. Al completarla no se pide una nota: cuando la conozcas, agrégala en “Notas y reportes” y selecciónala de tus tareas finalizadas.';
      if (/materia|asignatura|instructor|profesor|subjects?|courses?|teachers?/.test(lower)) {
        const found = subjects().find(subject => lower.includes(normalizeChatText(subject.name)));
        const english = app.user?.settings?.language === 'en';
        if (found) return english
          ? `${found.name}${found.instructor ? ` has ${found.instructor} as its instructor` : ' has no instructor assigned yet'}. You can change it in “Subjects” or manage the instructor in “Instructors”.`
          : `${found.name}${found.instructor ? ` tiene como instructor a ${found.instructor}` : ' todavía no tiene instructor asignado'}. Puedes cambiarlo en “Materias” o administrar el instructor en “Instructores”.`;
        const list = subjects().map(subject => `${subject.name}${subject.instructor ? ` (${subject.instructor})` : ''}`);
        if (english) return list.length
          ? `Your subjects are: ${list.join('; ')}. Open “Subjects” to add one; manage the instructor directory from “Instructors”. When creating a task, select its subject from the dropdown.`
          : 'You have not created any subjects yet. Open “Subjects” to add one and use “Instructors” to register teachers or set a shared default.';
        return list.length
          ? `Tus materias son: ${list.join('; ')}. Para crear otra, abre “Materias”; administra los instructores desde “Instructores”. Al crear una tarea podrás escoger la materia en una lista.`
          : 'Aún no has creado materias. Abre “Materias” para agregar una y “Instructores” para registrar docentes o definir el instructor predeterminado para todas.';
      }
      if (/nota|apunte/.test(lower)) return 'Abre “Notas” para crear una nota y pulsa Guardar; Cancelar descarta los cambios. Las importantes quedan arriba y puedes filtrarlas. Si eliminas una nota, puedes recuperarla desde la Papelera.';
      if (/calend|fecha|semana/.test(lower)) return 'En “Calendario” ves las entregas por mes; en “Inicio” aparece el resumen semanal. Usa las flechas del calendario para cambiar de mes.';
      if (/(foto|imagen|avatar).*(perfil)|(perfil).*(foto|imagen|avatar)/.test(lower)) return 'Abre “Perfil” y elige una foto de la galería o pulsa “Tomar foto” para usar la cámara. Se aceptan imágenes compatibles de hasta 10 MB, se optimizan y se sincronizan con tu cuenta al conectarte.';
      if (/archivo|biblioteca|foto|adjunt/.test(lower)) return 'En “Biblioteca” puedes previsualizar imágenes, PDF y archivos de texto sin descargarlos, o usar el botón Descargar cuando quieras. Otros formatos como Word y PowerPoint necesitan una aplicación compatible. Biblioteca y adjuntos admiten hasta 8 MB por archivo y se sincronizan con tu cuenta; Taskbot no puede leer su contenido.';
      if (/pomodoro|tiempo|estudio|concentr/.test(lower)) return 'Abre “Tiempo de estudio” para elegir entre 1 y 1440 minutos por bloque. El historial conserva las sesiones completadas; el temporizador alterna con descansos de 5 minutos y ofrece uno largo cada cuatro ciclos.';
      if (/perfil|configur|idioma|tema|oscuro|letra|seguridad/.test(lower)) return 'En “Perfil” puedes cambiar tu foto y preferencias. En “Configuración” puedes cambiar idioma, tema y tamaño de letra, activar avisos o descargar una copia de seguridad.';
      if (/sin conex|offline|internet|sincron/.test(lower)) return 'Después de cargarla, puedes usar TaskPro sin conexión y los cambios quedan guardados localmente. Al conectarte con tu cuenta, se sincronizan tareas, notas, materias, calificaciones, prácticas, sesiones, adjuntos, Biblioteca, música, foto de perfil y preferencias. Los archivos se conservan en el servidor hasta un total de 500 MB por cuenta.';
      if (/correo|soporte|ayuda/.test(lower)) return 'Para soporte, abre “Configuración” y pulsa “Enviar correo”. Se abrirá un mensaje dirigido al correo de ayuda configurado.';
      if (/bot|gratis|ia|inteligencia artificial/.test(lower)) return 'Taskbot responde preguntas sobre la app con la guía de funciones disponible. Para preguntas que requieren conocimiento general, usa la IA online gratuita si el permiso está marcado; el servicio puede tener límites o estar temporalmente fuera de servicio. El dictado y la lectura en voz alta dependen del navegador.';
      if (/contrase|iniciar sesion|registr|cuenta|documento/.test(lower)) return 'Puedes crear una cuenta e iniciar sesión con tu documento desde otro dispositivo. Para recuperar el acceso, usa “¿Olvidaste tu contraseña?” e ingresa el código enviado a tu Gmail verificado. El envío solo funciona si el correo de recuperación está configurado en el servidor. Tus registros, archivos y preferencias se sincronizan con tu cuenta cuando hay conexión; el límite total de archivos es 500 MB por cuenta.';
      return 'No estoy seguro de cómo resolver esa pregunta sobre TaskPro todavía. Prueba preguntar por tareas, calendario, notas, archivos, Pomodoro, reportes o funcionamiento sin conexión.';
    }
    if (/resum|resume|resumen/.test(lower)) {
      const content = extractStudyText(text);
      if (content.length < 45) return 'Pega el texto después de “Resumir:”. Necesito un fragmento de varias oraciones y solo resumiré la información que compartas.';
      const sentences = content.split(/(?<=[.!?])\s+|\n+/).map(sentence => sentence.trim()).filter(Boolean);
      const stopWords = new Set(['para', 'como', 'este', 'esta', 'estos', 'estas', 'desde', 'hasta', 'sobre', 'entre', 'cuando', 'donde', 'porque', 'tambien', 'tiene', 'tienen', 'puede', 'pueden', 'pero', 'por', 'con', 'sin', 'una', 'uno', 'unos', 'unas', 'del', 'las', 'los', 'que', 'sus', 'son', 'ser', 'hay', 'muy', 'más', 'mas', 'the', 'and', 'for', 'with', 'this', 'that']);
      const frequency = new Map();
      for (const word of normalizeChatText(content).match(/[a-z0-9]{3,}/g) || []) {
        if (!stopWords.has(word)) frequency.set(word, (frequency.get(word) || 0) + 1);
      }
      const ranked = sentences.map((sentence, index) => {
        const words = normalizeChatText(sentence).match(/[a-z0-9]{3,}/g) || [];
        const score = words.reduce((sum, word) => sum + (frequency.get(word) || 0), 0) / Math.sqrt(Math.max(words.length, 1));
        return { sentence, index, score };
      }).sort((a, b) => b.score - a.score || a.index - b.index);
      const limit = Math.min(3, Math.max(1, Math.ceil(sentences.length / 2)));
      const chosen = [ranked.find(item => item.index === 0), ...ranked.filter(item => item.index !== 0)].slice(0, limit).sort((a, b) => a.index - b.index);
      return `Resumen extractivo local (selecciona ideas del texto, no añade información externa):\n${chosen.map(item => `• ${item.sentence}`).join('\n')}\n\nRevisa la fuente para conservar todos los matices.`;
    }
    if (/tarjeta|flashcard/.test(lower)) {
      const content = extractStudyText(text);
      const cards = content.split(/\n+|(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ])/).map(line => {
        const separator = line.indexOf(':');
        return separator > 0 ? { front: line.slice(0, separator).trim(), back: line.slice(separator + 1).trim().replace(/[.!?]+$/, '') } : null;
      }).filter(card => card && card.front && card.back).slice(0, 8);
      return cards.length
        ? `Tarjetas de memoria creadas localmente:\n${cards.map((card, index) => `${index + 1}. Frente: ${card.front}\n   Reverso: ${card.back}`).join('\n')}\n\nComprueba que cada definición coincida con tus apuntes.`
        : 'Pega tus conceptos en líneas separadas con este formato:\nFotosíntesis: proceso por el que las plantas producen alimento usando luz.\n\nCrearé una tarjeta por cada línea válida.';
    }
    if (/pregunta|quiz|repaso/.test(lower)) {
      const content = extractStudyText(text);
      if (content.length < 50) return 'Pega tus apuntes después de “Preguntas:”. Crearé preguntas de repaso basadas únicamente en ese texto.';
      const topics = content.split(/[.!?\n]+/).map(part => part.trim()).filter(part => part.length > 12).slice(0, 5);
      return topics.length
        ? `Preguntas de repaso basadas en tu texto:\n${topics.map((part, index) => `${index + 1}. ¿Qué idea expresa esta frase: “${part.slice(0, 140)}”?`).join('\n')}\n\nSon preguntas, no respuestas verificadas.`
        : 'No encontré suficiente texto para formar preguntas. Pega algunas oraciones de tus apuntes.';
    }
    if (/plan|organiza|primero|priori/.test(lower)) {
      const priority = tasks().filter(task => task.status !== 'completed').sort((a, b) =>
        new Date(a.dueAt) - new Date(b.dueAt) ||
        ({ high: 0, medium: 1, low: 2 }[a.priority] ?? 1) - ({ high: 0, medium: 1, low: 2 }[b.priority] ?? 1)
      ).slice(0, 3);
      return priority.length ? `Plan sugerido según las entregas más próximas:\n${priority.map((task, index) => `${index + 1}. ${task.title} · ${task.subject || 'Sin materia'} · ${task.estimate || 0} min · ${fmtDue(task.dueAt)} · prioridad ${task.priority || 'media'}`).join('\n')}\n\nEs una sugerencia local; ajústala a tu horario.` : 'No hay tareas pendientes guardadas. Añade tareas con fecha de entrega y podré ordenarlas.';
    }
    if (/foto|imagen|fotograf/.test(lower)) return 'No puedo analizar fotografías: este asistente no usa un modelo visual ni sube imágenes. Transcribe el ejercicio y puedo ayudar con operaciones aritméticas básicas.';
    if (/ejercicio|ecuaci|matem|paso a paso|calcula|resuelve/.test(lower)) return 'Puedo resolver operaciones aritméticas con +, −, ×, ÷ y paréntesis, mostrando sus pasos. Para otros ejercicios, pega el enunciado o tus apuntes; no inventaré una respuesta que no pueda verificar.';
    if (/concepto|explica|significa|definicion/.test(lower)) return 'Para evitar inventar una definición, pega el fragmento de tu libro o tus apuntes y te ayudo a resumirlo o convertirlo en preguntas de estudio.';
    return 'No tengo información suficiente para responder con confianza y no quiero inventar. Pega el enunciado o tus apuntes y dime la materia; también puedo ayudarte a resumir, crear preguntas de estudio o planear tus tareas.';
  }

  function answerKnownGeneral(question) {
    const match = question.match(/(?:cual es la capital de|capital de|what is the capital of|capital of)\s+([a-z\s]+)\??$/);
    if (!match) return null;
    const country = match[1].trim().replace(/\s+/g, ' ');
    const capitals = {
      brasil: ['Brasilia', 'Brazil'],
      brazil: ['Brasilia', 'Brazil'],
      colombia: ['Bogota', 'Colombia'],
      argentina: ['Buenos Aires', 'Argentina'],
      peru: ['Lima', 'Peru'],
      chile: ['Santiago', 'Chile'],
      ecuador: ['Quito', 'Ecuador'],
      venezuela: ['Caracas', 'Venezuela'],
      mexico: ['Ciudad de Mexico', 'Mexico'],
      espana: ['Madrid', 'Spain'],
      spain: ['Madrid', 'Spain'],
      francia: ['Paris', 'France'],
      france: ['Paris', 'France'],
      italia: ['Roma', 'Italy'],
      italy: ['Rome', 'Italy'],
      alemania: ['Berlin', 'Germany'],
      germany: ['Berlin', 'Germany'],
      japon: ['Tokyo', 'Japan'],
      japan: ['Tokyo', 'Japan'],
      canada: ['Ottawa', 'Canada'],
      'estados unidos': ['Washington, D. C.', 'the United States'],
      'united states': ['Washington, D. C.', 'the United States'],
      portugal: ['Lisboa', 'Portugal']
    };
    const result = capitals[country];
    if (!result) return null;
    const english = /what is|capital of/.test(question);
    return english
      ? `The capital of ${result[1]} is ${result[0]}.`
      : `La capital de ${result[1]} es ${result[0]}.`;
  }

  function focusMode() {
    const pending = tasks().filter(task => task.status !== 'completed');
    if (!pending.length) return setView('focus');
    const options = pending.map((task, index) => `${index + 1}. ${task.title} · ${task.subject || 'Sin materia'}`).join('\n');
    const selection = window.prompt(`Elige una tarea (escribe el número):\n${options}`, '1');
    if (selection === null) return;
    const task = pending[Number(selection) - 1];
    if (!task) return toast('Elige un número de la lista.');
    app.focusId = task.id;
    setView('focus');
  }

  function setView(view) {
    if (view === 'admin-records') {
      if (app.user?.role !== 'admin') return toast('Esta sección requiere una sesión de administrador.');
    }
    if (view !== app.view) {
      app.viewHistory.push(app.view);
      if (app.viewHistory.length > 30) app.viewHistory.shift();
    }
    app.query = '';
    $('#global-search').value = '';
    app.view = view;
    closeMobileSidebar();
    render();
    $('#content').focus({ preventScroll: true });
    if (view === 'admin-records') loadAdminRegistrations(1).catch(error => toast(`No se pudieron cargar los registros: ${error.message}`));
  }

  function closeMobileSidebar() {
    $('#sidebar').classList.remove('open');
    document.body.classList.remove('menu-open');
    if (app.user && !$('#workspace').classList.contains('hidden')) syncSidebarToggle();
  }

  function syncSidebarToggle() {
    const desktop = window.matchMedia('(min-width: 761px)').matches;
    const expanded = desktop
      ? !$('#workspace').classList.contains('sidebar-collapsed')
      : $('#sidebar').classList.contains('open');
    const button = $('#menu-toggle');
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', expanded
      ? (desktop ? 'Ocultar menú lateral' : 'Cerrar menú lateral')
      : 'Mostrar menú lateral');
  }

  async function toggleSidebar() {
    const workspace = $('#workspace');
    const sidebar = $('#sidebar');
    if (window.matchMedia('(min-width: 761px)').matches) {
      sidebar.classList.remove('open');
      document.body.classList.remove('menu-open');
      const collapsed = workspace.classList.toggle('sidebar-collapsed');
      syncSidebarToggle();
      app.user.settings = { ...(app.user.settings || {}), sidebarCollapsed: collapsed };
      try {
        await storeRequest('users', 'put', app.user);
      } catch (error) {
        toast(`No se guardó la preferencia del menú: ${error.message}`);
      }
      return;
    }
    const isOpen = sidebar.classList.toggle('open');
    document.body.classList.toggle('menu-open', isOpen);
    syncSidebarToggle();
  }

  function initMobileSidebarGestures() {
    let start = null;
    document.addEventListener('touchstart', event => {
      if (!window.matchMedia('(max-width: 760px)').matches || event.touches.length !== 1) return;
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY, wasOpen: $('#sidebar').classList.contains('open') };
    }, { passive: true });
    document.addEventListener('touchend', event => {
      if (!start || !window.matchMedia('(max-width: 760px)').matches || event.changedTouches.length !== 1) {
        start = null;
        return;
      }
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const wasOpen = start.wasOpen;
      start = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      if (wasOpen && dx < 0) closeMobileSidebar();
      else if (!wasOpen && dx > 0 && touch.clientX < 180) toggleSidebar().catch(error => toast(`No se pudo abrir el menú: ${error.message}`));
    }, { passive: true });
  }

  function goBack() {
    if (app.query) {
      app.query = '';
      $('#global-search').value = '';
      return render();
    }
    app.view = app.viewHistory.pop() || 'home';
    closeMobileSidebar();
    render();
    $('#content').focus({ preventScroll: true });
  }

  async function handleAction(event) {
    const button = event.target.closest('[data-action], [data-view]');
    if (!button) return;
    const action = button.dataset.action;
    const view = button.dataset.view;
    if (view) return setView(view);
    if (action === 'share-taskpro') return shareTaskPro();
    if (action === 'check-task' && event.type === 'click') return;
    const recordId = button.dataset.id || button.closest('[data-id]')?.dataset.id;
    if (action === 'hide-home-taskbot') return setHomeTaskbotCardVisible(false);
    if (action === 'toggle-home-taskbot-card') return setHomeTaskbotCardVisible(Boolean(app.user.settings?.hideHomeTaskbotCard));
    if (action === 'quick-taskbot-toggle') return toggleQuickTaskbot();
    if (action === 'admin-records-page') {
      const page = Number(button.dataset.page);
      if (!Number.isInteger(page) || page < 1) return;
      return loadAdminRegistrations(page).catch(error => toast(`No se pudieron cargar los registros: ${error.message}`));
    }
    if (action === 'pick-profile-image') return $('#profile-image-input').click();
    if (action === 'take-profile-photo') return $('#profile-camera-input').click();
    if (action === 'new-task') return newTask();
    if (action === 'new-subject') return newSubject();
    if (action === 'edit-subject') return newSubject(subjects().find(item => item.id === recordId));
    if (action === 'new-instructor') return newInstructor();
    if (action === 'edit-instructor') return newInstructor(instructors().find(item => item.id === recordId));
    if (action === 'delete-instructor') return deleteInstructor(recordId);
    if (action === 'filter-notes') { app.noteFilter = button.dataset.filter; return render(); }
    if (action === 'filter-notes-subject') { app.noteSubjectFilter = button.dataset.id; return render(); }
    if (action === 'new-grade') return newGrade();
    if (action === 'new-note') return newNote();
    if (action === 'new-subject-note') return newNote(null, recordId);
    if (action === 'show-subject-tasks') { app.taskFilter = 'all'; app.taskSubjectFilter = recordId; return setView('tasks'); }
    if (action === 'show-subject-notes') { app.noteSubjectFilter = recordId; return setView('notes'); }
    if (action === 'edit-task') return editTask(recordId);
    if (action === 'edit-note') return newNote(app.records.find(item => item.id === recordId));
    if (action === 'toggle-task') return toggleTask(recordId);
    if (action === 'check-task') return toggleTask(recordId);
    if (action === 'trash-record') return trashRecord(recordId);
    if (action === 'filter-tasks') { app.taskFilter = button.dataset.filter; return render(); }
    if (action === 'new-day-block') return showDayBlockModal();
    if (action === 'edit-day-block') return showDayBlockModal(app.records.find(item => item.id === recordId && item.type === 'day-block'));
    if (action === 'start-day-block') return startDayBlock(recordId);
    if (action === 'finish-day-block') return finishDayBlock(recordId);
    if (action === 'month-prev') { app.month = new Date(app.month.getFullYear(), app.month.getMonth() - 1, 1); return render(); }
    if (action === 'month-next') { app.month = new Date(app.month.getFullYear(), app.month.getMonth() + 1, 1); return render(); }
    if (action === 'select-practice-day') {
      app.selectedPracticeDate = button.dataset.date;
      app.practiceMonth = new Date(dateFromKey(app.selectedPracticeDate).getFullYear(), dateFromKey(app.selectedPracticeDate).getMonth(), 1);
      return render();
    }
    if (action === 'practice-month-prev') {
      app.practiceMonth = new Date(app.practiceMonth.getFullYear(), app.practiceMonth.getMonth() - 1, 1);
      return render();
    }
    if (action === 'practice-month-next') {
      app.practiceMonth = new Date(app.practiceMonth.getFullYear(), app.practiceMonth.getMonth() + 1, 1);
      return render();
    }
    if (action === 'practice-month-today') {
      app.selectedPracticeDate = dateKey(new Date());
      app.practiceMonth = new Date();
      app.practiceMonth.setDate(1);
      return render();
    }
    if (action === 'upload-file') return $('#library-upload').click();
    if (action === 'download-file') return downloadFile(button);
    if (action === 'preview-file') return previewFile(button);
    if (action === 'delete-file') return trashRecord(button.closest('.file-row').dataset.fileId);
    if (action === 'chat-toggle') {
      const startVoice = button.hasAttribute('data-taskbot-mascot')
        || button.hasAttribute('data-taskbot-floating');
      return showChat({ startVoice });
    }
    if (action === 'ask-taskpro-help') {
      app.mode = 'taskpro';
      const panel = $('.chat-panel');
      if (panel) {
        panel.querySelector('#chat-mode').value = 'taskpro';
        return;
      }
      return showChat();
    }
    if (action === 'chat-close') return closeChat();
    if (action === 'go-back') return goBack();
    if (action === 'timer-toggle') return startTimer();
    if (action === 'timer-reset') {
      clearInterval(app.timer);
      app.timer = null;
      if (app.musicStartedByTimer) $('#study-audio').pause();
      app.musicStartedByTimer = false;
      app.isRest = false;
      app.activeStudyMinutes = configuredStudyMinutes();
      app.secondsLeft = app.activeStudyMinutes * 60;
      updateMusicControls();
      updateTimerDisplay();
      return;
    }
    if (action === 'music-toggle') return toggleMusicPlayback();
    if (action === 'music-next') return playNextMusicTrack();
    if (action === 'music-remove') return removeMusicTrack(recordId);
    if (action === 'spotify-disconnect') return disconnectSpotify();
    if (action === 'youtube-disconnect') return disconnectYouTube();
    if (action === 'focus') return focusMode();
    if (action === 'start-study-route') {
      const task = tasks().find(item => item.id === recordId && item.status !== 'completed');
      if (!task) return toast('Esta tarea ya no está pendiente. Actualiza la ruta de Taskbot.');
      app.focusId = task.id;
      return setView('focus');
    }
    if (action === 'calculate-grade') {
      const current = Number($('#calc-current').value);
      const count = Number($('#calc-count').value);
      const target = Number($('#calc-target').value);
      if (![current, count, target].every(Number.isFinite) || count < 0 || target < 0 || target > 100) return toast('Completa números válidos entre 0 y 100.');
      const needed = target * (count + 1) - current * count;
      $('#calc-result').value = needed <= 0 ? 'Ya alcanzaste el objetivo.' : needed > 100 ? 'No es posible con una sola actividad.' : `${needed.toFixed(1)} / 100`;
      return;
    }
    if (action === 'export-csv') return exportCsv();
    if (action === 'export-word') return exportWord();
    if (action === 'print-report') return printReport();
    if (action === 'backup-export') return exportBackup();
    if (action === 'backup-import') return $('#backup-input').click();
    if (action === 'restore-record') return restoreRecord(button.dataset.id);
    if (action === 'purge-record') return restoreRecord(button.dataset.id, true);
    if (action === 'save-settings') return saveSettings();
    if (action === 'cancel-settings') return cancelSettingsChanges();
    if (action === 'clear-background-image') {
      app.clearBackgroundImage = !app.clearBackgroundImage;
      app.pendingBackgroundImage = '';
      $('#setting-background-image').value = '';
      const status = $('#background-image-status');
      if (status) status.textContent = app.clearBackgroundImage
        ? 'La imagen actual se quitará cuando guardes las preferencias.'
        : 'Puedes usar PNG, JPG, WebP o GIF de hasta 2 MB; la imagen se sincroniza con tu cuenta al conectarte.';
      button.textContent = app.clearBackgroundImage ? 'Cancelar quitar imagen' : 'Quitar imagen de fondo';
      applyVisualPreferences();
      return;
    }
    if (action === 'save-profile') return profileSave();
    if (action === 'cancel-profile') return cancelProfileChanges();
    if (action === 'save-study-duration') return saveStudyDuration();
    if (action === 'cancel-study-duration') return cancelStudyDuration();
    if (action === 'verify-email') return verifyAccountEmail();
    if (action === 'enable-notifications') return enableNotifications();
    if (action === 'disable-notifications') return disableNotifications();
    if (action === 'help-email') { location.href = 'mailto:cardozo.15guzman.07@gmail.com?subject=Ayuda%20con%20TaskPro'; return; }
  }

  async function init() {
    initMascotGaze();
    initMobileSidebarGestures();
    $$('.auth-password-control').forEach(control => {
      const password = control.querySelector('input');
      const revealButton = control.querySelector('.password-reveal');
      const syncRevealButton = () => {
        revealButton.hidden = !password.value;
        if (!password.value) {
          password.type = 'password';
          revealButton.setAttribute('aria-pressed', 'false');
          revealButton.setAttribute('aria-label', 'Mostrar contraseña');
        }
      };
      password.addEventListener('input', syncRevealButton);
      password.addEventListener('focus', syncRevealButton);
      password.form.addEventListener('reset', () => window.setTimeout(syncRevealButton, 0));
      revealButton.addEventListener('click', () => {
        if (!password.value) return;
        const reveal = password.type === 'password';
        password.type = reveal ? 'text' : 'password';
        revealButton.setAttribute('aria-pressed', String(reveal));
        revealButton.setAttribute('aria-label', reveal ? 'Ocultar contraseña' : 'Mostrar contraseña');
        password.focus();
      });
      syncRevealButton();
    });
    try {
      app.db = await openDatabase();
    } catch (error) {
      showAuthMessage(`No se pudo iniciar el almacenamiento local: ${error.message}`);
      return;
    }
    $('#login-tab').addEventListener('click', () => switchAuth('login'));
    $('#register-tab').addEventListener('click', () => switchAuth('register'));
    $$('input[name="document"]').forEach(input => {
      input.addEventListener('input', () => formatDocumentInput(input));
      input.addEventListener('blur', () => formatDocumentInput(input, true));
      input.addEventListener('invalid', () => formatDocumentInput(input, true));
      input.addEventListener('keydown', handleDocumentKeydown);
    });
    const phoneInput = $('#register-phone');
    phoneInput.addEventListener('input', () => formatPhoneInput(phoneInput));
    phoneInput.addEventListener('blur', () => formatPhoneInput(phoneInput, true));
    phoneInput.addEventListener('invalid', () => formatPhoneInput(phoneInput, true));
    $('#forgot-password').addEventListener('click', showForgotPassword);
    $('#resend-reset-code').addEventListener('click', () => resendPasswordResetCode().catch(error => showAuthMessage(`No se pudo reenviar el código: ${error.message}`)));
    $$('[data-auth-action="show-login"]').forEach(button => button.addEventListener('click', () => switchAuth('login')));
    $('#login-form').addEventListener('submit', event => login(event).catch(error => showAuthMessage(`No se pudo iniciar sesión: ${error.message}`)));
    $('#admin-pin').addEventListener('input', event => { event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '').slice(0, 4); });
    $('#register-form').addEventListener('submit', event => register(event).catch(error => showAuthMessage(`No se pudo crear la cuenta: ${error.message}`)));
    $('#forgot-form').addEventListener('submit', event => requestPasswordReset(event).catch(error => showAuthMessage(`No se pudo solicitar la recuperación: ${error.message}`)));
    $('#reset-form').addEventListener('submit', event => resetPassword(event).catch(error => showAuthMessage(`No se pudo restablecer la contraseña: ${error.message}`)));
    $('#logout').addEventListener('click', () => signOut().catch(error => toast(`No se pudo cerrar la sesión correctamente: ${error.message}`)));
    $('#profile-button')?.addEventListener('click', () => setView('settings'));
    $('#top-profile-button').addEventListener('click', () => setView('profile'));
    $('#menu-toggle').addEventListener('click', () => toggleSidebar().catch(error => toast(`No se pudo cambiar el menú: ${error.message}`)));
    $('#sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    $('#notification-button').addEventListener('click', () => handleNotificationButton().catch(error => toast(`No se pudo abrir el centro de notificaciones: ${error.message}`)));
    $('#ambient-sound-button').addEventListener('click', () => toggleAmbientSound().catch(error => toast(error.message)));
    $('#sidebar').addEventListener('click', event => handleAction(event).catch(error => toast(error.message)));
    $('#mobile-nav').addEventListener('click', event => handleAction(event).catch(error => toast(error.message)));
    $('#content').addEventListener('click', event => handleAction(event).catch(error => toast(error.message)));
    $('#content').addEventListener('submit', event => {
      if (event.target.id === 'admin-records-search') {
        event.preventDefault();
        const query = String(new FormData(event.target).get('query') || '');
        return loadAdminRegistrations(1, query).catch(error => toast(`No se pudieron cargar los registros: ${error.message}`));
      }
      if (event.target.id === 'task-search-form') {
        event.preventDefault();
        return;
      }
      if (event.target.id === 'practice-form') savePracticeEntry(event).catch(error => toast(`No se guardó la jornada: ${error.message}`));
      if (event.target.id === 'practice-company-form') savePracticeCompany(event).catch(error => toast(`No se guardó la empresa: ${error.message}`));
      if (event.target.id === 'practice-target-form') savePracticeTarget(event).catch(error => toast(`No se guardó la meta: ${error.message}`));
      if (event.target.id === 'default-instructor-form') saveDefaultInstructor(event).catch(error => toast(`No se guardó el instructor predeterminado: ${error.message}`));
      if (event.target.id === 'spotify-form') saveSpotifyLink(event).catch(error => toast(`No se pudo conectar Spotify: ${error.message}`));
      if (event.target.id === 'youtube-form') saveYouTubeLink(event).catch(error => toast(`No se pudo conectar YouTube: ${error.message}`));
    });
    $('#assist-launcher').addEventListener('click', event => handleAction(event).catch(error => toast(error.message)));
    $('#auth-taskbot-launcher').addEventListener('click', toggleQuickTaskbot);
    $('#quick-taskbot-close').addEventListener('click', closeQuickTaskbot);
    $('#quick-taskbot-call-toggle').addEventListener('click', toggleQuickTaskbotCall);
    $('#quick-taskbot-ai-consent').addEventListener('change', event => {
      try {
        localStorage.setItem('taskpro-taskbot-voice-ai-consent', String(event.currentTarget.checked));
      } catch (error) {
        console.warn('No se pudo guardar la preferencia de IA por voz de Taskbot.', error);
        $('#quick-taskbot-status').textContent = 'No se pudo recordar el permiso en este navegador.';
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !$('#quick-taskbot-panel').classList.contains('hidden')) closeQuickTaskbot();
    });
    $('#content').addEventListener('change', event => {
      if (event.target.matches('.task-check')) handleAction(event).catch(error => toast(error.message));
      if (event.target.id === 'task-subject-filter') { app.taskSubjectFilter = event.target.value; render(); }
      if (event.target.id === 'planner-date') { app.planDate = event.target.value || localDateInput(); render(); }
    });
    $('#content').addEventListener('input', event => {
      if (event.target.id === 'global-search') { app.query = event.target.value.trim(); render(); }
      if (event.target.id === 'task-search-input') {
        const input = event.target;
        const cursor = input.selectionStart ?? input.value.length;
        app.taskSearch = input.value;
        render();
        const refreshed = $('#task-search-input');
        refreshed?.focus({ preventScroll: true });
        refreshed?.setSelectionRange(cursor, cursor);
      }
    });
    $('#global-search').addEventListener('input', event => { app.query = event.target.value.trim(); render(); });
    $('#global-search').addEventListener('keydown', event => { if (event.key === 'Escape') { event.target.value = ''; app.query = ''; render(); } });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#global-search').focus(); }
      if (event.key === 'Escape') {
        if (app.previewUrl) {
          URL.revokeObjectURL(app.previewUrl);
          app.previewUrl = null;
        }
        $('#modal-root').replaceChildren();
        closeChat();
        closeQuickTaskbot();
        closeMobileSidebar();
      }
    });
    $('#content').addEventListener('change', event => {
      if (event.target.id === 'setting-font') {
        const font = FONT_OPTIONS.find(option => option.id === event.target.value);
        const preview = $('#font-preview');
        if (font && preview) {
          preview.style.fontFamily = font.family;
          preview.textContent = `Vista previa · ${font.name}: TaskPro organiza tu día.`;
        }
      }
      if (event.target.id === 'setting-background-color') {
        const preview = $('#setting-background-preview');
        if (preview) preview.style.backgroundColor = event.target.value;
      }
      if (event.target.id === 'music-upload' && event.target.files.length) {
        const input = event.target;
        addMusicFiles(input.files).catch(error => toast(`No se agregaron las canciones: ${error.message}`)).finally(() => { input.value = ''; });
      }
      if (event.target.id === 'music-track-select') app.currentMusicId = event.target.value;
      if (event.target.id === 'setting-background-image') {
        const input = event.target;
        const file = input.files[0];
        app.pendingBackgroundImage = '';
        if (!file) {
          applyVisualPreferences();
          return;
        }
        if (!BACKGROUND_IMAGE_TYPES.has(file.type) || file.size > MAX_BACKGROUND_IMAGE_SIZE) {
          input.value = '';
          applyVisualPreferences();
          toast('Elige una imagen PNG, JPG, WebP o GIF de hasta 2 MB.');
          return;
        }
        app.clearBackgroundImage = false;
        const status = $('#background-image-status');
        if (status) status.textContent = `${file.name} · vista previa activa; pulsa Guardar preferencias para conservarla.`;
        readBackgroundImage(file).then(dataUrl => {
          if (input.files[0] !== file) return;
          app.pendingBackgroundImage = dataUrl;
          const preview = $('#setting-background-preview');
          if (preview) {
            const color = $('#setting-background-color')?.value || '#f6f2ff';
            preview.style.backgroundColor = color;
            preview.style.backgroundImage = `linear-gradient(rgba(255,255,255,.28), rgba(255,255,255,.28)), url("${dataUrl}")`;
          }
          applyVisualPreferences();
        }).catch(error => {
          if (input.files[0] === file) input.value = '';
          app.pendingBackgroundImage = '';
          if (status) status.textContent = error.message;
          applyVisualPreferences();
          toast(`No se pudo preparar la imagen de fondo: ${error.message}`);
        });
      }
      if (event.target.id === 'library-upload' && event.target.files.length) uploadLibraryFiles(event.target.files);
      if (event.target.id === 'backup-input' && event.target.files[0]) importBackup(event.target.files[0]);
      if (['profile-image-input', 'profile-camera-input'].includes(event.target.id) && event.target.files[0]) {
        const input = event.target;
        saveProfileImage(input.files[0]).catch(error => toast(`No se guardó la foto: ${error.message}`)).finally(() => { input.value = ''; });
      }
    });
    window.addEventListener('online', () => {
      app.syncState = '';
      updateSyncStatus();
      if (app.user && (app.user.requiresOnlineLogin || (app.user.emailVerified && !app.user.syncToken))) {
        handleRevokedCloudSession(app.user).catch(error => {
          console.error('TaskPro could not close the invalidated session.', error);
          showAuthMessage('La sesión de este dispositivo ya no es válida. Inicia sesión de nuevo para sincronizar.');
        });
        return;
      }
      if (app.user?.syncToken) {
        startCloudSyncPolling();
        syncRemoteRecords();
      } else if (app.user) {
        syncRemoteAccount(app.user).then(result => {
          if (result?.sessionToken) {
            startCloudSyncPolling();
            return syncRemoteRecords();
          }
          app.syncState = 'error';
          updateSyncStatus();
        }).catch(error => {
          console.error('TaskPro no pudo reanudar la sincronización de la cuenta.', error);
          app.syncState = 'error';
          updateSyncStatus();
        });
      }
      syncPushRemindersWithNotice();
    });
    window.addEventListener('offline', () => {
      app.syncState = '';
      updateSyncStatus();
    });
    $('#study-audio').addEventListener('ended', () => {
      if (app.musicTracks.length) playNextMusicTrack().catch(error => toast(error.message));
    });
    document.addEventListener('visibilitychange', () => {
      const player = app.ambientAudio;
      if (document.visibilityState === 'visible' && navigator.onLine && app.user?.syncToken) {
        startCloudSyncPolling();
        syncRemoteRecords();
      }
      if (document.visibilityState === 'visible' && player?.paused) {
        player.play().catch(error => {
          console.warn('No se pudo reanudar el sonido de TaskPro.', error);
          toast('El navegador pausó el sonido de TaskPro. Toca el botón para reanudarlo.');
        });
      }
    });
    if ('serviceWorker' in navigator) window.addEventListener('focus', checkReminders);
    let savedDoc = null;
    try {
      savedDoc = localStorage.getItem(AUTH_STORAGE_KEY);
    } catch (error) {
      showAuthMessage(`No se pudo revisar la sesión persistente: ${error.message}`);
    }
    if (!savedDoc) {
      try {
        savedDoc = sessionStorage.getItem(AUTH_STORAGE_KEY);
      } catch (error) {
        showAuthMessage(`No se pudo revisar la sesión de esta pestaña: ${error.message}`);
      }
    }
    if (savedDoc === LEGACY_ADMIN_PIN_DOCUMENT) {
      try {
        clearLoginSession();
        savedDoc = null;
        showAuthMessage('Vuelve a ingresar tu PIN para abrir la cuenta administradora existente.');
      } catch (error) {
        showAuthMessage(error.message);
      }
    }
    if (savedDoc) {
      $('#login-form').elements.namedItem('document').value = savedDoc;
      app.user = await storeRequest('users', 'get', savedDoc);
      if (app.user) {
        app.user.role = 'student';
        if (app.user.emailVerified && !app.user.syncToken && navigator.onLine) {
          await handleRevokedCloudSession(app.user);
          return;
        }
        if (app.user.syncToken && navigator.onLine) {
          try {
            const session = await authRequest('session-role', {}, app.user.syncToken);
            app.user.role = session.role === 'admin' ? 'admin' : 'student';
            await storeRequest('users', 'put', app.user);
          } catch (error) {
            if (error.status === 401) {
              await handleRevokedCloudSession(app.user);
              return;
            }
            await storeRequest('users', 'put', app.user);
          }
        }
        await enterWorkspace();
      }
      else {
        try {
          clearLoginSession();
          showAuthMessage('No encontramos una cuenta local para esta sesión. Inicia sesión de nuevo.');
        } catch (error) {
          showAuthMessage(error.message);
        }
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
