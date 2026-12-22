"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { useTexture } from "@react-three/drei"
import * as THREE from "three"

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function ParticleSphere({ images }) {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768
  const PARTICLE_COUNT = isMobile ? 360 : 1200
  const SPHERE_RADIUS = 9
  const POSITION_RANDOMNESS = 4
  const ROTATION_SPEED_Y = 0.12

  const IMAGE_COUNT = images.length
  const IMAGE_SIZE = 1.8

  const groupRef = useRef(null)

  // Pre-load textures
  const textures = useTexture(images, (loaded) => {
    const list = Array.isArray(loaded) ? loaded : [loaded]
    list.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      if (isMobile) {
        tex.generateMipmaps = false
        tex.minFilter = THREE.LinearFilter
      }
      tex.needsUpdate = true
    })
  })

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const col = new Float32Array(PARTICLE_COUNT * 3)
    const tmpColor = new THREE.Color()

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phi = Math.acos(-1 + (2 * i) / PARTICLE_COUNT)
      const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi
      const radiusVariation = SPHERE_RADIUS + (seededRandom(i * 3 + 1) - 0.5) * POSITION_RANDOMNESS

      pos[i * 3] = radiusVariation * Math.cos(theta) * Math.sin(phi)
      pos[i * 3 + 1] = radiusVariation * Math.cos(phi)
      pos[i * 3 + 2] = radiusVariation * Math.sin(theta) * Math.sin(phi)

      tmpColor.setHSL(
        seededRandom(i * 3 + 2) * 0.1 + 0.05,
        0.8,
        0.6 + seededRandom(i * 3 + 3) * 0.3,
      )
      col[i * 3] = tmpColor.r
      col[i * 3 + 1] = tmpColor.g
      col[i * 3 + 2] = tmpColor.b
    }
    return { positions: pos, colors: col }
  }, [PARTICLE_COUNT, SPHERE_RADIUS, POSITION_RANDOMNESS])

  const orbitingImages = useMemo(() => {
    const imgs = []
    for (let i = 0; i < IMAGE_COUNT; i++) {
      const angle = (i / IMAGE_COUNT) * Math.PI * 2
      const x = SPHERE_RADIUS * Math.cos(angle)
      const y = 0
      const z = SPHERE_RADIUS * Math.sin(angle)

      imgs.push({
        position: [x, y, z],
        rotation: [0, -angle + Math.PI / 2, 0],
        textureIndex: i % textures.length,
      })
    }
    return imgs
  }, [IMAGE_COUNT, SPHERE_RADIUS, textures.length])

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * ROTATION_SPEED_Y
    }
  })

  return (
    <group ref={groupRef}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={isMobile ? 0.11 : 0.08}
          sizeAttenuation
          transparent
          opacity={0.95}
          depthWrite={false}
        />
      </points>

      {orbitingImages.map((image, index) => (
        <mesh key={`image-${index}`} position={image.position} rotation={image.rotation}>
          <planeGeometry args={[IMAGE_SIZE, IMAGE_SIZE]} />
          <meshBasicMaterial map={textures[image.textureIndex]} side={THREE.DoubleSide} transparent opacity={1} />
        </mesh>
      ))}
    </group>
  )
}
