'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type HeroRevealProfile = 'subtle' | 'balanced' | 'dramatic'

type HeroRevealProps = {
  fullscreen?: boolean
  profile?: HeroRevealProfile
}

type BlobUniforms = {
  pointer: { value: THREE.Vector2 }
  pointerDown: { value: number }
  pointerRadius: { value: number }
  pointerDuration: { value: number }
}

type GlobalUniforms = {
  time: { value: number }
  dTime: { value: number }
  aspect: { value: number }
}

const HERO_REVEAL_PRESETS = {
  subtle: {
    blobRadius: 0.33,
    blobDuration: 2.2,
    blobAccumulation: 0.2,
    blobThreshold: 0.022,
    liquidScale: 3.15,
    liquidSpeed: 0.13,
    liquidStrength: 0.62,
  },
  balanced: {
    blobRadius: 0.348,
    blobDuration: 2.55,
    blobAccumulation: 0.218,
    blobThreshold: 0.02,
    liquidScale: 3.35,
    liquidSpeed: 0.155,
    liquidStrength: 0.7,
  },
  dramatic: {
    blobRadius: 0.365,
    blobDuration: 2.85,
    blobAccumulation: 0.235,
    blobThreshold: 0.018,
    liquidScale: 3.6,
    liquidSpeed: 0.18,
    liquidStrength: 0.78,
  },
} as const

class BlobMask {
  renderer: THREE.WebGLRenderer
  fbTexture: { value: THREE.FramebufferTexture }
  rtOutput: THREE.WebGLRenderTarget
  uniforms: BlobUniforms
  rtScene: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  rtCamera: THREE.Camera

  constructor(
    renderer: THREE.WebGLRenderer,
    width: number,
    height: number,
    globalUniforms: GlobalUniforms,
    tuning: (typeof HERO_REVEAL_PRESETS)[HeroRevealProfile],
  ) {
    this.renderer = renderer
    this.fbTexture = { value: new THREE.FramebufferTexture(width, height) }
    this.rtOutput = new THREE.WebGLRenderTarget(width, height)
    this.uniforms = {
      pointer: { value: new THREE.Vector2().setScalar(10) },
      pointerDown: { value: 1 },
      pointerRadius: { value: tuning.blobRadius },
      pointerDuration: { value: tuning.blobDuration },
    }

    const material = new THREE.MeshBasicMaterial({ color: 0x000000 })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.dTime = globalUniforms.dTime
      shader.uniforms.aspect = globalUniforms.aspect
      shader.uniforms.pointer = this.uniforms.pointer
      shader.uniforms.pointerDown = this.uniforms.pointerDown
      shader.uniforms.pointerRadius = this.uniforms.pointerRadius
      shader.uniforms.pointerDuration = this.uniforms.pointerDuration
      shader.uniforms.fbTexture = this.fbTexture
      shader.uniforms.time = globalUniforms.time

      shader.fragmentShader = `
          uniform float dTime, aspect, pointerDown, pointerRadius, pointerDuration, time;
          uniform vec2 pointer;
          uniform sampler2D fbTexture;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }

          ${shader.fragmentShader}
      `.replace(
        '#include <color_fragment>',
        `
            #include <color_fragment>
            float rVal = texture2D(fbTexture, vUv).r;
            rVal -= clamp(dTime / pointerDuration, 0.0, 0.05);
            rVal = clamp(rVal, 0.0, 1.0);

            float f = 0.0;
            if (pointerDown > 0.5) {
              vec2 uv = (vUv - 0.5) * 2.0 * vec2(aspect, 1.0);
              vec2 mouse = pointer * vec2(aspect, 1.0);
              vec2 toMouse = uv - mouse;

              float angle = atan(toMouse.y, toMouse.x);
              float dist = length(toMouse);
              float noiseVal = noise(vec2(angle * 3.0 + time * 0.5, dist * 5.0));
              float noiseVal2 = noise(vec2(angle * 5.0 - time * 0.3, dist * 3.0 + time));
              float radiusVariation = 0.7 + noiseVal * 0.5 + noiseVal2 * 0.3;
              float organicRadius = pointerRadius * radiusVariation;

              f = 1.0 - smoothstep(organicRadius * 0.05, organicRadius * 1.2, dist);
              f *= 0.8 + noiseVal * 0.2;
            }

            rVal += f * ${tuning.blobAccumulation.toFixed(3)};
            rVal = clamp(rVal, 0.0, 1.0);
            diffuseColor.rgb = vec3(rVal);
          `,
      )
    }

