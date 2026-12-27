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