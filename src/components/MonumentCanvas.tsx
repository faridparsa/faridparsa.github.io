import { useEffect, useRef } from 'react';
import { MonumentScene } from '../scene/monumentScene';

interface MonumentCanvasProps {
  onSceneReady?: (triggerFall: () => void) => void;
}

export function MonumentCanvas({ onSceneReady }: MonumentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<MonumentScene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new MonumentScene(canvas, motionQuery.matches);
    sceneRef.current = scene;
    scene.start();

    onSceneReady?.(() => scene.triggerFall());

    const handleMotionChange = (event: MediaQueryListEvent) => {
      scene.setReducedMotion(event.matches);
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      scene.stop();
      sceneRef.current = null;
    };
  }, [onSceneReady]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 block h-full w-full cursor-pointer"
      aria-label="Interactive 2D line-art mountain where a climber walks up dense zigzag stairs toward his house at the top, waits 30 seconds, and climbs back down. Click anywhere to make him fall and start climbing again."
    />
  );
}