    material.defines = { USE_UV: '' }
    this.rtScene = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    this.rtCamera = new THREE.Camera()
  }

  render() {
    this.renderer.setRenderTarget(this.rtOutput)
    this.renderer.render(this.rtScene, this.rtCamera)
    this.renderer.copyFramebufferToTexture(this.fbTexture.value)
    this.renderer.setRenderTarget(null)
  }

  resize(width: number, height: number) {
    this.rtOutput.setSize(width, height)
    this.fbTexture.value.dispose()
    this.fbTexture.value = new THREE.FramebufferTexture(width, height)
  }

  dispose() {
    this.rtOutput.dispose()
    this.fbTexture.value.dispose()
    this.rtScene.geometry.dispose()
    this.rtScene.material.dispose()
  }
}

// Painted texture holds up at 1.5x; 2x costs ~78% more fill for no visible gain
const MAX_PIXEL_RATIO = 1.5

// Misma composición en ambas: la figura coincide con hero-reveal.jpeg para el efecto
const BASE_IMAGE = { dark: '/images/hero-base.jpeg', light: '/images/hero-base-light.jpeg' }

export function HeroReveal({ fullscreen = false, profile = 'dramatic' }: HeroRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const rafRef = useRef<number | null>(null)
  // Sin WebGL (aceleración desactivada, equipos antiguos) se muestra la imagen estática
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    if (!containerRef.current || webglFailed) return

    const container = containerRef.current
    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)

    const globalUniforms: GlobalUniforms = {
      time: { value: 0 },
      dTime: { value: 0 },
      aspect: { value: width / height },
    }

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0f101a)
    const tuning = HERO_REVEAL_PRESETS[profile]

    const camera = new THREE.OrthographicCamera(width / -2, width / 2, height / 2, height / -2, 0.1, 1000)
    camera.position.z = 1

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setWebglFailed(true)
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const blob = new BlobMask(renderer, width, height, globalUniforms, tuning)

    const textureLoader = new THREE.TextureLoader()

    const fitPlanes = (newWidth: number, newHeight: number) => {
      const source = baseTexture.image as HTMLImageElement | undefined
      if (!source) {
        baseImage.geometry.dispose()
        baseImage.geometry = new THREE.PlaneGeometry(newWidth, newHeight)
        revealImage.geometry.dispose()
        revealImage.geometry = new THREE.PlaneGeometry(newWidth, newHeight)
        bgPlane.geometry.dispose()
        bgPlane.geometry = new THREE.PlaneGeometry(newWidth, newHeight)
        return
      }

      const imgAspect = source.width / source.height
      const containerAspect = newWidth / newHeight
      let planeWidth = newWidth
      let planeHeight = newHeight

      if (imgAspect > containerAspect) {
        planeHeight = newHeight
        planeWidth = newHeight * imgAspect
      } else {
        planeWidth = newWidth
        planeHeight = newWidth / imgAspect
      }

      baseImage.geometry.dispose()
      baseImage.geometry = new THREE.PlaneGeometry(planeWidth, planeHeight)
      revealImage.geometry.dispose()
      revealImage.geometry = new THREE.PlaneGeometry(planeWidth, planeHeight)

      bgPlane.geometry.dispose()
      bgPlane.geometry = new THREE.PlaneGeometry(newWidth, newHeight)
    }

    // Pintura base según el tema: morada en oscuro, crema en claro (misma composición)
    const isDarkTheme = () => document.documentElement.classList.contains('dark')
    const refit = () => fitPlanes(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight))
    const baseTextureDark = textureLoader.load(BASE_IMAGE.dark, refit)
    const baseTextureLight = textureLoader.load(BASE_IMAGE.light, refit)
    baseTextureDark.colorSpace = THREE.SRGBColorSpace
    baseTextureLight.colorSpace = THREE.SRGBColorSpace
    let baseTexture = isDarkTheme() ? baseTextureDark : baseTextureLight
    const revealTexture = textureLoader.load('/images/hero-reveal.jpeg', () => {
      fitPlanes(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight))
    })
    revealTexture.colorSpace = THREE.SRGBColorSpace

    const baseImageMaterial = new THREE.MeshBasicMaterial({ map: baseTexture, transparent: true })
    const baseImage = new THREE.Mesh(new THREE.PlaneGeometry(width, height), baseImageMaterial)
    scene.add(baseImage)

    // Al cambiar de tema se intercambia la pintura sin recargar la escena
    const themeObserver = new MutationObserver(() => {
      const next = isDarkTheme() ? baseTextureDark : baseTextureLight
      if (next === baseTexture) return
      baseTexture = next
      baseImageMaterial.map = next
      baseImageMaterial.needsUpdate = true
      refit()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const bgPlaneMaterial = new THREE.MeshBasicMaterial({ color: 0x0d0f17, transparent: true })
    bgPlaneMaterial.defines = { USE_UV: '' }
    bgPlaneMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.texBlob = { value: blob.rtOutput.texture }
      shader.uniforms.time = globalUniforms.time

      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'varying vec4 vPosProj;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPosProj = gl_Position;')

      shader.fragmentShader = `
        uniform sampler2D texBlob;
        uniform float time;
        varying vec4 vPosProj;

        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
        float noise(vec2 p){
          vec2 i=floor(p);
          vec2 f=fract(p);
          f=f*f*(3.0-2.0*f);
          float a=hash(i);
          float b=hash(i+vec2(1.0,0.0));
          float c=hash(i+vec2(0.0,1.0));
          float d=hash(i+vec2(1.0,1.0));
          return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int i = 0; i < 4; i++) {
            value += amplitude * noise(p);
            p *= 2.1;
            amplitude *= 0.35;
          }
          return value;
        }

        ${shader.fragmentShader}
      `.replace(
        '#include <clipping_planes_fragment>',
        `
          vec2 blobUV=((vPosProj.xy/vPosProj.w)+1.0)*0.5;
          vec4 blobData=texture(texBlob,blobUV);
          if(blobData.r<${tuning.blobThreshold.toFixed(3)}) discard;

          vec3 colorBg = vec3(0.08, 0.11, 0.17);
          vec3 colorSoftShape = vec3(0.11, 0.22, 0.28);
          vec3 colorLine = vec3(0.48, 0.90, 0.95);

          vec2 uv = vUv * ${tuning.liquidScale.toFixed(2)};
          vec2 distortionField = vUv * 2.0;
          float distortion = fbm(distortionField + time * ${tuning.liquidSpeed.toFixed(2)});
          float distortionStrength = ${tuning.liquidStrength.toFixed(2)};
          vec2 warpedUv = uv + (distortion - 0.5) * distortionStrength;

          float n = fbm(warpedUv);
          float softShapeMix = smoothstep(0.1, 0.9, sin(n * 3.0));
          vec3 baseColor = mix(colorBg, colorSoftShape, softShapeMix);
          float linePattern = fract(n * 15.0);
          float lineMix = 1.0 - smoothstep(0.49, 0.51, linePattern);
          vec3 finalColor = mix(baseColor, colorLine, lineMix);

          diffuseColor.rgb = finalColor;
          #include <clipping_planes_fragment>
        `,
      )
    }

    const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), bgPlaneMaterial)
    scene.add(bgPlane)

    const revealMaterial = new THREE.MeshBasicMaterial({ map: revealTexture, transparent: true })
    revealMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.texBlob = { value: blob.rtOutput.texture }
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'varying vec4 vPosProj;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPosProj = gl_Position;')

      shader.fragmentShader = `
        uniform sampler2D texBlob;
        varying vec4 vPosProj;
        ${shader.fragmentShader}
      `.replace(
        '#include <clipping_planes_fragment>',
        `
          vec2 blobUV=((vPosProj.xy/vPosProj.w)+1.0)*0.5;
          vec4 blobData=texture(texBlob,blobUV);
          if(blobData.r<${tuning.blobThreshold.toFixed(3)}) discard;
          #include <clipping_planes_fragment>
        `,
      )
    }

    const revealImage = new THREE.Mesh(new THREE.PlaneGeometry(width, height), revealMaterial)
    scene.add(revealImage)

    baseImage.position.z = 0.0
    bgPlane.position.z = 0.05
    revealImage.position.z = 0.1

    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const localWidth = Math.max(1, rect.width)
      const localHeight = Math.max(1, rect.height)
      blob.uniforms.pointer.value.x = ((event.clientX - rect.left) / localWidth) * 2 - 1
      blob.uniforms.pointer.value.y = -((event.clientY - rect.top) / localHeight) * 2 + 1
    }

    const onPointerLeave = () => {
      blob.uniforms.pointer.value.setScalar(10)
    }

    container.addEventListener('pointermove', onPointerMove)
    container.addEventListener('pointerleave', onPointerLeave)

    const clock = new THREE.Clock()
    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.1)
      globalUniforms.time.value += dt
      globalUniforms.dTime.value = dt
      blob.render()
      renderer.render(scene, camera)
      rafRef.current = requestAnimationFrame(animate)
    }

    // Only render while the hero is on screen and the tab is visible
    let onScreen = true
    const start = () => {
      if (rafRef.current || !onScreen || document.hidden) return
      clock.getDelta()
      rafRef.current = requestAnimationFrame(animate)
    }
    const stop = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
      else stop()
    })
    io.observe(container)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    fitPlanes(width, height)
    start()

    const handleResize = () => {
      const newWidth = Math.max(1, container.clientWidth)
      const newHeight = Math.max(1, container.clientHeight)

      camera.left = newWidth / -2
      camera.right = newWidth / 2
      camera.top = newHeight / 2
      camera.bottom = newHeight / -2
      camera.updateProjectionMatrix()

      renderer.setSize(newWidth, newHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))

      globalUniforms.aspect.value = newWidth / newHeight
      blob.resize(newWidth, newHeight)
      fitPlanes(newWidth, newHeight)
    }

    // Sigue el tamaño real del contenedor (no solo el de la ventana): si cambia
    // la altura del hero, la pintura se reajusta y no deja franjas vacías
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      themeObserver.disconnect()
      baseTextureDark.dispose()
      baseTextureLight.dispose()
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)

      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      stop()

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose())
          } else {
            object.material.dispose()
          }
        }
      })

      revealTexture.dispose()
      blob.dispose()

      if (rendererRef.current) {
        container.removeChild(rendererRef.current.domElement)
        rendererRef.current.dispose()
        rendererRef.current = null
      }
    }
  }, [profile, webglFailed])

  return (
    <div
      ref={containerRef}
      className={fullscreen ? 'absolute inset-0 overflow-hidden select-none' : 'relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl'}
      style={{ touchAction: 'none' }}
      aria-hidden
    >
      {webglFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <>
          <img src={BASE_IMAGE.dark} alt="" className="hidden h-full w-full object-cover dark:block" />
          <img src={BASE_IMAGE.light} alt="" className="h-full w-full object-cover dark:hidden" />
        </>
      )}
    </div>
  )
}
