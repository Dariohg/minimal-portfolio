import type { Experience } from "@/types"
import type { Lang } from "@/lib/i18n"

export const experiences: Experience[] = [
  {
    company: "N3x Security",
    role: "Desarrollador Frontend",
    period: "Ene 2026 - Nov 2026",
    description:
      "Frontend de Artemis, plataforma SaaS de gestión de vulnerabilidades para equipos de pentesting. Inicié con la estadía profesional (ene – abr 2026) y continué en el proyecto.",
    achievements: [
      "Lideré el equipo de frontend (3 desarrolladores) durante la estadía: definí la arquitectura base y la forma de trabajo, repartí las actividades y revisé los pull requests del equipo.",
      "Desarrollé la mayor parte del frontend: creé 30 de sus 49 vistas, trabajé en todas ellas y fui el principal contribuidor del repositorio (560+ commits). Al terminar la estadía continué como desarrollador frontend principal.",
      "Implementé el control de acceso para 9 roles de usuario, mostrando vistas, menús y acciones según los permisos de cada rol.",
      "Construí formularios validados (React Hook Form, Zod, Server Actions) con arquitectura por capas y tableros de métricas (ECharts, Recharts), usando Next.js, React, TypeScript, Tailwind CSS y shadcn/ui.",
      "Contribuí a una suite de más de 1,000 pruebas E2E con Playwright; monitoreo de errores con Sentry y flujo de calidad con ESLint, Prettier, Husky y Conventional Commits.",
    ],
    type: "full-time",
  },
  {
    company: "Instituto de Ciencia, Tecnología e Innovación de Chiapas (ICTI)",
    role: "Desarrollador Frontend — Estancias profesionales I y II",
    period: "2024",
    description: "Sistema web para la gestión de contratos, reportes y servicios del departamento.",
    achievements: [
      "Desarrollé en React el frontend del sistema, que reemplazó el control que el departamento llevaba en Excel.",
      "Integré la interfaz con la API del backend en Java, en coordinación con el equipo de backend.",
      "Participé en las dos fases del proyecto (Estancia I y II).",
    ],
    type: "contract",
  },
]

// Versión en inglés, en el mismo orden
const EN: Pick<Experience, "role" | "period" | "description" | "achievements">[] = [
  {
    role: "Frontend Developer",
    period: "Jan 2026 - Nov 2026",
    description:
      "Frontend of Artemis, a SaaS vulnerability management platform for pentesting teams. I started during my professional internship (Jan – Apr 2026) and stayed on the project afterwards.",
    achievements: [
      "Led the frontend team (3 developers) during the internship: defined the base architecture and workflow, assigned tasks and reviewed the team's pull requests.",
      "Built most of the frontend: created 30 of its 49 views, worked on all of them and was the repository's top contributor (560+ commits). After the internship I continued as the lead frontend developer.",
      "Implemented access control for 9 user roles, showing views, menus and actions according to each role's permissions.",
      "Built validated forms (React Hook Form, Zod, Server Actions) with a layered architecture and metrics dashboards (ECharts, Recharts), using Next.js, React, TypeScript, Tailwind CSS and shadcn/ui.",
      "Contributed to a suite of 1,000+ Playwright E2E tests; error monitoring with Sentry and a quality workflow with ESLint, Prettier, Husky and Conventional Commits.",
    ],
  },
  {
    role: "Frontend Developer — Professional internships I and II",
    period: "2024",
    description: "Web system to manage the department's contracts, reports and services.",
    achievements: [
      "Built the system's frontend in React, replacing the Excel-based tracking the department used.",
      "Integrated the interface with the Java backend API, coordinating with the backend team.",
      "Took part in both phases of the project (Internship I and II).",
    ],
  },
]

export const experiencesByLang: Record<Lang, Experience[]> = {
  es: experiences,
  en: experiences.map((e, i) => ({ ...e, ...EN[i] })),
}
