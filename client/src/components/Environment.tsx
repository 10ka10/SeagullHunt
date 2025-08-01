import { useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const Environment = () => {
  const grassTexture = useTexture("/textures/grass.png");
  const asphaltTexture = useTexture("/textures/asphalt.png");
  const woodTexture = useTexture("/textures/wood.jpg");

  // Configure texture repeating
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(20, 20);
  
  asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
  asphaltTexture.repeat.set(10, 2);

  return (
    <group>
      {/* Ground plane */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshLambertMaterial map={grassTexture} />
      </mesh>

      {/* Canal water */}
      <mesh position={[0, 0.1, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 8]} />
        <meshLambertMaterial color="#4682B4" transparent opacity={0.8} />
      </mesh>

      {/* Canal sides */}
      <mesh position={[0, 0.05, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 2]} />
        <meshLambertMaterial map={asphaltTexture} />
      </mesh>
      
      <mesh position={[0, 0.05, -14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 2]} />
        <meshLambertMaterial map={asphaltTexture} />
      </mesh>

      {/* Amsterdam-style buildings */}
      {/* Left side buildings */}
      <group position={[-30, 0, -20]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={`left-${i}`} position={[i * 8, 6, 0]} castShadow>
            <boxGeometry args={[6, 12, 8]} />
            <meshLambertMaterial color={i % 2 === 0 ? "#8B4513" : "#CD853F"} />
          </mesh>
        ))}
      </group>

      {/* Right side buildings */}
      <group position={[30, 0, -20]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={`right-${i}`} position={[-i * 8, 8, 0]} castShadow>
            <boxGeometry args={[6, 16, 8]} />
            <meshLambertMaterial color={i % 2 === 0 ? "#A0522D" : "#DEB887"} />
          </mesh>
        ))}
      </group>

      {/* Bridge */}
      <group position={[0, 2, -10]}>
        <mesh castShadow>
          <boxGeometry args={[60, 1, 4]} />
          <meshLambertMaterial map={woodTexture} />
        </mesh>
        
        {/* Bridge railings */}
        <mesh position={[0, 1.5, 2]} castShadow>
          <boxGeometry args={[60, 2, 0.2]} />
          <meshLambertMaterial color="#654321" />
        </mesh>
        <mesh position={[0, 1.5, -2]} castShadow>
          <boxGeometry args={[60, 2, 0.2]} />
          <meshLambertMaterial color="#654321" />
        </mesh>
      </group>

      {/* Trees for atmosphere */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = (i % 4) * 15 - 22.5;
        const z = Math.floor(i / 4) * 20 + 5;
        return (
          <group key={`tree-${i}`} position={[x, 0, z]}>
            {/* Trunk */}
            <mesh position={[0, 3, 0]} castShadow>
              <cylinderGeometry args={[0.5, 0.8, 6]} />
              <meshLambertMaterial color="#8B4513" />
            </mesh>
            {/* Foliage */}
            <mesh position={[0, 7, 0]} castShadow>
              <sphereGeometry args={[3]} />
              <meshLambertMaterial color="#228B22" />
            </mesh>
          </group>
        );
      })}

      {/* Windmill in distance */}
      <group position={[0, 0, -80]}>
        <mesh position={[0, 15, 0]} castShadow>
          <cylinderGeometry args={[2, 3, 30]} />
          <meshLambertMaterial color="#F5F5DC" />
        </mesh>
        {/* Windmill blades */}
        <group position={[0, 28, 0]}>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh 
              key={`blade-${i}`} 
              position={[
                Math.cos(i * Math.PI / 2) * 8, 
                Math.sin(i * Math.PI / 2) * 8, 
                0
              ]}
              rotation={[0, 0, i * Math.PI / 2]}
              castShadow
            >
              <boxGeometry args={[0.5, 12, 0.2]} />
              <meshLambertMaterial map={woodTexture} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

export default Environment;
