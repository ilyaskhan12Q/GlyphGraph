import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const ASCII_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ASCII_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uCols;
  uniform float uRows;
  varying vec2 vUv;

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
    vec2 cellSize = vec2(1.0 / uCols, 1.0 / uRows);
    vec2 cell = floor(vUv / cellSize) * cellSize + cellSize * 0.5;
    vec3 baseColor = texture2D(tDiffuse, cell).rgb;
    float brightness = luma(baseColor);

    vec2 cellUv = fract(vUv / cellSize);
    float cx = cellUv.x - 0.5;
    float cy = cellUv.y - 0.5;

    // Draw a simple block character: bright -> filled block, dark -> empty
    float block = step(abs(cx), 0.4) * step(abs(cy), 0.4);
    float alpha = mix(0.0, block, brightness);

    gl_FragColor = vec4(vec3(0.0, 1.0, 0.62) * alpha, alpha);
  }
`

const asciiMaterial = new THREE.ShaderMaterial({
  vertexShader: ASCII_VERT,
  fragmentShader: ASCII_FRAG,
  uniforms: {
    tDiffuse: { value: null },
    uCols: { value: 60.0 },
    uRows: { value: 40.0 },
  },
  transparent: true,
  side: THREE.DoubleSide,
})

function UserGLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const meshRef = useRef<THREE.Group>(null)

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.003
    }
  })

  // Apply asciiMaterial to all nested meshes of the loaded GLTF
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = asciiMaterial
    }
  })

  return (
    <group ref={meshRef}>
      <primitive object={scene} />
    </group>
  )
}

function DefaultDemoScene() {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.004
      meshRef.current.rotation.x += 0.002
    }
  })

  return (
    <mesh ref={meshRef} material={asciiMaterial}>
      <torusKnotGeometry args={[1.5, 0.5, 128, 32]} />
    </mesh>
  )
}

export function ThreeDAsciiViewport() {
  const [modelUrl, setModelUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setModelUrl(url)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">3D Ascii Environment</h3>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="btn-ghost py-1.5 px-4 rounded-lg text-xs"
        >
          {modelUrl ? 'Change Model' : 'Upload .glb / .gltf'}
        </button>
        <input 
          ref={fileInputRef} 
          type="file" 
          accept=".glb,.gltf" 
          className="hidden" 
          onChange={handleFileUpload} 
        />
      </div>
      
      <div className="glass-panel overflow-hidden relative" style={{ height: 420 }}>
        {modelUrl && (
          <div className="absolute top-3 left-3 z-10 text-xs px-2 py-1 bg-dark-900/60 rounded text-neon/70 font-mono">
            Custom Model Loaded
          </div>
        )}
        <Canvas
          id="three-canvas"
          camera={{ position: [0, 0, 7], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={1.0} />
          <pointLight position={[10, 10, 10]} intensity={2.0} color="#00ff9f" />
          <Suspense fallback={null}>
            {modelUrl ? <UserGLTFModel url={modelUrl} /> : <DefaultDemoScene />}
          </Suspense>
          <OrbitControls
            enableZoom
            enablePan={false}
            minDistance={2}
            maxDistance={20}
          />
        </Canvas>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-zinc-500 px-1">
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span className="ml-auto text-neon/70 font-mono">Three.js + React Three Fiber</span>
      </div>

      <div className="glass-panel p-4 text-sm text-zinc-400">
        <p className="font-semibold text-zinc-300 mb-1">How it Works (ASCII Shader Material)</p>
        <p>The viewport renders the Three.js geometry through a custom webGL fragment shader 
           that computes pixel luminosity and masks fragments into a character-grid layout dynamically.
           Use the upload button above to drop in your own GLB/GLTF models to replace the default torus knot.</p>
      </div>
    </div>
  )
}

