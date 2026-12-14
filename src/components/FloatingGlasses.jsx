import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { MathUtils } from 'three';

const modelUrl = '/images/home/floating-glasses.glb';
const tilt = MathUtils.degToRad(10);
const rest = [.35, .44, -.15];
const clampAxis = (value) => MathUtils.clamp(value, -1, 1);

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Glasses({ pointer, onReady }) {
  const { scene } = useGLTF(modelUrl);
  const group = useRef(null);
  const ready = useRef(false);
  const viewport = useThree((state) => state.viewport);
  const scale = Math.min(viewport.width / 3.8, viewport.height / 2.45);

  useFrame(({ clock }, delta) => {
    const model = group.current;
    model.rotation.x = MathUtils.damp(model.rotation.x, rest[0] + pointer.current.y * tilt, 4, delta);
    model.rotation.y = MathUtils.damp(model.rotation.y, rest[1] + pointer.current.x * tilt, 4, delta);
    model.position.y = Math.sin(clock.elapsedTime * .95) * scale * .077;
    if (!ready.current) {
      ready.current = true;
      onReady(true);
    }
  });

  return (
    <group ref={group} rotation={rest} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

function ContextObserver({ onLost }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost, { once: true });
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas, onLost]);
  return null;
}

export default function FloatingGlasses() {
  const container = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [supported, setSupported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReady(false);
      if (motion.matches) {
        setSupported(false);
        return;
      }
      try {
        const context = document.createElement('canvas').getContext('webgl2');
        setSupported(Boolean(context));
        context?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        setSupported(false);
      }
    };
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const panel = container.current;
    if (!supported || failed || !panel) return;
    const reset = () => { pointer.current = { x: 0, y: 0 }; };
    const track = (event) => {
      if (event.pointerType === 'touch') {
        reset();
        return;
      }
      const bounds = panel.getBoundingClientRect();
      pointer.current = {
        x: clampAxis((event.clientX - bounds.left) / bounds.width * 2 - 1),
        y: clampAxis((event.clientY - bounds.top) / bounds.height * 2 - 1),
      };
    };
    panel.addEventListener('pointermove', track, { passive: true });
    panel.addEventListener('pointerleave', reset);
    panel.addEventListener('pointercancel', reset);
    return () => {
      panel.removeEventListener('pointermove', track);
      panel.removeEventListener('pointerleave', reset);
      panel.removeEventListener('pointercancel', reset);
      reset();
    };
  }, [supported, failed]);

  const active = supported && !failed;
  const showFallback = () => setFailed(true);
  return (
    <div ref={container} className="floating-glasses" aria-hidden="true" data-ready={active && ready ? '' : undefined}>
      {active && (
        <SceneBoundary onFailure={showFallback}>
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 32 }} gl={{ alpha: true, antialias: true }}>
            <ContextObserver onLost={showFallback} />
            <ambientLight intensity={.65} />
            <directionalLight position={[2, 4, 5]} color="#ffebda" intensity={2.45} />
            <directionalLight position={[-3, 1, 2]} color="#c9e9ff" intensity={1.75} />
            <Suspense fallback={null}>
              <Environment resolution={128}>
                <Lightformer form="rect" position={[0, 4, 4]} rotation={[.4, 0, -.3]} scale={[5, 1, 1]} intensity={3} />
                <Lightformer form="rect" position={[1, -2, 3]} rotation={[-.6, 0, .24]} scale={[3.4, .35, 1]} intensity={2} />
                <Lightformer form="rect" position={[-4, 1, 1]} rotation={[0, -1.2, 0]} scale={[2.5, 4, 1]} color="#a9e4ff" intensity={1.6} />
              </Environment>
              <Glasses pointer={pointer} onReady={setReady} />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      )}
    </div>
  );
}

