import {
  Atom,
  Triangle,
  FileCode,
  Paintbrush,
  ClipboardCheck,
  RefreshCw,
  Server,
  Code,
  Database,
  Smartphone,
  FlaskConical,
  Activity,
  ListChecks,
  ShieldCheck,
  Container,
  Cloud,
  GitBranch,
  Figma,
  Send,
} from "lucide-react"
import type { SkillCategory } from "@/types"
import type { Lang } from "@/lib/i18n"

export const skillCategories: SkillCategory[] = [
  {
    category: "Frontend",
    skills: [
      { name: "React", icon: Atom },
      { name: "Next.js", icon: Triangle },
      { name: "TypeScript", icon: FileCode },
      { name: "Tailwind CSS", icon: Paintbrush },
      { name: "React Hook Form + Zod", icon: ClipboardCheck },
      { name: "TanStack Query", icon: RefreshCw },
    ],
  },
  {
    category: "Backend y Móvil",
    skills: [
      { name: "Node.js", icon: Server },
      { name: "PostgreSQL", icon: Database },
      { name: "MongoDB", icon: Database },
      { name: "Python", icon: Code },
      { name: "Flutter", icon: Smartphone },
    ],
  },
  {
    category: "Calidad y Seguridad",
    skills: [
      { name: "Playwright (E2E)", icon: FlaskConical },
      { name: "Sentry", icon: Activity },
      { name: "ESLint / Prettier", icon: ListChecks },
      { name: "OWASP Top 10", icon: ShieldCheck },
    ],
  },
  {
    category: "Herramientas",
    skills: [
      { name: "Git", icon: GitBranch },
      { name: "Figma", icon: Figma },
      { name: "Postman", icon: Send },
      { name: "Docker", icon: Container },
      { name: "AWS", icon: Cloud },
      { name: "Vercel", icon: Triangle },
    ],
  },
]

const EN_CATEGORIES = ["Frontend", "Backend & Mobile", "Quality & Security", "Tools"]

export const skillCategoriesByLang: Record<Lang, SkillCategory[]> = {
  es: skillCategories,
  en: skillCategories.map((c, i) => ({ ...c, category: EN_CATEGORIES[i] })),
}
