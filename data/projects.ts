import type { Project } from "@/types"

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

export const featuredProjects = projects.filter((p) => p.featured)