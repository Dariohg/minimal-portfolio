// components/contact.tsx
'use client'

import { SectionHeading } from '@/components/ui/section-heading'
import { useCopy } from '@/lib/i18n'
import { Button } from "@/components/ui/button"
import { Mail, Github, Linkedin, FileText, Copy, Check } from "lucide-react"
import React, { useState } from "react"
import { motion } from "framer-motion"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { ContactForm } from "@/components/contact-form"

const EMAIL = 'rubendarioh99@gmail.com'

const COPY = {
  es: {
    label: 'Contacto', title: 'Trabajemos juntos',
    lead: 'Si tienes un proyecto en mente o simplemente quieres charlar, no dudes en contactarme.',
    send: 'Enviar mensaje', drawerTitle: 'Envíame un mensaje',
    drawerDesc: 'Completa el formulario y te responderé lo antes posible.', cancel: 'Cancelar',
    direct: 'o escríbeme directo', cv: 'Descargar CV',
    copied: 'Copiado', copy: 'Copiar', copiedLabel: 'Correo copiado', copyLabel: 'Copiar correo',
  },
  en: {
    label: 'Contact', title: "Let's work together",
    lead: "If you have a project in mind or just want to chat, don't hesitate to reach out.",
    send: 'Send message', drawerTitle: 'Send me a message',
    drawerDesc: "Fill out the form and I'll get back to you as soon as possible.", cancel: 'Cancel',
    direct: 'or email me directly', cv: 'Download CV',
    copied: 'Copied', copy: 'Copy', copiedLabel: 'Email copied', copyLabel: 'Copy email',
  },
}

const profileLinks = (cv: string) => [
  { href: 'https://github.com/Dariohg', icon: Github, label: 'GitHub', external: true },
  { href: 'https://www.linkedin.com/in/rubén-dario-hernandez-gonzález-549bbb249/', icon: Linkedin, label: 'LinkedIn', external: true },
  { href: '/cv.pdf', icon: FileText, label: cv, external: false },
]

// Correo visible con botón para copiarlo: lo más rápido para quien recluta
function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const t = useCopy(COPY)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm items-center justify-between gap-3 rounded-md border border-border bg-card/70 py-1.5 pl-4 pr-1.5">
      <a href={`mailto:${EMAIL}`} className="truncate font-mono text-sm text-foreground/90 hover:text-primary transition-colors">
        {EMAIL}
      </a>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={copy}
        className="shrink-0 gap-1.5 text-muted-foreground hover:text-foreground"
        aria-label={copied ? t.copiedLabel : t.copyLabel}
      >
        {copied ? <Check className="h-4 w-4 text-secondary" /> : <Copy className="h-4 w-4" />}
        <span aria-live="polite">{copied ? t.copied : t.copy}</span>
      </Button>
    </div>
  )
}

export function Contact() {
  const [open, setOpen] = useState(false)
  const t = useCopy(COPY)

  return (
    <section id="contacto" className="container mx-auto px-6 pt-12 md:pt-16 pb-14 md:pb-20">
      <div className="max-w-2xl mx-auto text-center">

        <SectionHeading index="06" label={t.label} title={t.title} align="center" className="mb-6" />

        {/* Description */}
        <p className="text-lg text-muted-foreground mb-8 text-balance">
          {t.lead}
        </p>

        {/* Drawer Trigger */}
        <Drawer open={open} onOpenChange={setOpen}>
          <motion.div
            className="inline-block mb-8"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <DrawerTrigger asChild>
              <Button
                size="lg"
                className="sketch-border-heavy hextech-glow bg-primary text-primary-foreground font-semibold"
              >
                <Mail className="mr-2 h-4 w-4" />
                {t.send}
              </Button>
            </DrawerTrigger>
          </motion.div>

          <DrawerContent
            className="bg-card"
            style={{
              borderTop: '2px solid color-mix(in oklch, var(--primary) 50%, transparent)',
              boxShadow: '0 -4px 30px color-mix(in oklch, var(--primary) 15%, transparent)',
            }}
          >
            <div className="mx-auto w-full max-w-md">
              <DrawerHeader>
                <DrawerTitle className="text-xl font-semibold tracking-tight text-center neon-cyan">
                  {t.drawerTitle}
                </DrawerTitle>
                <DrawerDescription className="text-center text-muted-foreground">
                  {t.drawerDesc}
                </DrawerDescription>
              </DrawerHeader>

              <div className="p-4 pb-0">
                <ContactForm onSuccess={() => setOpen(false)} />
              </div>

              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant="outline">
                    {t.cancel}
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>

        {/* Correo y perfiles */}
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {t.direct}
        </p>
        <CopyEmail />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {profileLinks(t.cv).map(({ href, icon: Icon, label, external }) => (
            <a
              key={label}
              href={href}
              {...(external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : { download: 'CV-Ruben-Dario-Hernandez.pdf' })}
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
              {label}
            </a>
          ))}
        </div>

      </div>
    </section>
  )
}
