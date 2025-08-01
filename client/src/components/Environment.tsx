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

  // Create authentic Amsterdam canal house data
  const buildingData = useMemo(() => {
    const colors = [
      '#8B4513', // Brown brick
      '#CD853F', // Sandy brown
      '#A0522D', // Sienna
      '#DEB887', // Burlywood  
      '#D2691E', // Chocolate
      '#BC8F8F', // Rosy brown
      '#F4A460', // Sandy brown
      '#696969', // Dim gray
      '#708090', // Slate gray
      '#2F4F4F'  // Dark slate gray
    ];
    
    return Array.from({ length: 12 }, (_, i) => ({
      color: colors[i % colors.length],
      height: 15 + (i % 3) * 3, // 15, 18, 21 story heights
      width: 4 + (i % 2) * 1.5, // Narrow Dutch houses: 4 or 5.5 wide
      depth: 8 + (i % 3) * 2,   // 8, 10, 12 depth
      stories: 3 + (i % 2),     // 3 or 4 stories
      roofStyle: i % 3,         // 0=stepped, 1=bell, 2=neck gable
      hasBalcony: i % 4 === 0   // Every 4th building has balcony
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

      {/* Authentic Amsterdam Canal Houses */}
      {/* Left side canal houses */}
      <group position={[-40, 0, -10]}>
        {buildingData.slice(0, 6).map((building, i) => (
          <group key={`left-${i}`} position={[i * 6, 0, 0]}>
            {/* Main building facade */}
            <mesh position={[0, building.height / 2, 0]} castShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial color={building.color} roughness={0.9} />
            </mesh>
            
            {/* Characteristic Dutch gabled roof */}
            {building.roofStyle === 0 && (
              // Stepped gable
              <group position={[0, building.height, 0]}>
                <mesh position={[0, 1, 0]} castShadow>
                  <boxGeometry args={[building.width, 2, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.7, 1, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 3.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.4, 1, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
              </group>
            )}
            
            {building.roofStyle === 1 && (
              // Bell gable
              <mesh position={[0, building.height + 2, 0]} castShadow>
                <cylinderGeometry args={[building.width * 0.6, building.width * 0.3, 4, 8]} />
                <meshStandardMaterial color={building.color} roughness={0.9} />
              </mesh>
            )}
            
            {building.roofStyle === 2 && (
              // Neck gable
              <group position={[0, building.height, 0]}>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 3, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 3.5, 0]} castShadow>
                  <coneGeometry args={[building.width * 0.4, 2, 4]} />
                  <meshStandardMaterial color="#8B4513" roughness={0.9} />
                </mesh>
              </group>
            )}
            
            {/* Multi-story windows - typical Amsterdam layout */}
            {Array.from({ length: building.stories }, (_, floor) => {
              const floorHeight = (building.height / building.stories) * floor + (building.height / building.stories / 2);
              return (
                <group key={`floor-${floor}`}>
                  {/* Three windows per floor */}
                  {Array.from({ length: 3 }, (_, window) => (
                    <mesh 
                      key={`window-${window}`}
                      position={[
                        (window - 1) * (building.width / 4), 
                        floorHeight, 
                        building.depth / 2 + 0.1
                      ]} 
                      castShadow
                    >
                      <boxGeometry args={[0.8, 1.5, 0.1]} />
                      <meshStandardMaterial color="#4682B4" transparent opacity={0.7} />
                    </mesh>
                  ))}
                  
                  {/* Window frames */}
                  {Array.from({ length: 3 }, (_, window) => (
                    <mesh 
                      key={`frame-${window}`}
                      position={[
                        (window - 1) * (building.width / 4), 
                        floorHeight, 
                        building.depth / 2 + 0.15
                      ]} 
                      castShadow
                    >
                      <boxGeometry args={[1, 1.8, 0.05]} />
                      <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                    </mesh>
                  ))}
                </group>
              );
            })}
            
            {/* Front door */}
            <mesh position={[0, 1, building.depth / 2 + 0.1]} castShadow>
              <boxGeometry args={[1, 2, 0.1]} />
              <meshStandardMaterial map={woodTexture} roughness={0.8} />
            </mesh>
            
            {/* Door frame */}
            <mesh position={[0, 1, building.depth / 2 + 0.15]} castShadow>
              <boxGeometry args={[1.2, 2.3, 0.05]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
            
            {/* Balcony for some buildings */}
            {building.hasBalcony && (
              <group position={[0, building.height * 0.6, building.depth / 2]}>
                <mesh position={[0, 0, 0.5]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 0.2, 1]} />
                  <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.5, 0.5]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 1, 0.1]} />
                  <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>

      {/* Right side canal houses */}
      <group position={[40, 0, -10]}>
        {buildingData.slice(6).map((building, i) => (
          <group key={`right-${i}`} position={[-i * 6, 0, 0]}>
            {/* Main building facade */}
            <mesh position={[0, building.height / 2, 0]} castShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial color={building.color} roughness={0.9} />
            </mesh>
            
            {/* Characteristic Dutch gabled roof */}
            {building.roofStyle === 0 && (
              // Stepped gable
              <group position={[0, building.height, 0]}>
                <mesh position={[0, 1, 0]} castShadow>
                  <boxGeometry args={[building.width, 2, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.7, 1, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 3.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.4, 1, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
              </group>
            )}
            
            {building.roofStyle === 1 && (
              // Bell gable
              <mesh position={[0, building.height + 2, 0]} castShadow>
                <cylinderGeometry args={[building.width * 0.6, building.width * 0.3, 4, 8]} />
                <meshStandardMaterial color={building.color} roughness={0.9} />
              </mesh>
            )}
            
            {building.roofStyle === 2 && (
              // Neck gable
              <group position={[0, building.height, 0]}>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 3, 1]} />
                  <meshStandardMaterial color={building.color} roughness={0.9} />
                </mesh>
                <mesh position={[0, 3.5, 0]} castShadow>
                  <coneGeometry args={[building.width * 0.4, 2, 4]} />
                  <meshStandardMaterial color="#8B4513" roughness={0.9} />
                </mesh>
              </group>
            )}
            
            {/* Multi-story windows */}
            {Array.from({ length: building.stories }, (_, floor) => {
              const floorHeight = (building.height / building.stories) * floor + (building.height / building.stories / 2);
              return (
                <group key={`floor-${floor}`}>
                  {/* Three windows per floor */}
                  {Array.from({ length: 3 }, (_, window) => (
                    <mesh 
                      key={`window-${window}`}
                      position={[
                        (window - 1) * (building.width / 4), 
                        floorHeight, 
                        building.depth / 2 + 0.1
                      ]} 
                      castShadow
                    >
                      <boxGeometry args={[0.8, 1.5, 0.1]} />
                      <meshStandardMaterial color="#4682B4" transparent opacity={0.7} />
                    </mesh>
                  ))}
                  
                  {/* Window frames */}
                  {Array.from({ length: 3 }, (_, window) => (
                    <mesh 
                      key={`frame-${window}`}
                      position={[
                        (window - 1) * (building.width / 4), 
                        floorHeight, 
                        building.depth / 2 + 0.15
                      ]} 
                      castShadow
                    >
                      <boxGeometry args={[1, 1.8, 0.05]} />
                      <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                    </mesh>
                  ))}
                </group>
              );
            })}
            
            {/* Front door */}
            <mesh position={[0, 1, building.depth / 2 + 0.1]} castShadow>
              <boxGeometry args={[1, 2, 0.1]} />
              <meshStandardMaterial map={woodTexture} roughness={0.8} />
            </mesh>
            
            {/* Door frame */}
            <mesh position={[0, 1, building.depth / 2 + 0.15]} castShadow>
              <boxGeometry args={[1.2, 2.3, 0.05]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
            
            {/* Balcony for some buildings */}
            {building.hasBalcony && (
              <group position={[0, building.height * 0.6, building.depth / 2]}>
                <mesh position={[0, 0, 0.5]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 0.2, 1]} />
                  <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.5, 0.5]} castShadow>
                  <boxGeometry args={[building.width * 0.8, 1, 0.1]} />
                  <meshStandardMaterial color="#2F4F4F" metalness={0.8} roughness={0.3} />
                </mesh>
              </group>
            )}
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