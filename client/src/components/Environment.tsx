import { useRef, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const Environment = () => {
  const grassTexture = useTexture("/textures/grass.png");
  const asphaltTexture = useTexture("/textures/asphalt.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  const sandTexture = useTexture("/textures/sand.jpg");
  const skyTexture = useTexture("/textures/sky.png");
  
  const waterRef = useRef<THREE.Mesh>(null);

  // Configure texture repeating
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(25, 25);
  
  asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
  asphaltTexture.repeat.set(15, 3);
  
  sandTexture.wrapS = sandTexture.wrapT = THREE.RepeatWrapping;
  sandTexture.repeat.set(8, 8);
  
  woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(4, 2);

  // Create realistic building colors and heights
  const buildingData = useMemo(() => {
    const colors = ['#8B4513', '#CD853F', '#A0522D', '#DEB887', '#D2691E', '#BC8F8F', '#F4A460'];
    const heights = [12, 16, 14, 18, 15, 20, 13];
    return Array.from({ length: 12 }, (_, i) => ({
      color: colors[i % colors.length],
      height: heights[i % heights.length],
      width: 5 + (i * 0.3) % 3,
      depth: 6 + (i * 0.7) % 4
    }));
  }, []);

  // Pre-calculate tree positions and properties to prevent flickering
  const treeData = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => ({
      x: (i % 2 === 0 ? -20 : 20) + ((i * 0.5) % 1 - 0.5) * 5,
      z: (i % 8) * 8 - 25,
      height: 4 + (i * 0.3) % 3,
      foliageSize: 2 + (i * 0.2) % 1
    }));
  }, []);

  // Animate water
  useFrame((state) => {
    if (waterRef.current) {
      const time = state.clock.elapsedTime;
      waterRef.current.position.y = 0.1 + Math.sin(time * 0.5) * 0.05;
      waterRef.current.rotation.z = Math.sin(time * 0.3) * 0.01;
    }
  });

  return (
    <group>
      {/* Sky dome */}
      <mesh position={[0, 50, 0]} scale={[150, 150, 150]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial map={skyTexture} side={THREE.BackSide} />
      </mesh>

      {/* Ground plane with varied textures */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[250, 250]} />
        <meshStandardMaterial map={grassTexture} />
      </mesh>

      {/* Canal water with realistic effects */}
      <mesh ref={waterRef} position={[0, 0.1, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 12]} />
        <meshStandardMaterial 
          color="#1e40af" 
          transparent 
          opacity={0.7}
          roughness={0.1}
          metalness={0.8}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Canal embankments with stone texture */}
      <mesh position={[0, 0.2, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 4]} />
        <meshStandardMaterial map={sandTexture} />
      </mesh>
      
      <mesh position={[0, 0.2, -16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 4]} />
        <meshStandardMaterial map={sandTexture} />
      </mesh>

      {/* Cobblestone streets */}
      <mesh position={[0, 0.05, 5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 8]} />
        <meshStandardMaterial map={asphaltTexture} />
      </mesh>
      
      <mesh position={[0, 0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 8]} />
        <meshStandardMaterial map={asphaltTexture} />
      </mesh>

      {/* Detailed Amsterdam-style buildings */}
      {/* Left side canal houses */}
      <group position={[-35, 0, -10]}>
        {buildingData.slice(0, 6).map((building, i) => (
          <group key={`left-${i}`} position={[i * 7, 0, 0]}>
            {/* Main building */}
            <mesh position={[0, building.height / 2, 0]} castShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial color={building.color} roughness={0.8} />
            </mesh>
            
            {/* Roof */}
            <mesh position={[0, building.height + 1, 0]} castShadow>
              <coneGeometry args={[building.width * 0.7, 3, 4]} />
              <meshStandardMaterial color="#2d4a22" roughness={0.9} />
            </mesh>
            
            {/* Windows */}
            <mesh position={[building.width / 2 - 0.1, building.height * 0.7, 0]} castShadow>
              <boxGeometry args={[0.2, 2, 1.5]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.8} />
            </mesh>
            <mesh position={[building.width / 2 - 0.1, building.height * 0.3, 0]} castShadow>
              <boxGeometry args={[0.2, 1.5, 1.2]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Right side canal houses */}
      <group position={[35, 0, -10]}>
        {buildingData.slice(6).map((building, i) => (
          <group key={`right-${i}`} position={[-i * 7, 0, 0]}>
            {/* Main building */}
            <mesh position={[0, building.height / 2, 0]} castShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial color={building.color} roughness={0.8} />
            </mesh>
            
            {/* Roof */}
            <mesh position={[0, building.height + 1, 0]} castShadow>
              <coneGeometry args={[building.width * 0.7, 3, 4]} />
              <meshStandardMaterial color="#2d4a22" roughness={0.9} />
            </mesh>
            
            {/* Windows */}
            <mesh position={[-building.width / 2 + 0.1, building.height * 0.7, 0]} castShadow>
              <boxGeometry args={[0.2, 2, 1.5]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.8} />
            </mesh>
            <mesh position={[-building.width / 2 + 0.1, building.height * 0.3, 0]} castShadow>
              <boxGeometry args={[0.2, 1.5, 1.2]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Detailed Amsterdam bridge */}
      <group position={[0, 2, -10]}>
        {/* Main bridge deck */}
        <mesh castShadow>
          <boxGeometry args={[70, 1.5, 6]} />
          <meshStandardMaterial map={woodTexture} roughness={0.7} />
        </mesh>
        
        {/* Bridge arches underneath */}
        <mesh position={[0, -1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[2, 2, 70]} />
          <meshStandardMaterial color="#8B7355" roughness={0.9} />
        </mesh>
        
        {/* Ornate railings */}
        <group position={[0, 2, 3]}>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={`railing-left-${i}`} position={[(i - 7) * 5, 0, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 2]} />
              <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
        
        <group position={[0, 2, -3]}>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={`railing-right-${i}`} position={[(i - 7) * 5, 0, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 2]} />
              <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
        
        {/* Top railing */}
        <mesh position={[0, 3, 3]} castShadow>
          <boxGeometry args={[70, 0.2, 0.2]} />
          <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3, -3]} castShadow>
          <boxGeometry args={[70, 0.2, 0.2]} />
          <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Realistic Trees along streets */}
      {treeData.map((tree, i) => (
        <group key={`tree-${i}`} position={[tree.x, 0, tree.z]}>
          {/* Trunk */}
          <mesh position={[0, tree.height / 2, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.5, tree.height]} />
            <meshStandardMaterial map={woodTexture} roughness={0.9} />
          </mesh>
          {/* Foliage */}
          <mesh position={[0, tree.height + 1.5, 0]} castShadow>
            <sphereGeometry args={[tree.foliageSize]} />
            <meshStandardMaterial color="#228B22" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Street lamps */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = i % 2 === 0 ? -25 : 25;
        const z = (i % 4) * 15 - 20;
        return (
          <group key={`lamp-${i}`} position={[x, 0, z]}>
            {/* Lamp post */}
            <mesh position={[0, 4, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 8]} />
              <meshStandardMaterial color="#2F4F4F" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Lamp head */}
            <mesh position={[0, 8, 0]} castShadow>
              <sphereGeometry args={[0.5]} />
              <meshStandardMaterial color="#FFD700" emissive="#FFFF99" emissiveIntensity={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Iconic Amsterdam windmill in distance */}
      <group position={[0, 0, -80]}>
        <mesh position={[0, 15, 0]} castShadow>
          <cylinderGeometry args={[2, 3, 30]} />
          <meshStandardMaterial color="#F5F5DC" roughness={0.8} />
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
              <meshStandardMaterial map={woodTexture} roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Ambient fog for atmosphere */}
      <fog attach="fog" args={['#87CEEB', 80, 200]} />
      
      {/* Additional lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight 
        position={[50, 50, 25]} 
        intensity={1.0}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
    </group>
  );
};

export default Environment;