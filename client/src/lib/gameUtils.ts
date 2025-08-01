import * as THREE from "three";
import { Seagull } from "./stores/useGameState";

export const checkSeagullHit = (
  rayOrigin: THREE.Vector3,
  rayDirection: THREE.Vector3,
  seagull: Seagull,
  hitRadius: number = 1.5
): boolean => {
  const seagullPosition = new THREE.Vector3(...seagull.position);
  
  // Calculate the closest point on the ray to the seagull
  const rayToSeagull = seagullPosition.clone().sub(rayOrigin);
  const projectionLength = rayToSeagull.dot(rayDirection);
  
  // If projection is negative, the seagull is behind the ray origin
  if (projectionLength < 0) return false;
  
  const closestPoint = rayOrigin.clone().add(rayDirection.clone().multiplyScalar(projectionLength));
  const distance = seagullPosition.distanceTo(closestPoint);
  
  return distance <= hitRadius;
};

export const generateFlightPath = (
  startPosition: [number, number, number],
  endPosition: [number, number, number],
  pattern: 'straight' | 'curve' | 'zigzag'
): [number, number, number][] => {
  const points: [number, number, number][] = [];
  const steps = 50;
  
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const baseX = THREE.MathUtils.lerp(startPosition[0], endPosition[0], t);
    const baseY = THREE.MathUtils.lerp(startPosition[1], endPosition[1], t);
    const baseZ = THREE.MathUtils.lerp(startPosition[2], endPosition[2], t);
    
    let offsetX = 0;
    let offsetY = 0;
    let offsetZ = 0;
    
    switch (pattern) {
      case 'curve':
        offsetX = Math.sin(t * Math.PI * 2) * 5;
        offsetY = Math.sin(t * Math.PI) * 2;
        break;
      case 'zigzag':
        offsetX = Math.sin(t * Math.PI * 8) * 3;
        offsetZ = Math.cos(t * Math.PI * 4) * 2;
        break;
      // 'straight' uses no offsets
    }
    
    points.push([baseX + offsetX, baseY + offsetY, baseZ + offsetZ]);
  }
  
  return points;
};

export const calculateSeagullRotation = (
  currentPosition: [number, number, number],
  nextPosition: [number, number, number]
): [number, number, number] => {
  const direction = new THREE.Vector3(
    nextPosition[0] - currentPosition[0],
    nextPosition[1] - currentPosition[1],
    nextPosition[2] - currentPosition[2]
  ).normalize();
  
  const yaw = Math.atan2(direction.x, direction.z);
  const pitch = Math.asin(-direction.y);
  
  return [pitch, yaw, 0];
};

export const isSeagullInBounds = (position: [number, number, number]): boolean => {
  const [x, y, z] = position;
  return x >= -60 && x <= 60 && y >= 0 && y <= 25 && z >= -50 && z <= 50;
};

export const getRandomSpawnPosition = (): {
  position: [number, number, number];
  velocity: [number, number, number];
} => {
  const side = Math.random() > 0.5 ? 'left' : 'right';
  const height = 5 + Math.random() * 10;
  const depth = -30 + Math.random() * 40;
  
  if (side === 'left') {
    return {
      position: [-50, height, depth],
      velocity: [6 + Math.random() * 4, 0, Math.random() * 2 - 1]
    };
  } else {
    return {
      position: [50, height, depth],
      velocity: [-6 - Math.random() * 4, 0, Math.random() * 2 - 1]
    };
  }
};
