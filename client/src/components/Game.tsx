import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import Environment from "./Environment";
import Seagull from "./Seagull";
import Player from "./Player";
import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";
import { checkSeagullHit } from "../lib/gameUtils";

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

  // Handle shooting
  useEffect(() => {
    const unsubscribe = subscribe(
      (state) => state.shoot,
      (isPressed) => {
        if (isPressed && gamePhase === 'playing' && ammo > 0) {
          const now = Date.now();
          if (now - lastShootTime.current > 500) { // 500ms cooldown
            lastShootTime.current = now;
            handleShoot();
          }
        }
      }
    );

    return unsubscribe;
  }, [gamePhase, ammo, subscribe]);

  const handleShoot = () => {
    const mouse = new THREE.Vector2(0, 0); // Center of screen
    raycaster.setFromCamera(mouse, camera);
    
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
      }
    } else {
      playHit(); // Miss sound
    }
    
    shoot();
  };

  // Update seagull positions
  useFrame((state, delta) => {
    if (gamePhase !== 'playing') return;

    seagulls.forEach(seagull => {
      if (seagull.alive) {
        updateSeagullPosition(seagull.id, delta);
      }
    });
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
      {seagulls.map(seagull => (
        seagull.alive && (
          <Seagull
            key={seagull.id}
            id={seagull.id}
            position={seagull.position}
            rotation={seagull.rotation}
          />
        )
      ))}
      
      {/* Crosshair at center (invisible, just for raycasting reference) */}
      <mesh position={[0, 0, -5]} visible={false}>
        <planeGeometry args={[0.1, 0.1]} />
        <meshBasicMaterial color="red" />
      </mesh>
    </>
  );
};

export default Game;
