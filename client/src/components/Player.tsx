import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

const Player = () => {
  const { camera } = useThree();
  const [subscribe, getState] = useKeyboardControls();
  
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const moveSpeed = 15;
  const maxDistance = 40; // Maximum distance from center

  useFrame((state, delta) => {
    const controls = getState();
    const { forward, backward, leftward, rightward } = controls || {};
    
    direction.current.set(0, 0, 0);
    
    if (forward) {
      direction.current.z -= 1;
      console.log("Moving forward");
    }
    if (backward) {
      direction.current.z += 1;
      console.log("Moving backward");
    }
    if (leftward) {
      direction.current.x -= 1;
      console.log("Moving left");
    }
    if (rightward) {
      direction.current.x += 1;
      console.log("Moving right");
    }
    
    // Normalize and apply movement
    if (direction.current.length() > 0) {
      direction.current.normalize();
      velocity.current.copy(direction.current).multiplyScalar(moveSpeed * delta);
      
      // Calculate new position
      const newPosition = camera.position.clone().add(velocity.current);
      
      // Constrain movement within bounds
      newPosition.x = Math.max(-maxDistance, Math.min(maxDistance, newPosition.x));
      newPosition.z = Math.max(-5, Math.min(30, newPosition.z));
      newPosition.y = Math.max(3, Math.min(20, newPosition.y)); // Keep camera elevated
      
      camera.position.copy(newPosition);
    }
    
    // Always look slightly downward for better seagull viewing
    camera.lookAt(0, 5, -20);
  });

  // Log controls on component mount
  useEffect(() => {
    console.log("Player controls initialized");
    console.log("Controls: WASD or Arrow Keys to move, Space to shoot, R to reload");
  }, []);

  return null; // This component only controls the camera
};

export default Player;