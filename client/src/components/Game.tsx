import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import Environment from "./Environment";
import Seagull from "./Seagull";
import Player from "./Player";
import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";
import { checkSeagullHit } from "../lib/gameUtils";

interface BulletTracer {
  id: string;
  startPosition: THREE.Vector3;
  endPosition: THREE.Vector3;
  progress: number;
  active: boolean;
}

interface MuzzleFlash {
  active: boolean;
  startTime: number;
}

const Game = () => {
  const { camera, raycaster, scene } = useThree();
  const { 
    gamePhase, 
    score, 
    ammo, 
    seagulls, 
    timeLeft,
    startGame, 
    shoot, 
    hitSeagull, 
    updateSeagullPosition,
    spawnSeagull,
    endGame
  } = useGameState();
  
  const { playHit, playSuccess } = useAudio();
  const [subscribe, getState] = useKeyboardControls();
  
  const gameTimer = useRef<NodeJS.Timeout>();
  const spawnTimer = useRef<NodeJS.Timeout>();
  const lastShootTime = useRef(0);
  
  // Visual feedback states
  const [bulletTracers, setBulletTracers] = useState<BulletTracer[]>([]);
  const [muzzleFlash, setMuzzleFlash] = useState<MuzzleFlash>({ active: false, startTime: 0 });
  const [hitEffects, setHitEffects] = useState<{ id: string; position: THREE.Vector3; startTime: number }[]>([]);
  
  // Add direct keyboard event listener as backup
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' && gamePhase === 'playing' && ammo > 0) {
        event.preventDefault();
        console.log("Direct Space key detected!");
        const now = Date.now();
        if (now - lastShootTime.current > 500) {
          lastShootTime.current = now;
          handleShoot();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gamePhase, ammo]);

  // Start game when component mounts
  useEffect(() => {
    if (gamePhase === 'ready') {
      startGame();
    }
  }, [gamePhase, startGame]);

  // Game timer
  useEffect(() => {
    if (gamePhase === 'playing') {
      gameTimer.current = setInterval(() => {
        useGameState.getState().updateTimer();
      }, 1000);

      // Spawn seagulls periodically
      spawnTimer.current = setInterval(() => {
        spawnSeagull();
      }, 3000); // Spawn every 3 seconds
    }

    return () => {
      if (gameTimer.current) clearInterval(gameTimer.current);
      if (spawnTimer.current) clearInterval(spawnTimer.current);
    };
  }, [gamePhase, spawnSeagull]);

  // End game when time runs out or no ammo
  useEffect(() => {
    if (gamePhase === 'playing' && (timeLeft <= 0 || ammo <= 0)) {
      endGame();
    }
  }, [timeLeft, ammo, gamePhase, endGame]);

  // Handle shooting with keyboard
  useFrame(() => {
    if (gamePhase !== 'playing' || ammo <= 0) return;
    
    const controls = getState();
    if (controls && controls.shoot) {
      console.log("SHOOT KEY DETECTED!");
      const now = Date.now();
      if (now - lastShootTime.current > 500) { // 500ms cooldown
        lastShootTime.current = now;
        handleShoot();
      }
    }
  });

  const handleShoot = () => {
    console.log("Shooting!");
    
    try {
      const mouse = new THREE.Vector2(0, 0); // Center of screen
      raycaster.setFromCamera(mouse, camera);
      
      // Create muzzle flash
      const now = Date.now();
      setMuzzleFlash({ active: true, startTime: now });
      console.log("Muzzle flash created at:", now);
      
      // Clear muzzle flash after short duration
      setTimeout(() => {
        setMuzzleFlash({ active: false, startTime: 0 });
        console.log("Muzzle flash cleared by timeout");
      }, 100);
      
      // Calculate bullet path
      const startPosition = camera.position.clone();
      const direction = raycaster.ray.direction.clone().normalize();
      const endPosition = startPosition.clone().add(direction.multiplyScalar(100));
      
      // Create bullet tracer
      const tracerId = `tracer-${Date.now()}`;
      const newTracer: BulletTracer = {
        id: tracerId,
        startPosition: startPosition.clone(),
        endPosition: endPosition.clone(),
        progress: 0,
        active: true
      };
      
      setBulletTracers(prev => {
        const newTracers = [...prev, newTracer];
        console.log("Adding bullet tracer:", tracerId, "Total tracers:", newTracers.length);
        return newTracers;
      });
      
      // Check for hits on seagulls
      const seagullObjects = scene.children.filter(child => 
        child.userData.type === 'seagull' && child.userData.alive
      );
      
      const intersects = raycaster.intersectObjects(seagullObjects, true);
      
      if (intersects.length > 0) {
        const hitObject = intersects[0].object;
        const seagullId = hitObject.userData.seagullId || hitObject.parent?.userData.seagullId;
        
        if (seagullId) {
          hitSeagull(seagullId);
          playSuccess();
          
          // Create hit effect
          const hitEffect = {
            id: `hit-${Date.now()}`,
            position: intersects[0].point.clone(),
            startTime: Date.now()
          };
          setHitEffects(prev => [...prev, hitEffect]);
          
          // Update tracer to hit position
          newTracer.endPosition = intersects[0].point.clone();
        }
      } else {
        playHit(); // Miss sound
      }
      
      shoot();
      
    } catch (error) {
      console.error("Error in handleShoot:", error);
    }
  };

  // Update seagull positions and visual effects
  useFrame((state, delta) => {
    if (gamePhase !== 'playing') return;

    seagulls.forEach((seagull: any) => {
      if (seagull.alive) {
        updateSeagullPosition(seagull.id, delta);
      }
    });
    
    // Update bullet tracers
    setBulletTracers(prev => {
      const updated = prev.map(tracer => ({
        ...tracer,
        progress: Math.min(tracer.progress + delta * 12, 1) // Faster bullet tracers
      })).filter(tracer => tracer.progress < 1);
      
      if (updated.length !== prev.length) {
        console.log(`${prev.length - updated.length} tracers completed`);
      }
      return updated;
    });
    
    // Clear old muzzle flash
    const now = Date.now();
    if (muzzleFlash.active && now - muzzleFlash.startTime > 150) {
      setMuzzleFlash({ active: false, startTime: 0 });
      console.log("Muzzle flash cleared");
    }
    
    // Clear old hit effects
    setHitEffects(prev => 
      prev.filter(effect => now - effect.startTime < 1000)
    );
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[50, 50, 25]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      
      {/* Environment */}
      <Environment />
      
      {/* Player (camera controller) */}
      <Player />
      
      {/* Seagulls */}
      {seagulls.map((seagull: any) => (
        seagull.alive && (
          <Seagull
            key={seagull.id}
            id={seagull.id}
            position={seagull.position}
            rotation={seagull.rotation}
          />
        )
      ))}
      
      {/* Muzzle Flash - only when shooting */}
      {muzzleFlash.active && (
        <mesh position={[camera.position.x, camera.position.y - 1, camera.position.z - 3]}>
          <sphereGeometry args={[0.5, 8, 6]} />
          <meshBasicMaterial 
            color="#ffff00" 
            transparent 
            opacity={0.8}
          />
        </mesh>
      )}
      
      {/* Bullet Tracers */}
      {bulletTracers.map((tracer, index) => {
        const currentPosition = tracer.startPosition.clone().lerp(tracer.endPosition, tracer.progress);
        return (
          <mesh key={tracer.id} position={[currentPosition.x, currentPosition.y, currentPosition.z]}>
            <sphereGeometry args={[0.3, 8, 8]} />
            <meshBasicMaterial 
              color="#ffffff"
            />
          </mesh>
        );
      })}
      
      {/* Hit Effects */}
      {hitEffects.map(effect => {
        const age = (Date.now() - effect.startTime) / 1000;
        const scale = 1 + age * 2;
        const opacity = Math.max(0, 1 - age);
        
        return (
          <group key={effect.id} position={[effect.position.x, effect.position.y, effect.position.z]}>
            {/* Explosion particles */}
            {Array.from({ length: 6 }, (_, i) => {
              const randomX = (Math.random() - 0.5) * scale;
              const randomY = (Math.random() - 0.5) * scale; 
              const randomZ = (Math.random() - 0.5) * scale;
              return (
                <mesh 
                  key={i}
                  position={[randomX, randomY, randomZ]}
                >
                  <sphereGeometry args={[0.1, 4, 4]} />
                  <meshStandardMaterial 
                    color="#ff4444" 
                    transparent 
                    opacity={opacity}
                    emissive="#ff0000"
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
      
      {/* Crosshair at center (invisible, just for raycasting reference) */}
      <mesh position={[0, 0, -5]} visible={false}>
        <planeGeometry args={[0.1, 0.1]} />
        <meshBasicMaterial color="red" />
      </mesh>
    </>
  );
};

export default Game;
