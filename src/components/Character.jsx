import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import * as THREE from 'three';
import { TILE_TYPES } from '../utils/gameConstants';

// Character models for each structure type
const CHARACTER_MODELS = {
  [TILE_TYPES.HOUSE]: '/src/assets/models/characters/medieval/barbarian.glb',
  [TILE_TYPES.VILLAGE]: '/src/assets/models/characters/medieval/rogue-houded.glb',
  [TILE_TYPES.CITY]: '/src/assets/models/characters/medieval/mage.glb',
  [TILE_TYPES.CASTLE]: '/src/assets/models/characters/medieval/knight.glb',
  [TILE_TYPES.EMPIRE]: '/src/assets/models/characters/bananacat.glb'
};

// Preload all character models
Object.values(CHARACTER_MODELS).forEach(path => useGLTF.preload(path));

const Character = ({ position, rotation, id, structureType, isFalling }) => {
  const group = useRef();
  const fallGroup = useRef();
  const modelPath = CHARACTER_MODELS[structureType] || CHARACTER_MODELS[TILE_TYPES.HOUSE];
  const { scene, animations } = useGLTF(modelPath);

  // Clone scene properly with skeleton
  const clonedScene = useMemo(() => {
    const cloned = SkeletonUtils.clone(scene);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene, id]); // Include id to force new clone per character

  const { actions } = useAnimations(animations, group);

  // Play walk or idle animation based on falling state
  useEffect(() => {
    if (!actions) return;

    // Stop all animations first
    Object.values(actions).forEach(action => {
      if (action) action.stop();
    });

    // Choose animation based on falling state
    let animationName;
    if (isFalling) {
      // Use idle when falling/stopped
      animationName = structureType === TILE_TYPES.EMPIRE ? 'bananaBones|idle' : 'Idle';
    } else {
      // Use walking when moving
      animationName = structureType === TILE_TYPES.EMPIRE ? 'bananaBones|walk' : 'Walking_B';
    }

    if (actions[animationName]) {
      const action = actions[animationName];
      action.reset();
      action.setLoop(THREE.LoopRepeat);
      action.play();
    }
  }, [actions, structureType, isFalling]);

  // Adjust scale for bananacat (bigger for visibility)
  const scale = structureType === TILE_TYPES.EMPIRE ? 0.225 : 0.125;

  // Handle falling animation
  useFrame(() => {
    if (isFalling && fallGroup.current) {
      fallGroup.current.position.y -= 0.2;
      fallGroup.current.rotation.x += 0.1;
      fallGroup.current.rotation.z += 0.05;
    }
  });

  // Reset position when not falling
  useEffect(() => {
    if (fallGroup.current && !isFalling) {
      fallGroup.current.position.y = 0;
      fallGroup.current.rotation.x = 0;
      fallGroup.current.rotation.z = 0;
    }
  }, [isFalling]);

  return (
    <group ref={fallGroup} position={position} rotation={[0, rotation, 0]}>
      <group ref={group}>
        <primitive
          object={clonedScene}
          scale={scale}
        />
      </group>
    </group>
  );
};

export default Character;
