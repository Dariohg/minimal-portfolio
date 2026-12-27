import Image from "next/image"

interface PhoneMockupProps {
  src: string
  alt: string
  /** Color de la barra de estado según el fondo de la captura */
  statusBar?: "dark" | "light"
  /** Ancho con el que se muestra, para que next/image elija la resolución */
  sizes?: string
  priority?: boolean
  className?: string
}

// La captura de Flutter no incluye la barra de estado del sistema: se dibuja aquí
function StatusBar({ tone }: { tone: "dark" | "light" }) {
  const color = tone === "light" ? "#fff" : "#111"
  return (
    <div
      className="absolute inset-x-0 top-[1.2%] z-10 flex h-[3.8%] items-center justify-between px-[9%] text-[4.6cqw] font-semibold tracking-tight"
      style={{ color }}
      aria-hidden
    >
      <span>9:41</span>
      <span className="flex items-center gap-[0.25em]">
        {/* Señal */}
        <svg width="1.3em" height="0.85em" viewBox="0 0 14 9" fill={color}>
          <rect x="0" y="6" width="2.4" height="3" rx="0.6" />
          <rect x="3.8" y="4" width="2.4" height="5" rx="0.6" />
          <rect x="7.6" y="2" width="2.4" height="7" rx="0.6" />
          <rect x="11.4" y="0" width="2.4" height="9" rx="0.6" />
        </svg>
        {/* Batería */}
        <svg width="1.9em" height="0.85em" viewBox="0 0 20 9" fill="none">
          <rect x="0.5" y="0.5" width="16" height="8" rx="2.2" stroke={color} strokeOpacity="0.45" />
          <rect x="2" y="2" width="13" height="5" rx="1.2" fill={color} />
          <rect x="17.6" y="3" width="1.4" height="3" rx="0.6" fill={color} fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  )
}

// Marco de iPhone hecho con CSS: la captura ocupa toda la pantalla (proporción 1206×2622)
export function PhoneMockup({
  src,
  alt,
  statusBar = "dark",
  sizes = "280px",
  priority,
  className = "",
}: PhoneMockupProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Botones laterales */}
      <span className="absolute -left-[3px] top-[18%] h-[6%] w-[3px] rounded-l bg-zinc-700" aria-hidden />
      <span className="absolute -left-[3px] top-[27%] h-[9%] w-[3px] rounded-l bg-zinc-700" aria-hidden />
      <span className="absolute -right-[3px] top-[24%] h-[12%] w-[3px] rounded-r bg-zinc-700" aria-hidden />

      <div className="rounded-[2.4rem] bg-zinc-950 p-[7px] shadow-[0_24px_60px_oklch(0_0_0/0.45)] ring-1 ring-zinc-700/80">
        {/* @container: la barra de estado escala con el ancho del celular */}
        <div className="@container relative aspect-[1206/2622] overflow-hidden rounded-[2rem] bg-black">
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover object-top"
          />
          <StatusBar tone={statusBar} />
          {/* Isla dinámica */}
          <span
            className="absolute left-1/2 top-[1.4%] z-10 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black"
            aria-hidden
          />
        </div>
      </div>
    </div>
  )
}
