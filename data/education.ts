import type { Education } from "@/types"
import type { Lang } from "@/lib/i18n"

export const education: Education[] = [
  {
    institution: "Universidad Politécnica de Chiapas",
    degree: "Ingeniería en Software",
    period: "2022 - 2026",
    description: "Título en trámite",
    type: "degree",
  },
  {
    institution: "Google (Coursera)",
    degree: "Certificado Profesional de Diseño UX de Google",
    period: "2024",
    type: "certification",
    description: "Programa profesional de 7 cursos sobre investigación, diseño y prototipado de experiencias de usuario",
    url: "https://coursera.org/verify/professional-cert/RNS9GPN3XVAH",
  },
  {
    institution: "AWS Academy",
    degree: "Cloud Architecting",
    period: "2024",
    type: "certification",
    description: "Diseño de arquitecturas en la nube con servicios de AWS",
    badgeId: "0fdd590f-068c-4b66-9bef-c0ea043287bb",
  },
  {
    institution: "AWS Academy",
    degree: "Cloud Security Foundations",
    period: "2025",
    type: "certification",
    description: "Fundamentos de seguridad en la nube de AWS",
    badgeId: "9e69a03c-e7a3-4de3-8117-c140ac79835b",
  },
  {
    institution: "AWS Academy",
    degree: "Cloud Operations",
    period: "2025",
    type: "certification",
    description: "Operación, monitoreo y automatización de entornos en AWS",
    badgeId: "0e2e8ed3-59e1-44c8-8640-945340f11e39",
  },
  {
    institution: "AWS Academy",
    degree: "Cloud Foundations",
    period: "2022",
    type: "certification",
    description: "Conceptos fundamentales de la nube de AWS",
    badgeId: "a7ed99e7-6775-4aff-b56d-f09d89a66230",
  },
  {
    institution: "Cisco NetAcad",
    degree: "Introduction to Cybersecurity",
    period: "2025",
    type: "certification",
    description: "Fundamentos de ciberseguridad, amenazas y protección de datos",
    badgeId: "b79edf4b-b648-44a1-b15c-76b562cc120e",
  },
  {
    institution: "Cisco NetAcad",
    degree: "Operating Systems Basics",
    period: "2025",
    type: "certification",
    description: "Fundamentos de sistemas operativos",
    badgeId: "cb966d36-ddbf-46e6-8d23-ea2429005aa5",
  },
]

// Versión en inglés, en el mismo orden
const EN: Pick<Education, "degree" | "description">[] = [
  { degree: "B.Eng. in Software Engineering", description: "Degree in process" },
  { degree: "Google UX Design Professional Certificate", description: "7-course professional program on user research, design and prototyping" },
  { degree: "Cloud Architecting", description: "Designing cloud architectures with AWS services" },
  { degree: "Cloud Security Foundations", description: "AWS cloud security fundamentals" },
  { degree: "Cloud Operations", description: "Operating, monitoring and automating AWS environments" },
  { degree: "Cloud Foundations", description: "Core AWS cloud concepts" },
  { degree: "Introduction to Cybersecurity", description: "Cybersecurity fundamentals, threats and data protection" },
  { degree: "Operating Systems Basics", description: "Operating system fundamentals" },
]

export const educationByLang: Record<Lang, Education[]> = {
  es: education,
  en: education.map((e, i) => ({ ...e, ...EN[i] })),
}
