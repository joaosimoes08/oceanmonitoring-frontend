"use client";

import { useMemo, useRef, Component, ErrorInfo, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Environment } from "@react-three/drei";
import * as THREE from "three";

class CanvasErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn("WebGL Canvas Error:", error);
  }

  render() {
    if (this.state.hasError) {
       return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/50 text-slate-400 rounded-xl border border-white/5 shadow-inner">
          <svg className="w-10 h-10 mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-sm font-medium">3D Viewer Unavailable</span>
          <span className="text-xs mt-1 text-slate-500 max-w-[200px] text-center">Hardware acceleration is disabled or unsupported.</span>
        </div>
      );
    }
    return this.props.children;
  }
}


const vertexShader = `
    uniform float uTime;
    uniform float uWaveHeight;
    varying vec2 vUv;
    varying float vElevation;

    // Pseudo-random function
    float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }

    // Perlin noise-ish
    float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    void main() {
        vUv = uv;
        vec4 modelPosition = modelMatrix * vec4(position, 1.0);

        // Wave Layer 1 (Big Swells)
        // Wave Layer 1 (Big Swells)
        float elevation = sin(modelPosition.x * 0.2 + uTime * 0.5) * sin(modelPosition.z * 0.1 + uTime * 0.3) * uWaveHeight;
        
        // Wave Layer 2 (Choppiness) - Reverted to static amplitude
        elevation += noise(modelPosition.xz * 0.8 + uTime) * 0.8;

        // Wave Layer 3 (Detail) - Reverted to static amplitude
        elevation += noise(modelPosition.xz * 2.0 - uTime * 1.5) * 0.2;

        modelPosition.y += elevation;
        vElevation = elevation;

        vec4 viewPosition = viewMatrix * modelPosition;
        vec4 projectedPosition = projectionMatrix * viewPosition;
        gl_Position = projectedPosition;
    }
`;

const fragmentShader = `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
        // Neon Palette
        vec3 deepColor = vec3(0.02, 0.05, 0.1); // Dark Navy/Black
        vec3 surfaceColor = vec3(0.1, 0.3, 0.6); // Deep Blue
        vec3 gridColor = vec3(0.0, 0.8, 1.0); // Cyan Neon
        vec3 peakColor = vec3(0.8, 1.0, 1.0); // White/Cyan Hot

        // Mix depth and surface
        float mixStr = smoothstep(-1.0, 2.0, vElevation);
        vec3 color = mix(deepColor, surfaceColor, mixStr);

        // --- NEON GRID EFFECT ---
        // Create a moving grid based on world coordinates (approximated by UV here for simplicity)
        float gridX = step(0.95, fract(vUv.x * 30.0 + sin(vElevation * 0.5)));
        float gridY = step(0.95, fract(vUv.y * 30.0 + cos(vElevation * 0.5)));
        float grid = max(gridX, gridY);
        
        // Grid glows more at peaks, but reduced opacity by 80% as requested
        vec3 neonLine = gridColor * grid * (0.2 + smoothstep(0.0, 2.0, vElevation)) * 0.2;
        color += neonLine;

        // Peak Highlights (Foam/Light)
        color = mix(color, peakColor, smoothstep(1.0, 2.2, vElevation));

        // Distance Fog (Fake)
        float dist = distance(vUv, vec2(0.5));
        float fog = smoothstep(0.3, 0.5, dist);
        color = mix(color, deepColor, fog * 0.8);

        gl_FragColor = vec4(color, 1.0);
    }
`;

function NeonWater({ waveHeight = 1.0 }: { waveHeight?: number }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const uniforms = useMemo(
        () => ({
            uTime: { value: 0 },
            uWaveHeight: { value: waveHeight },
        }),
        []
    );

    useFrame((state) => {
        if (meshRef.current) {
            const material = meshRef.current.material as THREE.ShaderMaterial;
            material.uniforms.uTime.value = state.clock.getElapsedTime();
            // Smoothly interpolate wave height changes
            material.uniforms.uWaveHeight.value = THREE.MathUtils.lerp(
                material.uniforms.uWaveHeight.value,
                waveHeight,
                0.05
            );
        }
    });

    return (
        <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[40, 40, 256, 256]} />
            <shaderMaterial
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                uniforms={uniforms}
                transparent={true}
            />
        </mesh>
    );
}

export function OceanScene({ waveHeight = 1.0, className = "" }: { waveHeight?: number, className?: string }) {
    return (
        <div className={`w-full h-full relative ${className}`}>
           <CanvasErrorBoundary>
               <Canvas dpr={[1, 2]}> {/* High DPI for sharpness */}
                   <PerspectiveCamera makeDefault position={[0, 8, 12]} fov={50} />
                   <OrbitControls
                       enableZoom={false}
                       enablePan={false}
                       minPolarAngle={Math.PI / 4}
                       maxPolarAngle={Math.PI / 2.2}
                       autoRotate
                       autoRotateSpeed={0.5}
                   />

                   <ambientLight intensity={0.5} />

                   <NeonWater waveHeight={waveHeight} />

                   {/* Fog for depth blending */}
                   <fog attach="fog" args={['#020617', 5, 25]} />
               </Canvas>
           </CanvasErrorBoundary>

            {/* Optional: Vignette overlay for cinematic look */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,#020617_100%)]" />
        </div>
    );
}

export default OceanScene;
