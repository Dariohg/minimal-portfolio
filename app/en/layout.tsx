import type { Metadata } from 'next'

const title = 'Darío Hernández — Front-End Developer'
const description = 'Front-End developer specialized in React, Next.js and TypeScript. I build modern, responsive interfaces with high-impact animations.'

export const metadata: Metadata = {
  title: { absolute: title, template: '%s | Darío Hernández' },
  description,
  openGraph: { locale: 'en_US', url: '/en', title, description },
  twitter: { title, description },
  alternates: { canonical: '/en', languages: { es: '/', en: '/en' } },
}

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return children
}
