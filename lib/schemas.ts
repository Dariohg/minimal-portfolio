import { z } from "zod"

const MESSAGES = {
    es: {
        name: "El nombre debe tener al menos 2 caracteres.",
        email: "Por favor, introduce un email válido.",
        messageMin: "El mensaje debe tener al menos 10 caracteres.",
        messageMax: "El mensaje es demasiado largo.",
    },
    en: {
        name: "Your name must be at least 2 characters long.",
        email: "Please enter a valid email.",
        messageMin: "Your message must be at least 10 characters long.",
        messageMax: "Your message is too long.",
    },
}

// Mismas reglas en los dos idiomas; solo cambian los mensajes de error
export const contactFormSchemaFor = (lang: keyof typeof MESSAGES) => z.object({
    name: z.string().min(2, { message: MESSAGES[lang].name }),
    email: z.string().email({ message: MESSAGES[lang].email }),
    message: z.string()
        .min(10, { message: MESSAGES[lang].messageMin })
        .max(1000, { message: MESSAGES[lang].messageMax }),
    // Campo "Honeypot" oculto para bots. Si se llena, es spam.
    _honey: z.string().optional(),
})

export const contactFormSchema = contactFormSchemaFor("es")

export type ContactFormData = z.infer<typeof contactFormSchema>
