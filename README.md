# Botón de Pánico - Aplicación Ciudadana

Este proyecto es una aplicación móvil desarrollada con **React Native y Expo**, orientada a fortalecer la seguridad ciudadana mediante el envío rápido de alertas de emergencia y denuncias ciudadanas hacia un centro de monitoreo policial.

La aplicación permite reportar incidentes, compartir la ubicación en tiempo real, adjuntar evidencias multimedia y activar un botón de pánico para solicitar asistencia inmediata.

---

## Funcionalidades principales

- **Botón de pánico:** Envía una alerta de emergencia inmediata al centro de monitoreo.
- **Alertas ciudadanas:** Permite reportar incidentes o situaciones sospechosas.
- **Geolocalización automática:** Obtiene y envía la ubicación actual del usuario.
- **Grabación de audio:** Posibilidad de adjuntar evidencia de voz.
- **Carga de evidencias multimedia:** Soporte para fotografías y videos.
- **Historial de alertas:** Consulta de reportes realizados previamente.
- **Autenticación de usuarios:** Acceso mediante credenciales registradas.
- **Notificaciones en tiempo real:** Seguimiento del estado de las alertas enviadas.

---

## Tecnologías utilizadas

- **Frontend:** React Native con Expo
- **Navegación:** Expo Router
- **Backend:** Supabase
- **Base de datos:** PostgreSQL (Supabase)
- **Almacenamiento de archivos:** Supabase Storage
- **Geolocalización:** Expo Location
- **Grabación de audio:** Expo Audio
- **Gestión de estado local:** React Hooks y AsyncStorage

---

## Instalación y uso

1. Clonar el repositorio:

```bash
git clone https://github.com/tuUsuario/boton-panico-app.git
cd boton-panico-app
```

2. Instalar dependencias:

```bash
npm install
```

3. Iniciar el proyecto:

```bash
npx expo start
```

4. Ejecutar la aplicación:

- Android: Expo Go o emulador Android.
- iOS: Expo Go o simulador iOS.

---

## Estructura del proyecto

- **app/**: Pantallas principales de la aplicación.
- **components/**: Componentes reutilizables.
- **services/**: Configuración y conexión con Supabase.
- **assets/**: Imágenes, iconos y recursos gráficos.
- **styles/**: Temas, colores y estilos globales.
- **README.md**: Documentación del proyecto.

---

## Módulos principales

### Inicio de sesión

Permite la autenticación segura de los usuarios registrados en el sistema.

### Botón de pánico

Genera una alerta de emergencia con la ubicación actual del ciudadano.

### Alertas ciudadanas

Permite registrar denuncias acompañadas de descripción, ubicación, audio y evidencias multimedia.

### Historial

Consulta de alertas enviadas y seguimiento de su estado.

### Perfil

Gestión de información personal del usuario.

---

## Seguridad

- Validación de usuarios autenticados.
- Almacenamiento seguro de evidencias en Supabase Storage.
- Registro de ubicación geográfica para cada alerta.
- Control de estados de atención y seguimiento de incidentes.

---

## Cómo contribuir

1. Realiza un fork del proyecto.

2. Crea una nueva rama:

```bash
git checkout -b feature/nueva-funcionalidad
```

3. Realiza tus cambios y registra los commits:

```bash
git commit -m "Descripción del cambio"
```

4. Envía los cambios al repositorio:

```bash
git push origin feature/nueva-funcionalidad
```

5. Crea un Pull Request para revisión.

---

## Autores

Proyecto desarrollado como parte del Sistema Distribuido de Botón de Pánico para la Policía Departamental de Cochabamba.

**Universidad UCATEC**  
**Carrera: Ingeniería de Sistemas**
