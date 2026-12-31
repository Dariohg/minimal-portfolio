// components/contact.tsx
'use client'

import { SectionHeading } from '@/components/ui/section-heading'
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

const profileLinks = [
  { href: 'https://github.com/Dariohg', icon: Github, label: 'GitHub', external: true },
  { href: 'https://www.linkedin.com/in/rubén-dario-hernandez-gonzález-549bbb249/', icon: Linkedin, label: 'LinkedIn', external: true },
  { href: '/cv.pdf', icon: FileText, label: 'Descargar CV', external: false },
]

// Correo visible con botón para copiarlo: lo más rápido para quien recluta
function CopyEmail() {
  const [copied, setCopied] = useState(false)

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
        aria-label={copied ? 'Correo copiado' : 'Copiar correo'}
      >
        {copied ? <Check className="h-4 w-4 text-secondary" /> : <Copy className="h-4 w-4" />}
        <span aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</span>
      </Button>
    </div>
  )
}

export function Contact() {
  const [open, setOpen] = useState(false)

  return (
    <section id="contacto" className="container mx-auto px-6 pt-12 md:pt-16 pb-14 md:pb-20">
      <div className="max-w-2xl mx-auto text-center">

        <SectionHeading index="06" label="Contacto" title="Trabajemos juntos" align="center" className="mb-6" />

        {/* Description */}
        <p className="text-lg text-muted-foreground mb-8 text-balance">
          Si tienes un proyecto en mente o simplemente quieres charlar, no dudes en contactarme.
        </p>

        {/* Drawer Trigger */}
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <motion.div
              className="inline-block mb-8"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Button
                size="lg"
                className="sketch-border-heavy hextech-glow bg-primary text-primary-foreground font-semibold"
              >
                <Mail className="mr-2 h-4 w-4" />
                Enviar mensaje
              </Button>
            </motion.div>
          </DrawerTrigger>

          <DrawerContent
            style={{
              borderTop: '2px solid color-mix(in oklch, var(--primary) 50%, transparent)',
              boxShadow: '0 -4px 30px color-mix(in oklch, var(--primary) 15%, transparent)',
            }}
          >
            <div className="mx-auto w-full max-w-md">
              <DrawerHeader>
                <DrawerTitle className="text-xl font-semibold tracking-tight text-center neon-cyan">
                  Envíame un mensaje
                </DrawerTitle>
                <DrawerDescription className="text-center text-muted-foreground">
                  Completa el formulario y te responderé lo antes posible.
                </DrawerDescription>
              </DrawerHeader>

              <div className="p-4 pb-0 graffiti-bg">
                {/* Drag indicator */}
                <div className="w-12 h-1.5 bg-primary/40 rounded-full mx-auto mb-4" />
                <ContactForm onSuccess={() => setOpen(false)} />
              </div>

              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant="outline">
                    Cancelar
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>

        {/* Correo y perfiles */}
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          o escríbeme directo
        </p>
        <CopyEmail />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {profileLinks.map(({ href, icon: Icon, label, external }) => (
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
