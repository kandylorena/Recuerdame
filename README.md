# USACH Notes & Planner

Asistente académico inteligente para estudiantes de la Universidad de Santiago de Chile. Gestiona clases, tareas, exámenes, horarios y notas en un solo lugar, con un lienzo de dibujo integrado como fondo personalizable.

## Características

- **Calendario académico** — Vista mensual, semanal y diaria con 4 tipos de eventos: exámenes, exposiciones, entregas y recordatorios.
- **Materias y horarios** — Registro de materias con profesor, sala, horario y código de color. Grilla semanal automática.
- **Notas rápidas** — CRUD completo con búsqueda y filtro por materia.
- **Lienzo de dibujo** — Pizarra de fondo con lápiz de colores y grosores ajustables. El dibujo persiste automáticamente.
- **Alarma inteligente** — Despertador 3h antes de la primera clase del día. Recordatorios por evento con notificaciones push, sonido y vibración.
- **Perfil USACH** — Selección de carrera (17 carreras), semestre, RUT. Enlaces directos a SIA, Canvas y portal USACH.
- **Respaldos** — Exportación e importación de todos los datos en JSON.
- **Responsive** — Diseño adaptativo para teléfono, tablet y escritorio.

## Stack

- **Frontend:** Vanilla JavaScript (ES Modules)
- **Build:** Vite 5
- **Canvas:** HTML5 Canvas API (document-level events)
- **Persistencia:** localStorage (sin servidor)
- **Estilos:** CSS nativo con variables, glassmorphism, diseño responsive

## Empezar

```bash
git clone <repo-url>
cd Recuerdame
npm install
npm run dev
```

Abre en `http://localhost:3000`.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con hot-reload |
| `npm run build` | Compila a producción en `dist/` |
| `npm run preview` | Vista previa del build de producción |

## Estructura

```
Recuerdame/
├── index.html             # SPA con todos los modales y formularios
├── vite.config.js         # Configuración de Vite
├── package.json
├── src/
│   ├── main.js            # Entry point
│   ├── app.js             # Inicializador y navegación
│   ├── style.css          # ~1100 líneas de CSS (temas, responsive)
│   ├── storage.js         # Capa de datos (localStorage CRUD)
│   ├── canvas.js          # Motor de dibujo con eventos a nivel document
│   ├── calendar.js        # Calendario, eventos y estadísticas
│   ├── notes.js           # CRUD de notas con búsqueda
│   ├── schedule.js        # Materias y grilla horaria semanal
│   ├── profile.js         # Perfil, configuraciones y respaldos
│   └── alarms.js          # Alarma inteligente y recordatorios
└── dist/                  # Build de producción (generado)
```

## Despliegue en Render

El proyecto es una aplicación 100% estática. Para subirla a Render:

1. Sube el código a GitHub/GitLab.
2. En Render: **New + → Static Site** → conecta tu repositorio.
3. Configura:

| Campo | Valor |
|---|---|
| **Build Command** | `npm run build` |
| **Publish Directory** | `dist/` |
| **Start Command** | *(vacío)* |

4. Render compila y sirve los archivos automáticamente.

No necesita servidor, base de datos ni variables de entorno. Los datos persisten en localStorage del navegador.

## Notas técnicas

- El canvas usa eventos a nivel de `document` (`mousedown`, `mousemove`, `mouseup`) porque la UI (z-index 1) está sobre el canvas (z-index 0). Un filtro por `target.closest()` evita dibujar sobre botones e inputs.
- `notes.js` usa un flag `_notesBound` para evitar duplicar event listeners al navegar entre vistas.
- Las variables CSS conservan nombres `--green-*` por compatibilidad, aunque los valores actuales son azules.
- El sonido de alarma está embebido como base64 WAV en el HTML.
