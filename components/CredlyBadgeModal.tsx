'use client'

import React, { useState } from 'react'
import { useLang } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
} from '@/components/ui/dialog'
import { ExternalLink } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'

interface CredlyBadgeModalProps {
    badgeId: string
    degree: string
    description?: string
}

export function CredlyBadgeModal({ badgeId, degree, description }: CredlyBadgeModalProps) {
    const en = useLang() === 'en'
    const [isLoading, setIsLoading] = useState(true);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    className="h-auto gap-1 px-0 py-0 text-sm font-medium text-primary hover:bg-transparent hover:text-primary hover:underline dark:hover:bg-transparent"
                >
                    {en ? 'View credential' : 'Ver credencial'} <ExternalLink className="w-3.5 h-3.5" />
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-950">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold tracking-tight">
                        {degree}
                    </DialogTitle>
                    {description && (
                        <DialogDescription className="text-muted-foreground">
                            {description}
                        </DialogDescription>
                    )}
                </DialogHeader>

                <div className="flex justify-center items-center w-full min-h-[300px] py-4 relative">
                    {/* Loading State */}
                    {isLoading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-0">
                            <Spinner className="w-8 h-8 text-primary mb-2" />
                            <span className="text-sm text-muted-foreground">{en ? 'Loading credential...' : 'Cargando credencial...'}</span>
                        </div>
                    )}

                    {/* Credly Embed Directo vía Iframe
                       La URL estándar es: https://www.credly.com/embedded_badge/{ID}
                    */}
                    <iframe
                        src={`https://www.credly.com/embedded_badge/${badgeId}`}
                        width="300"
                        height="320"
                        frameBorder="0"
                        allowFullScreen
                        title={`${en ? 'Credly credential' : 'Credencial Credly'}: ${degree}`}
                        // Fuera del orden de foco: si el iframe recibe el foco, Esc ya no cierra el diálogo
                        tabIndex={-1}
                        className="z-10 relative"
                        onLoad={() => setIsLoading(false)}
                        style={{ opacity: isLoading ? 0 : 1, transition: 'opacity 0.3s ease' }}
                    />
                </div>
            </DialogContent>
        </Dialog>
    )
}