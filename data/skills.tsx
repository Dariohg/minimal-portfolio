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

export const skillCategories: SkillCategory[] = [
  {
    category: "Frontend",
    skills: [
      { name: "React", level: "advanced", icon: Atom },
      { name: "Next.js", level: "intermediate", icon: Triangle },
      { name: "TypeScript", level: "intermediate", icon: FileCode },
      { name: "Tailwind CSS", level: "intermediate", icon: Paintbrush },
      { name: "React Hook Form + Zod", level: "intermediate", icon: ClipboardCheck },
      { name: "TanStack Query", level: "intermediate", icon: RefreshCw },
    ],
  },
  {
    category: "Backend y Móvil",
    skills: [
      { name: "Node.js", level: "advanced", icon: Server },
      { name: "PostgreSQL", level: "intermediate", icon: Database },
      { name: "MongoDB", level: "intermediate", icon: Database },
      { name: "Python", level: "intermediate", icon: Code },
      { name: "Flutter", level: "intermediate", icon: Smartphone },
    ],
  },
  {
    category: "Calidad y Seguridad",
    skills: [
      { name: "Playwright (E2E)", level: "intermediate", icon: FlaskConical },
      { name: "Sentry", level: "intermediate", icon: Activity },
      { name: "ESLint / Prettier", level: "intermediate", icon: ListChecks },
      { name: "OWASP Top 10", level: "intermediate", icon: ShieldCheck },
    ],
  },
  {
    category: "Herramientas",
    skills: [
      { name: "Git", level: "advanced", icon: GitBranch },
      { name: "Figma", level: "advanced", icon: Figma },
      { name: "Postman", level: "advanced", icon: Send },
      { name: "Docker", level: "beginner", icon: Container },
      { name: "AWS", level: "intermediate", icon: Cloud },
      { name: "Vercel", level: "intermediate", icon: Triangle },
    ],
  },
]
