import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameState } from "../lib/stores/useGameState";

interface SeagullProps {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

const Seagull: React.FC<SeagullProps> = ({ id, position, rotation }) => {
  const meshRef = useRef<THREE.Group>(null);
  const wingRef1 = useRef<THREE.Mesh>(null);
  const wingRef2 = useRef<THREE.Mesh>(null);
  const { removeSeagull } = useGameState();
  
  // Animation state
  const wingAnimationSpeed = useRef(8);
  const animationTime = useRef(0);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.userData.type = 'seagull';
      meshRef.current.userData.seagullId = id;
      meshRef.current.userData.alive = true;
      
      // Add userData to all children for hit detection
      meshRef.current.traverse((child) => {
        child.userData.type = 'seagull';
        child.userData.seagullId = id;
        child.userData.alive = true;
      });
    }
  }, [id]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Update position
    meshRef.current.position.set(...position);
    meshRef.current.rotation.set(...rotation);

    // Wing flapping animation
    animationTime.current += delta * wingAnimationSpeed.current;
    const wingRotation = Math.sin(animationTime.current) * 0.6;
    
    if (wingRef1.current) {
      wingRef1.current.rotation.z = wingRotation;
    }
    if (wingRef2.current) {
      wingRef2.current.rotation.z = -wingRotation;
    }

    // Remove seagull if it flies too far
    if (position[0] > 100 || position[0] < -100 || position[2] > 50) {
      removeSeagull(id);
    }
  });

  return (
    <group ref={meshRef} position={position} rotation={rotation}>
      {/* Seagull body */}
      <mesh castShadow scale={[0.8, 0.4, 1.2]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshLambertMaterial color="#F5F5F5" />
      </mesh>

      {/* Head */}
      <mesh position={[0, 0.2, 0.8]} castShadow>
        <sphereGeometry args={[0.3]} />
        <meshLambertMaterial color="#F5F5F5" />
      </mesh>

      {/* Beak */}
      <mesh position={[0, 0.1, 1.1]} castShadow>
        <coneGeometry args={[0.1, 0.4]} />
        <meshLambertMaterial color="#FFA500" />
      </mesh>

      {/* Eyes */}
      <mesh position={[0.15, 0.3, 0.9]} castShadow>
        <sphereGeometry args={[0.05]} />
        <meshLambertMaterial color="#000000" />
      </mesh>
      <mesh position={[-0.15, 0.3, 0.9]} castShadow>
        <sphereGeometry args={[0.05]} />
        <meshLambertMaterial color="#000000" />
      </mesh>

      {/* Wings */}
      <mesh ref={wingRef1} position={[0.6, 0, 0]} castShadow>
        <boxGeometry args={[1.5, 0.1, 0.8]} />
        <meshLambertMaterial color="#E5E5E5" />
      </mesh>
      <mesh ref={wingRef2} position={[-0.6, 0, 0]} castShadow>
        <boxGeometry args={[1.5, 0.1, 0.8]} />
        <meshLambertMaterial color="#E5E5E5" />
      </mesh>

      {/* Tail */}
      <mesh position={[0, 0, -0.8]} castShadow>
        <coneGeometry args={[0.3, 0.6]} />
        <meshLambertMaterial color="#E5E5E5" />
      </mesh>

      {/* Legs */}
      <mesh position={[0.2, -0.4, 0.2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.3]} />
        <meshLambertMaterial color="#FFA500" />
      </mesh>
      <mesh position={[-0.2, -0.4, 0.2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.3]} />
        <meshLambertMaterial color="#FFA500" />
      </mesh>
    </group>
  );
};

export default Seagull;
