'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Grid, Sky } from '@react-three/drei'
import { Suspense } from 'react'
import * as THREE from 'three'

interface SolarTrackerSceneProps {
  azimuthAngle: number
  elevationAngle: number
  panelCount: number
  panelWidth: number
  panelHeight: number
}

function SolarPanel({
  position,
  rotation
}: {
  position: [number, number, number]
  rotation: [number, number, number]
}) {
  return (
    <group position={position}>
      <mesh rotation={rotation}>
        {/* Panel surface */}
        <boxGeometry args={[2, 1.2, 0.05]} />
        <meshStandardMaterial
          color="#1a2b4a"
          metalness={0.7}
          roughness={0.3}
          emissive="#0a1628"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Solar cells grid */}
      <mesh rotation={rotation} position={[0, 0, 0.026]}>
        <boxGeometry args={[1.9, 1.15, 0.01]} />
        <meshStandardMaterial
          color="#0f3d91"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Cell grid lines */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh
          key={`h-${i}`}
          rotation={rotation}
          position={[0, -0.5 + i * 0.25, 0.027]}
        >
          <boxGeometry args={[1.85, 0.01, 0.005]} />
          <meshStandardMaterial color="#2a5298" />
        </mesh>
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh
          key={`v-${i}`}
          rotation={rotation}
          position={[-0.9 + i * 0.225, 0, 0.027]}
        >
          <boxGeometry args={[0.01, 1.1, 0.005]} />
          <meshStandardMaterial color="#2a5298" />
        </mesh>
      ))}

      {/* Frame */}
      <mesh rotation={rotation} position={[0, 0, -0.026]}>
        <boxGeometry args={[2.05, 1.25, 0.02]} />
        <meshStandardMaterial
          color="#c0c0c0"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
    </group>
  )
}

function TrackerMount({
  azimuthAngle,
  elevationAngle,
  panelCount
}: {
  azimuthAngle: number
  elevationAngle: number
  panelCount: number
}) {
  const azimuthRad = (azimuthAngle * Math.PI) / 180
  const elevationRad = (elevationAngle * Math.PI) / 180

  return (
    <group>
      {/* Base platform */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.8, 1, 0.2, 32]} />
        <meshStandardMaterial
          color="#2c3e50"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Central rotating column */}
      <group rotation={[0, azimuthRad, 0]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.15, 0.2, 1.2, 16]} />
          <meshStandardMaterial
            color="#34495e"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>

        {/* Elevation pivot box */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[0.4, 0.3, 0.4]} />
          <meshStandardMaterial
            color="#7f8c8d"
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>

        {/* Elevation arm */}
        <group rotation={[-elevationRad, 0, 0]} position={[0, 1.5, 0]}>
          <mesh position={[0, 0, 0.5]}>
            <boxGeometry args={[0.2, 0.2, 1]} />
            <meshStandardMaterial
              color="#95a5a6"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Panel array */}
          <group position={[0, 0, 1]}>
            {Array.from({ length: panelCount }).map((_, i) => {
              const cols = Math.ceil(Math.sqrt(panelCount))
              const row = Math.floor(i / cols)
              const col = i % cols
              const offsetX = (col - (cols - 1) / 2) * 2.2
              const offsetY = (row - (Math.ceil(panelCount / cols) - 1) / 2) * 1.3

              return (
                <SolarPanel
                  key={i}
                  position={[offsetX, offsetY, 0]}
                  rotation={[0, 0, 0]}
                />
              )
            })}
          </group>
        </group>
      </group>

      {/* Support cables */}
      <mesh position={[0.5, 0.8, 0.5]} rotation={[0.3, 0, 0.2]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.9} />
      </mesh>
      <mesh position={[-0.5, 0.8, 0.5]} rotation={[0.3, 0, -0.2]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.9} />
      </mesh>
      <mesh position={[0.5, 0.8, -0.5]} rotation={[-0.3, 0, 0.2]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.9} />
      </mesh>
      <mesh position={[-0.5, 0.8, -0.5]} rotation={[-0.3, 0, -0.2]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.9} />
      </mesh>
    </group>
  )
}

function Sun({ elevationAngle, azimuthAngle }: { elevationAngle: number, azimuthAngle: number }) {
  const distance = 30
  const azimuthRad = (azimuthAngle * Math.PI) / 180
  const elevationRad = (elevationAngle * Math.PI) / 180

  const x = distance * Math.cos(elevationRad) * Math.sin(azimuthRad)
  const y = distance * Math.sin(elevationRad)
  const z = distance * Math.cos(elevationRad) * Math.cos(azimuthRad)

  return (
    <group>
      <mesh position={[x, y, z]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#FDB813" />
      </mesh>
      <pointLight
        position={[x, y, z]}
        intensity={2}
        color="#FDB813"
        distance={100}
        castShadow
      />
      <directionalLight
        position={[x, y, z]}
        intensity={1.5}
        color="#FFFACD"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
    </group>
  )
}

function Ground() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          color="#3a5a40"
          roughness={0.8}
        />
      </mesh>
      <Grid
        args={[100, 100]}
        cellSize={2}
        cellThickness={0.5}
        cellColor="#6a8a6a"
        sectionSize={10}
        sectionThickness={1}
        sectionColor="#4a6a4a"
        fadeDistance={50}
        fadeStrength={1}
        followCamera={false}
      />
    </>
  )
}

export default function SolarTrackerScene({
  azimuthAngle,
  elevationAngle,
  panelCount,
  panelWidth,
  panelHeight,
}: SolarTrackerSceneProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [12, 8, 12], fov: 50 }}
      gl={{ antialias: true }}
    >
      <Suspense fallback={null}>
        <color attach="background" args={['#87CEEB']} />

        <Sky
          distance={450000}
          sunPosition={[
            30 * Math.cos((elevationAngle * Math.PI) / 180) * Math.sin((azimuthAngle * Math.PI) / 180),
            30 * Math.sin((elevationAngle * Math.PI) / 180),
            30 * Math.cos((elevationAngle * Math.PI) / 180) * Math.cos((azimuthAngle * Math.PI) / 180)
          ]}
          inclination={0.6}
          azimuth={0.25}
        />

        <ambientLight intensity={0.4} />
        <hemisphereLight intensity={0.5} groundColor="#3a5a40" />

        <Sun elevationAngle={elevationAngle} azimuthAngle={azimuthAngle} />

        <TrackerMount
          azimuthAngle={azimuthAngle}
          elevationAngle={elevationAngle}
          panelCount={panelCount}
        />

        <Ground />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={50}
          maxPolarAngle={Math.PI / 2}
        />

        <Environment preset="sunset" />
      </Suspense>
    </Canvas>
  )
}
