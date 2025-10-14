import React, { useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Character from './Character';
import { hexToWorldPosition, getHexNeighbors, hexKey } from '../utils/hexUtils';
import { calculateRoadNetwork } from '../utils/roadUtils';
import { TILE_TYPES } from '../utils/gameConstants';

// Helper to convert direction index to rotation (in radians)
const directionToRotation = (direction) => {
  // Direction: 0=West, 1=NW, 2=NE, 3=East, 4=SE, 5=SW
  // Add 180° (π) to face forward instead of backward
  const angles = [
    Math.PI / 2 + Math.PI,        // 0: West
    Math.PI * 5/6 + Math.PI,      // 1: NW
    Math.PI / 6 + Math.PI,        // 2: NE
    -Math.PI / 2 + Math.PI,       // 3: East
    -Math.PI * 5/6 + Math.PI,     // 4: SE
    Math.PI * 7/6 + Math.PI       // 5: SW
  ];
  return angles[direction] || 0;
};

const CharacterManager = ({ tiles, fallingTiles, isResetting }) => {
  const [characters, setCharacters] = useState([]);
  const roadNetworkRef = useRef(new Map());
  const spawnTimesRef = useRef(new Map()); // Track when each tile was placed
  const isFalling = fallingTiles.length > 0 || isResetting;

  // Initialize characters when tiles change
  useEffect(() => {
    if (!tiles || tiles.size === 0) {
      setCharacters([]);
      spawnTimesRef.current.clear();
      return;
    }

    // Clean up spawn times for tiles that no longer exist
    const currentTileKeys = new Set(Array.from(tiles.keys()));
    const spawnTimeKeys = Array.from(spawnTimesRef.current.keys());
    spawnTimeKeys.forEach(key => {
      if (!currentTileKeys.has(key)) {
        spawnTimesRef.current.delete(key);
      }
    });

    // Calculate road network
    const roadNetwork = calculateRoadNetwork(tiles);
    roadNetworkRef.current = roadNetwork;

    const structureTypes = [
      TILE_TYPES.HOUSE,
      TILE_TYPES.VILLAGE,
      TILE_TYPES.CITY,
      TILE_TYPES.CASTLE,
      TILE_TYPES.EMPIRE
    ];

    const currentTime = Date.now();
    let needsDelayedUpdate = false;
    let hasExistingTiles = false;

    // Check if this is first initialization (loaded game with existing tiles)
    const isFirstInit = spawnTimesRef.current.size === 0;

    // Track spawn time for new tiles and check if any need delayed spawn
    tiles.forEach((tile, key) => {
      if (!structureTypes.includes(tile.type)) return;

      if (!spawnTimesRef.current.has(key)) {
        if (isFirstInit) {
          // First time running - these are loaded tiles, spawn them immediately
          spawnTimesRef.current.set(key, currentTime - 2000);
          hasExistingTiles = true;
        } else {
          // New tile being placed - delay spawn
          spawnTimesRef.current.set(key, currentTime);
          needsDelayedUpdate = true;
        }
      }
    });

    // Function to update characters (add new ones without resetting existing)
    const updateCharacters = () => {
      setCharacters(prevCharacters => {
        // Filter out characters whose tiles no longer exist
        const validCharacters = prevCharacters.filter(char => tiles.has(char.id));
        const existingCharacterKeys = new Set(validCharacters.map(c => c.id));
        const newCharacters = [...validCharacters];
        const currentTime = Date.now();

        tiles.forEach((tile, key) => {
          // Only spawn characters for structures
          if (!structureTypes.includes(tile.type)) return;

          // Skip if character already exists
          if (existingCharacterKeys.has(key)) return;

          // Check if character should be visible yet (1s delay)
          const spawnTime = spawnTimesRef.current.get(key);
          if (!spawnTime || currentTime - spawnTime < 1000) {
            return; // Don't create character yet
          }

          // Get available directions from road network
          const connections = roadNetwork.get(key);
          if (!connections || connections.size === 0) return;

          // Pick a random initial direction
          const availableDirections = Array.from(connections);
          const initialDirection = availableDirections[Math.floor(Math.random() * availableDirections.length)];

          // Random speed between 0.004 and 0.009 (more variation)
          const randomSpeed = 0.004 + Math.random() * 0.005;

          newCharacters.push({
            id: key, // Use tile key as character ID
            homeKey: key, // Building this character belongs to
            structureType: tile.type, // Store structure type for character model
            currentHex: tile.hex,
            currentKey: key,
            targetHex: null,
            targetKey: null,
            direction: initialDirection,
            previousDirection: null, // Track where we came from
            progress: 0, // 0 to 1, progress along current path
            speed: randomSpeed // Random movement speed
          });
        });

        return newCharacters;
      });
    };

    // Initial update (will create characters for existing tiles immediately)
    updateCharacters();

    // Setup timers for delayed spawns
    const timers = [];

    // If new tiles were added, set timer to update after 1s
    if (needsDelayedUpdate) {
      timers.push(setTimeout(() => {
        updateCharacters();
      }, 1000));
    }

    // If this was a load with existing tiles, update again to ensure all appear
    if (hasExistingTiles) {
      timers.push(setTimeout(() => {
        updateCharacters();
      }, 100));
    }

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [tiles]);

  // Update character positions
  useFrame(() => {
    // Don't update character movement if falling
    if (isFalling) return;

    setCharacters(prevCharacters => {
      return prevCharacters.map(char => {
        const roadNetwork = roadNetworkRef.current;

        // Get current tile connections
        const connections = roadNetwork.get(char.currentKey);
        if (!connections || connections.size === 0) {
          return char; // No roads, don't move
        }

        // If no target, pick one
        if (!char.targetHex) {
          // Get available directions
          let availableDirections = Array.from(connections);
          if (availableDirections.length === 0) return char;

          // Filter out opposite direction (avoid U-turns) unless it's the only option (dead end)
          if (char.previousDirection !== null && availableDirections.length > 1) {
            const oppositeDirection = (char.previousDirection + 3) % 6;
            availableDirections = availableDirections.filter(dir => dir !== oppositeDirection);

            // If filtering removed all options, allow the opposite direction (shouldn't happen)
            if (availableDirections.length === 0) {
              availableDirections = Array.from(connections);
            }
          }

          // Pick random direction from filtered options
          const randomDirection = availableDirections[Math.floor(Math.random() * availableDirections.length)];

          // Get neighbor in that direction
          const neighbors = getHexNeighbors(char.currentHex);

          // Convert model direction back to code direction
          // Model: 0=West, 1=NW, 2=NE, 3=East, 4=SE, 5=SW
          // Code: 0=East, 1=NE, 2=NW, 3=West, 4=SW, 5=SE
          const modelToCodeDirection = (modelDir) => (9 - modelDir) % 6;
          const codeDirection = modelToCodeDirection(randomDirection);

          const targetHex = neighbors[codeDirection];
          if (!targetHex) return char;

          return {
            ...char,
            targetHex,
            targetKey: hexKey(targetHex),
            direction: randomDirection,
            previousDirection: randomDirection,
            progress: 0
          };
        }

        // Move towards target
        const newProgress = char.progress + char.speed;

        if (newProgress >= 1) {
          // Reached target, make it the new current position
          // Keep previousDirection so we don't immediately turn around
          return {
            ...char,
            currentHex: char.targetHex,
            currentKey: char.targetKey,
            targetHex: null,
            targetKey: null,
            progress: 0
            // previousDirection and direction stay the same
          };
        }

        return {
          ...char,
          progress: newProgress
        };
      });
    });
  });

  return (
    <>
      {characters.map(char => {
        // Calculate interpolated position
        const currentPos = hexToWorldPosition(char.currentHex, 1.0);
        let position = [currentPos.x, 0.75, currentPos.z]; // Higher above ground
        let rotation = 0;

        if (char.targetHex) {
          const targetPos = hexToWorldPosition(char.targetHex, 1.0);

          // Calculate rotation based on direction of movement
          const dx = targetPos.x - currentPos.x;
          const dz = targetPos.z - currentPos.z;
          rotation = Math.atan2(dx, dz);

          // Interpolate position if moving
          if (char.progress > 0) {
            position = [
              currentPos.x + dx * char.progress,
              0.75,
              currentPos.z + dz * char.progress
            ];
          }
        } else {
          // No target yet, use stored direction
          rotation = directionToRotation(char.direction);
        }

        // Check if this character's tile is falling
        const isCharacterFalling = fallingTiles.includes(char.currentKey) || isResetting;

        return (
          <Character
            key={char.id}
            id={char.id}
            structureType={char.structureType}
            position={position}
            rotation={rotation}
            isFalling={isCharacterFalling}
          />
        );
      })}
    </>
  );
};

export default CharacterManager;
