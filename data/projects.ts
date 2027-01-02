import type { Project } from "@/types"
import type { Lang } from "@/lib/i18n"

export const projects: Project[] = [
  {
    id: "bovara-mobile-app",
    title: "Bovara: Gestión Ganadera",
    description: "Aplicación móvil para la gestión de inventario y sanidad animal.",
    longDescription:
        "Proyecto personal con miras a Google Play: aplicación en Flutter para la gestión de ganado (inventario, vacunación, registro de medicamentos y trazabilidad) con base de datos local. Reescrita desde una primera versión universitaria en Kotlin; usa Riverpod para el manejo de estado, Drift como base de datos local y GoRouter para la navegación.",
    category: "Mobile Development",
    image: null,
    stack: ["Flutter", "Dart", "Riverpod", "Drift", "GoRouter"],
    links: {
      github: "https://github.com/Dariohg/bovara-app",
    },
    contribution:
        "Diseño y desarrollo completo de la aplicación: arquitectura, base de datos local con Drift, manejo de estado con Riverpod y lógica de negocio.",
    featured: true,
    // Capturas con un hato de ejemplo (datos ficticios)
    screens: [
      { src: "/images/projects/bovara/inicio.webp", label: "Inicio con recordatorios y resumen del hato" },
      { src: "/images/projects/bovara/inventario.webp", label: "Inventario agrupado por categoría" },
      { src: "/images/projects/bovara/ficha.webp", label: "Ficha del animal", statusBar: "light" },
      { src: "/images/projects/bovara/ficha-historial.webp", label: "Historial de vacunas y crías", statusBar: "light" },
      { src: "/images/projects/bovara/sanidad.webp", label: "Campañas de vacunación por lote" },
    ],
  },
  {
    id: "eclosia",
    title: "Eclosia: Incubación de Huevos",
    description: "App móvil para dar seguimiento a la incubación de huevos de gallina, día a día.",
    longDescription:
        "Aplicación en Flutter para iOS y Android que acompaña cada lote de incubación de principio a fin: calcula el día y la fase del lote, arma el calendario de ovoscopías y eclosión, registra lecturas de temperatura con su gráfica y cierra el lote con el conteo de nacimientos para obtener fertilidad, incubabilidad y porcentaje de eclosión. Funciona sin internet: los datos viven en el teléfono y los avisos son notificaciones locales. Incluye reporte en PDF, respaldo y restauración, y está traducida al español y al inglés.",
    category: "Mobile Development",
    image: null,
    stack: ["Flutter", "Riverpod", "Drift", "GoRouter", "fl_chart", "Freezed"],
    links: {},
    contribution:
        "Diseño y desarrollo completo: arquitectura por capas con casos de uso, base de datos local con migraciones probadas, notificaciones programadas, reportes en PDF, respaldo y localización ES/EN, con más de 170 pruebas automatizadas.",
    featured: true,
    // Capturas con lotes de ejemplo (datos ficticios)
    screens: [
      { src: "/images/projects/eclosia/inicio.webp", label: "Inicio: día del lote y tareas de hoy" },
      { src: "/images/projects/eclosia/lotes.webp", label: "Lotes en incubación y anteriores" },
      { src: "/images/projects/eclosia/estadisticas.webp", label: "Estadísticas de fertilidad y eclosión" },
      { src: "/images/projects/eclosia/lote.webp", label: "Calendario de ovoscopías y eclosión" },
      { src: "/images/projects/eclosia/temperatura.webp", label: "Gráfica y bitácora de temperatura" },
    ],
  },
  {
    id: "emotion-ai",
    title: "Emotion AI",
    description: "IA para análisis de atención, emociones y estados cognitivos en tiempo real.",
    longDescription:
        "Sistema de inteligencia artificial integrado en móvil para analizar el estado del usuario en tiempo real mediante visión artificial. Utiliza modelos de TensorFlow Lite y Google ML Kit para procesar el flujo de la cámara y detectar métricas complejas como: nivel de atención, frustración, confusión y somnolencia. El sistema fue desarrollado como un paquete modular en Flutter para la app de alfabetización Aprendia (Chiapas), optimizado para inferencia en el dispositivo (Edge AI).",
    category: "AI & Mobile",
    image: null,
    stack: ["Flutter", "Dart", "TensorFlow Lite", "Google ML Kit", "Computer Vision"],
    links: {
      github: "https://github.com/Dariohg/simulated_app",
    },
    contribution:
        "Implementación de modelos TFLite personalizados, algoritmos de cálculo de atención y somnolencia basados en landmarks faciales, y optimización de rendimiento en tiempo real.",
    featured: true,
  },
]

// Versión en inglés: mismos proyectos, con los textos traducidos
type ProjectCopy = Pick<Project, "title" | "description" | "longDescription" | "contribution"> & { screens?: string[] }

const EN: Record<string, ProjectCopy> = {
  "bovara-mobile-app": {
    title: "Bovara: Livestock Management",
    description: "Mobile app for livestock inventory and animal health management.",
    longDescription:
      "Personal project headed for Google Play: a Flutter app for cattle management (inventory, vaccinations, medication records and traceability) backed by a local database. Rewritten from a first university version in Kotlin; it uses Riverpod for state management, Drift as the local database and GoRouter for navigation.",
    contribution:
      "End-to-end design and development: architecture, local database with Drift, state management with Riverpod and business logic.",
    screens: [
      "Home with reminders and herd summary",
      "Inventory grouped by category",
      "Animal profile",
      "Vaccination and offspring history",
      "Batch vaccination campaigns",
    ],
  },
  eclosia: {
    title: "Eclosia: Egg Incubation",
    description: "Mobile app to track chicken egg incubation, day by day.",
    longDescription:
      "A Flutter app for iOS and Android that follows each incubation batch from start to finish: it works out the batch's day and phase, builds the candling and hatch calendar, logs temperature readings with a chart, and closes the batch with the hatch count to get fertility, hatchability and hatch rate. It works offline: data lives on the phone and reminders are local notifications. It includes PDF reports, backup and restore, and is available in Spanish and English.",
    contribution:
      "End-to-end design and development: layered architecture with use cases, local database with tested migrations, scheduled notifications, PDF reports, backup and ES/EN localization, with 170+ automated tests.",
    screens: [
      "Home: batch day and today's tasks",
      "Active and past batches",
      "Fertility and hatch statistics",
      "Candling and hatch calendar",
      "Temperature chart and log",
    ],
  },
  "emotion-ai": {
    title: "Emotion AI",
    description: "AI that analyzes attention, emotions and cognitive states in real time.",
    longDescription:
      "An on-device AI system that analyzes the user's state in real time using computer vision. It runs TensorFlow Lite models and Google ML Kit on the camera stream to detect complex signals such as attention level, frustration, confusion and drowsiness. It was built as a modular Flutter package for Aprendia, a literacy app in Chiapas, optimized for on-device inference (Edge AI).",
    contribution:
      "Implemented custom TFLite models, attention and drowsiness algorithms based on facial landmarks, and real-time performance optimization.",
  },
}

export const projectsEn: Project[] = projects.map((p) => {
  const copy = EN[p.id]
  if (!copy) return p
  const { screens, ...text } = copy
  return {
    ...p,
    ...text,
    screens: p.screens?.map((s, i) => ({ ...s, label: screens?.[i] ?? s.label })),
  }
})

export const projectsByLang: Record<Lang, Project[]> = { es: projects, en: projectsEn }

export const featuredProjects = projects.filter((p) => p.featured)