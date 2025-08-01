import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

const Player = () => {
  const { camera, gl } = useThree();
  const [subscribe, getState] = useKeyboardControls();
  
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const mouseMovement = useRef({ x: 0, y: 0 });
  const isMouseDown = useRef(false);
  const moveSpeed = 15;
  const mouseSensitivity = 0.02;
  const maxDistance = 40; // Maximum distance from center

  useFrame((state, delta) => {
    const controls = getState();
    const { forward, backward, leftward, rightward } = controls || {};
    
    direction.current.set(0, 0, 0);
    
    // Keyboard movement (horizontal plane)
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
    
    // Mouse movement (vertical)
    if (isMouseDown.current) {
      direction.current.y += mouseMovement.current.y * mouseSensitivity * 50;
      mouseMovement.current.y *= 0.9; // Damping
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
      newPosition.y = Math.max(3, Math.min(25, newPosition.y)); // Keep camera elevated, increased max height
      
      camera.position.copy(newPosition);
    }
    
    // Always look slightly downward for better seagull viewing
    camera.lookAt(0, 5, -20);
  });

  // Mouse controls for vertical movement
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handleMouseDown = (event: MouseEvent) => {
      if (event.button === 0) { // Left mouse button
        isMouseDown.current = true;
        canvas.style.cursor = 'grabbing';
      }
    };
    
    const handleMouseUp = (event: MouseEvent) => {
      if (event.button === 0) {
        isMouseDown.current = false;
        canvas.style.cursor = 'crosshair';
      }
    };
    
    const handleMouseMove = (event: MouseEvent) => {
      if (isMouseDown.current) {
        mouseMovement.current.x = event.movementX;
        mouseMovement.current.y = -event.movementY; // Invert Y for intuitive up/down
      }
    };
    
    // Add event listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    
    // Set initial cursor
    canvas.style.cursor = 'crosshair';
    
    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [gl]);

  // Log controls on component mount
  useEffect(() => {
    console.log("Player controls initialized");
    console.log("Controls: WASD or Arrow Keys to move horizontally");
    console.log("Hold left mouse button and drag to move up/down");
    console.log("Space to shoot");
  }, []);

  return null; // This component only controls the camera
};

export default Player;