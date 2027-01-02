"use client"

import { useEffect } from "react"
import { motion } from "framer-motion"

// La primera carga ya tiene su pantalla de entrada: si el HTML llegara con opacity 0,
// nada se vería hasta hidratar (LCP de varios segundos en móvil). La transición
// solo se usa al navegar entre páginas dentro del sitio
let firstLoad = true

export default function Template({ children }: { children: React.ReactNode }) {
    const animateIn = !firstLoad
    useEffect(() => { firstLoad = false }, [])

    return (
        <motion.div
            initial={animateIn ? { y: 20, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ease: "easeInOut", duration: 0.5 }}
        >
            {children}
        </motion.div>
    )
}
