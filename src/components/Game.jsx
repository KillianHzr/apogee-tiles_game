import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef as useThreeRef } from 'react';
import * as THREE from 'three';
import HexGrid from './HexGrid';
import CharacterManager from './CharacterManager';
import ResourceDisplay from './ResourceDisplay';
import TileCards from './TileCards';
import StartScreen from './StartScreen';
import TutorialDialog from './TutorialDialog';
import { TILE_TYPES, RESOURCE_TYPES, PRODUCTION_INTERVAL, MAX_TILES_PER_TYPE, TILE_COLORS } from '../utils/gameConstants';
import { RESOURCE_ICONS, TILE_ICONS, SvgIcon } from '../assets/icons/index.jsx';
import dayIcon from '../assets/icons/day.svg?url';
import nightIcon from '../assets/icons/night.svg?url';

// Create a ref to pass the selected tile type to the parent
let selectedTileTypeRef = null;
import { hexKey } from '../utils/hexUtils';

// Theme configurations
const THEMES = {
  jour: {
    name: 'Day',
    center: '#4a6fa5',
    edges: '#59a8bf'
  },
  nuit: {
    name: 'Night',
    center: '#2c3e50',
    edges: '#0f0f23'
  }
};

// localStorage keys
const SAVE_KEY = 'tiles-game-save';

// Game save/load functions
const saveGameState = (resources, tiles, tileCounts, selectedTileType, gameStats) => {
  const gameState = {
    resources,
    tiles: Array.from(tiles.entries()), // Convert Map to array for serialization
    tileCounts,
    selectedTileType,
    gameStats,
    timestamp: Date.now()
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
};

const loadGameState = () => {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return null;

    const gameState = JSON.parse(saved);
    // Convert tiles array back to Map
    gameState.tiles = new Map(gameState.tiles);
    return gameState;
  } catch (error) {
    console.error('Failed to load game state:', error);
    return null;
  }
};

const clearGameState = () => {
  localStorage.removeItem(SAVE_KEY);
};

// Custom camera controller that prevents going below ground level
const CameraController = ({ autoRotate = false }) => {
  const controlsRef = useThreeRef();
  const keysPressed = useRef({});

  // Track keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame(() => {
    if (controlsRef.current) {
      const keys = keysPressed.current;
      const camera = controlsRef.current.object;
      const target = controlsRef.current.target;

      // Horizontal rotation with S and D (yaw - around target)
      const rotationSpeed = 0.02;
      if (keys['s']) {
        // Rotate left
        const offset = camera.position.clone().sub(target);
        const angle = rotationSpeed;
        const newX = offset.x * Math.cos(angle) - offset.z * Math.sin(angle);
        const newZ = offset.x * Math.sin(angle) + offset.z * Math.cos(angle);
        camera.position.set(target.x + newX, camera.position.y, target.z + newZ);
      }
      if (keys['d']) {
        // Rotate right
        const offset = camera.position.clone().sub(target);
        const angle = -rotationSpeed;
        const newX = offset.x * Math.cos(angle) - offset.z * Math.sin(angle);
        const newZ = offset.x * Math.sin(angle) + offset.z * Math.cos(angle);
        camera.position.set(target.x + newX, camera.position.y, target.z + newZ);
      }

      // Vertical rotation with W and X (pitch - up and down)
      if (keys['w']) {
        // Rotate up
        const offset = camera.position.clone().sub(target);
        const currentRadius = offset.length();
        const currentPolarAngle = Math.acos(offset.y / currentRadius);
        const currentAzimuthAngle = Math.atan2(offset.z, offset.x);

        const newPolarAngle = Math.max(0.3, currentPolarAngle - rotationSpeed);

        const newY = currentRadius * Math.cos(newPolarAngle);
        const horizontalRadius = currentRadius * Math.sin(newPolarAngle);
        const newX = horizontalRadius * Math.cos(currentAzimuthAngle);
        const newZ = horizontalRadius * Math.sin(currentAzimuthAngle);

        camera.position.set(target.x + newX, target.y + newY, target.z + newZ);
      }
      if (keys['x']) {
        // Rotate down
        const offset = camera.position.clone().sub(target);
        const currentRadius = offset.length();
        const currentPolarAngle = Math.acos(offset.y / currentRadius);
        const currentAzimuthAngle = Math.atan2(offset.z, offset.x);

        const newPolarAngle = Math.min(Math.PI / 2.2, currentPolarAngle + rotationSpeed);

        const newY = currentRadius * Math.cos(newPolarAngle);
        const horizontalRadius = currentRadius * Math.sin(newPolarAngle);
        const newX = horizontalRadius * Math.cos(currentAzimuthAngle);
        const newZ = horizontalRadius * Math.sin(currentAzimuthAngle);

        camera.position.set(target.x + newX, target.y + newY, target.z + newZ);
      }

      // Pan movement with arrows only
      const panSpeed = 0.2;
      const forward = new THREE.Vector3();
      const right = new THREE.Vector3();

      // Calculate forward and right vectors (relative to camera)
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

      // Forward/Backward
      if (keys['arrowup']) {
        target.add(forward.clone().multiplyScalar(panSpeed));
        camera.position.add(forward.clone().multiplyScalar(panSpeed));
      }
      if (keys['arrowdown']) {
        target.add(forward.clone().multiplyScalar(-panSpeed));
        camera.position.add(forward.clone().multiplyScalar(-panSpeed));
      }

      // Left/Right (inversé)
      if (keys['arrowleft']) {
        target.add(right.clone().multiplyScalar(-panSpeed));
        camera.position.add(right.clone().multiplyScalar(-panSpeed));
      }
      if (keys['arrowright']) {
        target.add(right.clone().multiplyScalar(panSpeed));
        camera.position.add(right.clone().multiplyScalar(panSpeed));
      }

      // Zoom with R (zoom in) and F (zoom out)
      const zoomSpeed = 0.5;
      if (keys['r']) {
        const direction = target.clone().sub(camera.position).normalize();
        camera.position.add(direction.multiplyScalar(zoomSpeed));
      }
      if (keys['f']) {
        const direction = target.clone().sub(camera.position).normalize();
        camera.position.add(direction.multiplyScalar(-zoomSpeed));
      }

      // Ensure camera Y position is never below 0 (ground level)
      if (controlsRef.current.object.position.y < 0.5) {
        controlsRef.current.object.position.y = 0.5;
      }

      // Ensure target Y position is never below 0
      if (controlsRef.current.target.y < 0) {
        controlsRef.current.target.y = 0;
      }

      // Clamp target within radius
      const targetDistance = Math.sqrt(target.x * target.x + target.z * target.z);
      if (targetDistance > 15) {
        const scale = 15 / targetDistance;
        target.x *= scale;
        target.z *= scale;
      }

      // Clamp zoom distance
      const distance = camera.position.distanceTo(target);
      if (distance < 5) {
        const direction = camera.position.clone().sub(target).normalize();
        camera.position.copy(target).add(direction.multiplyScalar(5));
      } else if (distance > 50) {
        const direction = camera.position.clone().sub(target).normalize();
        camera.position.copy(target).add(direction.multiplyScalar(50));
      }

      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={50}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={0.3}
      maxTargetRadius={15}
      target={[0, 0, 0]}
      touches={{
        ONE: 0, // Touch rotate
        TWO: 2  // Touch zoom/pan
      }}
      mouseButtons={{
        LEFT: 0,   // Mouse rotate
        MIDDLE: 1, // Mouse zoom
        RIGHT: 2   // Mouse pan
      }}
      enableDamping={true}
      dampingFactor={0.05}
      autoRotate={autoRotate}
      autoRotateSpeed={0.5}
    />
  );
};

const Game = () => {
  // Load saved game state or use defaults
  const savedState = loadGameState();

  const [resources, setResources] = useState(() => {
    if (savedState) {
      return savedState.resources;
    }
    return {
      [RESOURCE_TYPES.WOOD]: 0,
      [RESOURCE_TYPES.STONE]: 0,
      [RESOURCE_TYPES.METAL]: 0,
      [RESOURCE_TYPES.GOLD]: 0
    };
  });

  const [tiles, setTiles] = useState(() => {
    if (savedState) {
      return savedState.tiles;
    }
    // Start with one Wood Producer at center
    const initialTiles = new Map();
    initialTiles.set(hexKey({ q: 0, r: 0 }), {
      type: TILE_TYPES.WOOD_PRODUCER,
      hex: { q: 0, r: 0 }
    });
    return initialTiles;
  });

  const [tileCounts, setTileCounts] = useState(() => {
    // Ensure all tile types are present even when loading saved state
    const counts = {};
    Object.values(TILE_TYPES).forEach(type => {
      counts[type] = 0;
    });
    counts[TILE_TYPES.WOOD_PRODUCER] = 1; // Starting tile

    if (savedState && savedState.tileCounts) {
      // Merge saved counts with default counts to ensure all types are present
      Object.keys(savedState.tileCounts).forEach(type => {
        if (counts.hasOwnProperty(type)) {
          counts[type] = savedState.tileCounts[type];
        }
      });
    }

    return counts;
  });

  const [selectedTileType, setSelectedTileType] = useState(() => {
    if (savedState) {
      return savedState.selectedTileType;
    }
    return null;
  });

  // Update CSS variable when selectedTileType changes
  React.useEffect(() => {
    document.documentElement.style.setProperty('--selected-tile-color', selectedTileType ? TILE_COLORS[selectedTileType] : '#282c34');
  }, [selectedTileType]);
  const [hoveredHex, setHoveredHex] = useState(null);
  const [gameState, setGameState] = useState('start'); // 'start', 'tutorial', 'playing', 'victory', 'ending', 'ended'
  const [showTutorial, setShowTutorial] = useState(false);
  const [isWelcomeBack, setIsWelcomeBack] = useState(false);
  const [fallingTiles, setFallingTiles] = useState([]);
  const [notification, setNotification] = useState(null);
  const resourceDisplayRef = useRef(null);
  const [isResetting, setIsResetting] = useState(false);
  const [cheatMode, setCheatMode] = useState(false);
  const [allStructuresUnlocked, setAllStructuresUnlocked] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [fps, setFps] = useState(0);
  const [optimizeMode, setOptimizeMode] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(() => {
    // Detect user's system theme preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'nuit';
    }
    return 'jour';
  });

  // Game statistics
  const [gameStats, setGameStats] = useState(() => {
    if (savedState && savedState.gameStats) {
      return savedState.gameStats;
    }
    return {
      totalResourcesGenerated: {
        [RESOURCE_TYPES.WOOD]: 0,
        [RESOURCE_TYPES.STONE]: 0,
        [RESOURCE_TYPES.METAL]: 0,
        [RESOURCE_TYPES.GOLD]: 0
      },
      totalTilesPlaced: 0,
      gameStartTime: Date.now(),
      gameDuration: 0
    };
  });

  const productionTimerRef = useRef();

  // Calculate base resources per second (without bonuses)
  const baseResourcesPerSecond = {
    [RESOURCE_TYPES.WOOD]: 0,
    [RESOURCE_TYPES.STONE]: 0,
    [RESOURCE_TYPES.METAL]: 0,
    [RESOURCE_TYPES.GOLD]: 0
  };

  let parcCount = 0;
  let quarryCount = 0;
  let foundryCount = 0;

  tiles.forEach(tile => {
    switch (tile.type) {
      case TILE_TYPES.WOOD_PRODUCER:
        baseResourcesPerSecond[RESOURCE_TYPES.WOOD] += 1;
        break;
      case TILE_TYPES.STONE_PRODUCER:
        baseResourcesPerSecond[RESOURCE_TYPES.STONE] += 1;
        break;
      case TILE_TYPES.METAL_PRODUCER:
        baseResourcesPerSecond[RESOURCE_TYPES.METAL] += 1;
        break;
      case TILE_TYPES.GOLD_PRODUCER:
        baseResourcesPerSecond[RESOURCE_TYPES.GOLD] += 1;
        break;
      case TILE_TYPES.PARK:
        parcCount += 1;
        break;
      case TILE_TYPES.QUARRY:
        quarryCount += 1;
        break;
      case TILE_TYPES.FOUNDRY:
        foundryCount += 1;
        break;
    }
  });

  // Calculate resources per second with parc bonuses
  const woodBonusPercent = parcCount * 5; // 5% per wood parc
  const stoneBonusPercent = quarryCount * 5; // 5% per quarry
  const metalBonusPercent = foundryCount * 5; // 5% per foundry

  const woodBonus = Math.floor(baseResourcesPerSecond[RESOURCE_TYPES.WOOD] * woodBonusPercent / 100);
  const stoneBonus = Math.floor(baseResourcesPerSecond[RESOURCE_TYPES.STONE] * stoneBonusPercent / 100);
  const metalBonus = Math.floor(baseResourcesPerSecond[RESOURCE_TYPES.METAL] * metalBonusPercent / 100);

  const resourcesPerSecond = {
    ...baseResourcesPerSecond,
    [RESOURCE_TYPES.WOOD]: baseResourcesPerSecond[RESOURCE_TYPES.WOOD] + woodBonus,
    [RESOURCE_TYPES.STONE]: baseResourcesPerSecond[RESOURCE_TYPES.STONE] + stoneBonus,
    [RESOURCE_TYPES.METAL]: baseResourcesPerSecond[RESOURCE_TYPES.METAL] + metalBonus
  };

  // Production tick every second - only when playing
  useEffect(() => {
    if (gameState !== 'playing') {
      // Stop production if not in playing state
      if (productionTimerRef.current) {
        clearInterval(productionTimerRef.current);
        productionTimerRef.current = null;
      }
      return;
    }

    const startProduction = () => {
      productionTimerRef.current = setInterval(() => {
        setResources(prevResources => {
          const newResources = { ...prevResources };

          // Add production based on calculated rates (including bonuses)
          const woodGenerated = resourcesPerSecond[RESOURCE_TYPES.WOOD];
          const stoneGenerated = resourcesPerSecond[RESOURCE_TYPES.STONE];
          const metalGenerated = resourcesPerSecond[RESOURCE_TYPES.METAL];
          const goldGenerated = resourcesPerSecond[RESOURCE_TYPES.GOLD];

          newResources[RESOURCE_TYPES.WOOD] += woodGenerated;
          newResources[RESOURCE_TYPES.STONE] += stoneGenerated;
          newResources[RESOURCE_TYPES.METAL] += metalGenerated;
          newResources[RESOURCE_TYPES.GOLD] += goldGenerated;

          // Update statistics
          setGameStats(prevStats => ({
            ...prevStats,
            totalResourcesGenerated: {
              [RESOURCE_TYPES.WOOD]: prevStats.totalResourcesGenerated[RESOURCE_TYPES.WOOD] + woodGenerated,
              [RESOURCE_TYPES.STONE]: prevStats.totalResourcesGenerated[RESOURCE_TYPES.STONE] + stoneGenerated,
              [RESOURCE_TYPES.METAL]: prevStats.totalResourcesGenerated[RESOURCE_TYPES.METAL] + metalGenerated,
              [RESOURCE_TYPES.GOLD]: prevStats.totalResourcesGenerated[RESOURCE_TYPES.GOLD] + goldGenerated
            }
          }));

          return newResources;
        });
      }, PRODUCTION_INTERVAL);
    };

    startProduction();

    return () => {
      if (productionTimerRef.current) {
        clearInterval(productionTimerRef.current);
      }
    };
  }, [tiles, gameState]);

  // State for victory popup visibility
  const [showVictoryPopup, setShowVictoryPopup] = useState(false);

  // Check for victory condition when Empire is placed
  useEffect(() => {
    if (tileCounts[TILE_TYPES.EMPIRE] > 0 && gameState === 'playing') {
      setGameState('victory');
      setShowVictoryPopup(true);

      // Update final stats - count actual tiles placed on terrain, not purchased tiles
      setGameStats(prevStats => ({
        ...prevStats,
        gameDuration: Date.now() - prevStats.gameStartTime,
        totalTilesPlaced: tiles.size // Count actual tiles on the terrain
      }));

      // Clear saved game state when victory is achieved
      clearGameState();

      // Hide popup after 3 seconds
      setTimeout(() => {
        setShowVictoryPopup(false);
      }, 3000);
    }
  }, [tileCounts, gameState]);

  // Manual trigger for falling animation
  const triggerFallingAnimation = () => {
    setGameState('ending');
    startFallingAnimation();
  };

  // Check for cheat mode
  useEffect(() => {
    const hasCheatHash = window.location.hash === '#obemortel';
    setCheatMode(hasCheatHash);
  }, []);

  // FPS counter
  useEffect(() => {
    let lastTime = performance.now();
    let frames = 0;
    let fpsTimer = null;

    const updateFps = () => {
      const currentTime = performance.now();
      frames++;

      if (currentTime >= lastTime + 1000) {
        setFps(Math.round((frames * 1000) / (currentTime - lastTime)));
        frames = 0;
        lastTime = currentTime;
      }

      fpsTimer = requestAnimationFrame(updateFps);
    };

    fpsTimer = requestAnimationFrame(updateFps);

    return () => {
      if (fpsTimer) {
        cancelAnimationFrame(fpsTimer);
      }
    };
  }, []);

  // Auto-save game state when it changes (but not during victory/reset states)
  useEffect(() => {
    if (gameState === 'playing') {
      saveGameState(resources, tiles, tileCounts, selectedTileType, gameStats);
    }
  }, [resources, tiles, tileCounts, selectedTileType, gameStats, gameState]);

  const startFallingAnimation = () => {
    const tileEntries = Array.from(tiles.entries());
    const shuffledTiles = [...tileEntries].sort(() => Math.random() - 0.5);

    let delay = 0;
    let currentIndex = 0;
    let tilesInCurrentWave = 1; // Start with 1 tile
    let tilesProcessedInWave = 0;

    shuffledTiles.forEach(([key, tile], index) => {
      setTimeout(() => {
        setFallingTiles(prev => [...prev, key]);
      }, delay);

      tilesProcessedInWave++;

      // If we've processed all tiles in current wave
      if (tilesProcessedInWave >= tilesInCurrentWave) {
        // Move to next wave - increase by 1, add delay
        delay += 600; // Wave delay
        tilesInCurrentWave += 1; // Next wave has 1 more tile
        tilesProcessedInWave = 0;
      } else {
        // Within same wave - small delay between tiles
        delay += 100;
      }
    });

    // Show end screen after all tiles have fallen
    setTimeout(() => {
      setGameState('ended');
    }, delay + 2000);
  };

  const startResetAnimation = () => {
    setIsResetting(true);
    const tileEntries = Array.from(tiles.entries());
    const shuffledTiles = [...tileEntries].sort(() => Math.random() - 0.5);

    let delay = 0;
    shuffledTiles.forEach(([key, tile], index) => {
      setTimeout(() => {
        setFallingTiles(prev => [...prev, key]);
      }, delay);
      delay += 100;
    });

    // Reset after all tiles have fallen
    setTimeout(() => {
      resetGameState();
    }, delay + 1000);
  };

  const resetGameState = () => {
    // Clear saved game state
    clearGameState();

    setResources({
      [RESOURCE_TYPES.WOOD]: 0,
      [RESOURCE_TYPES.STONE]: 0,
      [RESOURCE_TYPES.METAL]: 0,
      [RESOURCE_TYPES.GOLD]: 0
    });

    const initialTiles = new Map();
    initialTiles.set(hexKey({ q: 0, r: 0 }), {
      type: TILE_TYPES.WOOD_PRODUCER,
      hex: { q: 0, r: 0 }
    });
    setTiles(initialTiles);

    const counts = {};
    Object.values(TILE_TYPES).forEach(type => {
      counts[type] = 0;
    });
    counts[TILE_TYPES.WOOD_PRODUCER] = 1;
    setTileCounts(counts);

    setSelectedTileType(null);
    setHoveredHex(null);
    setGameState('playing');
    setFallingTiles([]);
    setNotification(null);
    setIsResetting(false);
    setAllStructuresUnlocked(false);

    // Reset statistics
    setGameStats({
      totalResourcesGenerated: {
        [RESOURCE_TYPES.WOOD]: 0,
        [RESOURCE_TYPES.STONE]: 0,
        [RESOURCE_TYPES.METAL]: 0,
        [RESOURCE_TYPES.GOLD]: 0
      },
      totalTilesPlaced: 0,
      gameStartTime: Date.now(),
      gameDuration: 0
    });
  };

  const handleReset = () => {
    if (tiles.size > 1) {
      startResetAnimation();
    } else {
      // Direct reset if only starter tile
      resetGameState();
    }
  };

  // Cheat functions
  const addMegaResources = () => {
    setResources({
      [RESOURCE_TYPES.WOOD]: 99999999,
      [RESOURCE_TYPES.STONE]: 99999999,
      [RESOURCE_TYPES.METAL]: 99999999,
      [RESOURCE_TYPES.GOLD]: 99999999
    });
    showNotification('🎁 Ressources infinies activées!', 'success');
  };

  const triggerVictory = () => {
    setGameState('victory');
    setTimeout(() => {
      setGameState('ending');
      startFallingAnimation();
    }, 2000);
  };

  const skipToEmpire = () => {
    const newTileCounts = {
      [TILE_TYPES.EMPTY]: 0,
      [TILE_TYPES.WOOD_PRODUCER]: 50,
      [TILE_TYPES.STONE_PRODUCER]: 30,
      [TILE_TYPES.METAL_PRODUCER]: 20,
      [TILE_TYPES.GOLD_PRODUCER]: 10,
      [TILE_TYPES.HOUSE]: MAX_TILES_PER_TYPE[TILE_TYPES.HOUSE],
      [TILE_TYPES.VILLAGE]: MAX_TILES_PER_TYPE[TILE_TYPES.VILLAGE],
      [TILE_TYPES.CITY]: MAX_TILES_PER_TYPE[TILE_TYPES.CITY],
      [TILE_TYPES.CASTLE]: MAX_TILES_PER_TYPE[TILE_TYPES.CASTLE],
      [TILE_TYPES.EMPIRE]: 0
    };
    setTileCounts(newTileCounts);
    showNotification('🏰 Prêt pour l\'Empire!', 'success');
  };

  const unlockAllStructures = () => {
    setAllStructuresUnlocked(true);
    showNotification('🏘️ Toutes les structures débloquées! (Plus de requirements)', 'success');
  };

  const showNotification = (message, type = 'error') => {
    setNotification(null); // Clear first to force re-render
    setTimeout(() => {
      setNotification({ message, type });
    }, 10);
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle New Game button
  const handleNewGame = () => {
    // Clear any saved game
    clearGameState();

    // Reset to initial state
    setResources({
      [RESOURCE_TYPES.WOOD]: 0,
      [RESOURCE_TYPES.STONE]: 0,
      [RESOURCE_TYPES.METAL]: 0,
      [RESOURCE_TYPES.GOLD]: 0
    });

    const initialTiles = new Map();
    initialTiles.set(hexKey({ q: 0, r: 0 }), {
      type: TILE_TYPES.WOOD_PRODUCER,
      hex: { q: 0, r: 0 }
    });
    setTiles(initialTiles);

    const counts = {};
    Object.values(TILE_TYPES).forEach(type => {
      counts[type] = 0;
    });
    counts[TILE_TYPES.WOOD_PRODUCER] = 1;
    setTileCounts(counts);

    setSelectedTileType(null);
    setHoveredHex(null);
    setFallingTiles([]);
    setNotification(null);
    setIsResetting(false);
    setAllStructuresUnlocked(false);

    setGameStats({
      totalResourcesGenerated: {
        [RESOURCE_TYPES.WOOD]: 0,
        [RESOURCE_TYPES.STONE]: 0,
        [RESOURCE_TYPES.METAL]: 0,
        [RESOURCE_TYPES.GOLD]: 0
      },
      totalTilesPlaced: 0,
      gameStartTime: Date.now(),
      gameDuration: 0
    });

    // Show tutorial then start playing
    setIsWelcomeBack(false);
    setShowTutorial(true);
    setGameState('tutorial');
  };

  // Handle Load Game button
  const handleLoadGame = () => {
    // Show welcome back tutorial then start playing
    setIsWelcomeBack(true);
    setShowTutorial(true);
    setGameState('tutorial');
  };

  // Check if there's a saved game
  const hasSavedGame = savedState !== null;

  // Handle tutorial completion
  const handleTutorialComplete = () => {
    setShowTutorial(false);
    setGameState('playing');
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      position: 'relative',
      background: selectedTileType ? TILE_COLORS[selectedTileType] : '#282c34',
      border: 'none',
      padding: '8px',
      borderRadius: '20px',
      transition: 'all 0.3s ease-out',
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>
      {/* Start Screen */}
      {gameState === 'start' && (
        <StartScreen
          onNewGame={handleNewGame}
          onLoadGame={handleLoadGame}
          hasSavedGame={hasSavedGame}
        />
      )}

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: `${(resourceDisplayRef.current?.offsetHeight || 50) + 30}px`,
          left: '0',
          right: '0',
          display: 'flex',
          justifyContent: 'center',
          zIndex: 500,
          pointerEvents: 'none'
        }}>
          <div style={{
            background: notification.type === 'error' ? '#ef4444' : '#22c55e',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            animation: 'fadeIn 0.3s ease-out',
            whiteSpace: 'nowrap'
          }}>
            {notification.message}
          </div>
        </div>
      )}

      <div style={{
        width: 'calc(100% - 16px)',
        height: 'calc(100% - 16px)',
        margin: '8px',
        background: 'white',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <Canvas
          camera={{ position: [0, 10, 10], fov: 60 }}
          style={{ background: `radial-gradient(circle, ${THEMES[currentTheme].center} 0%, ${THEMES[currentTheme].edges} 100%)` }}
          shadows
        >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 20, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          shadow-camera-near={0.5}
          shadow-camera-far={50}
        />
        <CameraController autoRotate={gameState === 'tutorial'} />
        <HexGrid
          tiles={tiles}
          setTiles={setTiles}
          tileCounts={tileCounts}
          setTileCounts={setTileCounts}
          resources={resources}
          setResources={setResources}
          selectedTileType={selectedTileType}
          hoveredHex={hoveredHex}
          setHoveredHex={setHoveredHex}
          gameState={gameState}
          fallingTiles={fallingTiles}
          showNotification={showNotification}
          isResetting={isResetting}
          allStructuresUnlocked={allStructuresUnlocked}
          currentTheme={currentTheme}
        />
        {!optimizeMode && (
          <CharacterManager
            tiles={tiles}
            fallingTiles={fallingTiles}
            isResetting={isResetting}
          />
        )}
        </Canvas>
      </div>

      <ResourceDisplay
        ref={resourceDisplayRef}
        resources={resources}
        resourcesPerSecond={resourcesPerSecond}
        baseResourcesPerSecond={baseResourcesPerSecond}
        woodBonusPercent={woodBonusPercent}
        stoneBonusPercent={stoneBonusPercent}
        metalBonusPercent={metalBonusPercent}
      />

      {/* Top Right Controls */}
      <div style={{
        position: 'absolute',
        top: '25px',
        right: '25px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        zIndex: 200
      }}>
        {/* Characters Toggle */}
        <button
          onClick={() => setOptimizeMode(!optimizeMode)}
          style={{
            background: 'rgba(40, 44, 52, 1)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            padding: '8px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            transition: 'all 0.3s ease',
            backdropFilter: 'blur(10px)'
          }}
          title={optimizeMode ? 'Characters disabled - Click to enable' : 'Characters enabled - Click to disable for better performance'}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(60, 64, 72, 1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(40, 44, 52, 1)';
          }}
        >
          {optimizeMode ? (
            // Empty/disabled icon with diagonal line
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
              <path fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M24 20a7 7 0 1 0 0-14a7 7 0 0 0 0 14M12 7.255A6.99 6.99 0 0 0 9 13a7 7 0 0 0 3.392 6M36 7.255A6.99 6.99 0 0 1 39 13a6.99 6.99 0 0 1-3 5.746M12 40v2h24v-2c0-3.727 0-5.591-.609-7.062a8 8 0 0 0-4.33-4.329C29.592 28 27.728 28 24 28s-5.591 0-7.061.609a8 8 0 0 0-4.33 4.33C12 34.409 12 36.273 12 40m32 2v-1.2c0-4.48 0-6.72-.872-8.432a8 8 0 0 0-3.496-3.496M4 42v-1.2c0-4.48 0-6.72.872-8.432a8 8 0 0 1 3.496-3.496"/>
              <line x1="6" y1="6" x2="42" y2="42" stroke="#ffffff" strokeWidth="4" strokeLinecap="round"/>
            </svg>
          ) : (
            // Filled/enabled icon
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
              <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
                <path fill="#ffffff" d="M24 20a7 7 0 1 0 0-14a7 7 0 0 0 0 14"/>
                <path d="M12 7.255A6.99 6.99 0 0 0 9 13a7 7 0 0 0 3.392 6M36 7.255A6.99 6.99 0 0 1 39 13a6.99 6.99 0 0 1-3 5.746"/>
                <path fill="#ffffff" d="M12 40v2h24v-2c0-3.727 0-5.591-.609-7.062a8 8 0 0 0-4.33-4.329C29.592 28 27.728 28 24 28s-5.591 0-7.061.609a8 8 0 0 0-4.33 4.33C12 34.409 12 36.273 12 40"/>
                <path d="M44 42v-1.2c0-4.48 0-6.72-.872-8.432a8 8 0 0 0-3.496-3.496M4 42v-1.2c0-4.48 0-6.72.872-8.432a8 8 0 0 1 3.496-3.496"/>
              </g>
            </svg>
          )}
        </button>

        {/* Reset Button */}
        <button
          onClick={tiles.size > 1 ? () => setShowResetConfirm(true) : undefined}
          disabled={tiles.size <= 1}
          style={{
            background: 'rgba(40, 44, 52, 1)',
            color: tiles.size > 1 ? 'white' : '#666666',
            border: `1px solid ${tiles.size > 1 ? 'rgba(255, 255, 255, 0.3)' : '#444444'}`,
            padding: '8px 12px',
            borderRadius: '8px',
            cursor: tiles.size > 1 ? 'pointer' : 'not-allowed',
            fontWeight: 'bold',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            backdropFilter: 'blur(10px)',
            width: 'fit-content',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: tiles.size > 1 ? 1 : 0.5
          }}
          onMouseEnter={(e) => {
            if (tiles.size > 1) {
              e.target.style.background = '#ff4444';
              e.target.style.border = '1px solid #ff4444';
            }
          }}
          onMouseLeave={(e) => {
            if (tiles.size > 1) {
              e.target.style.background = 'rgba(40, 44, 52, 1)';
              e.target.style.border = '1px solid rgba(255, 255, 255, 0.3)';
            }
          }}
        >
          Reset
        </button>

        {/* Day/Night Theme Switch */}
        <button
          onClick={() => setCurrentTheme(currentTheme === 'jour' ? 'nuit' : 'jour')}
          style={{
            background: 'rgba(40, 44, 52, 1)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            padding: '8px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            transition: 'all 0.3s ease',
            backdropFilter: 'blur(10px)'
          }}
          title={currentTheme === 'jour' ? 'Switch to night mode' : 'Switch to day mode'}
        >
          <img
            src={currentTheme === 'jour' ? dayIcon : nightIcon}
            alt={currentTheme === 'jour' ? 'Day' : 'Night'}
            style={{
              width: '20px',
              height: '20px',
              filter: 'brightness(0) saturate(100%) invert(1)'
            }}
          />
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{
            background: 'rgba(40, 44, 52, 1)',
            color: 'white',
            padding: '30px',
            borderRadius: '15px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '24px',
              marginBottom: '15px',
              fontFamily: 'Alpino Black, Calder LC, sans-serif',
              textTransform: 'uppercase'
            }}>
              Confirm
            </div>
            <div style={{
              fontSize: '16px',
              marginBottom: '25px',
              color: '#cccccc',
              lineHeight: '1.4'
            }}>
              Are you sure you want to restart? All your tiles and resources will be lost.
            </div>
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => setShowResetConfirm(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  handleReset();
                }}
                style={{
                  background: '#ff4444',
                  color: 'white',
                  border: '1px solid #ff4444',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#cc3333';
                  e.target.style.border = '1px solid #cc3333';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#ff4444';
                  e.target.style.border = '1px solid #ff4444';
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tutorial Dialog */}
      {showTutorial && gameState === 'tutorial' && (
        <TutorialDialog onComplete={handleTutorialComplete} isWelcomeBack={isWelcomeBack} />
      )}

      {gameState !== 'ending' && gameState !== 'ended' && gameState !== 'victory' && gameState !== 'tutorial' && !isResetting && (
        <TileCards
          selectedTileType={selectedTileType}
          setSelectedTileType={setSelectedTileType}
          tileCounts={tileCounts}
          resources={resources}
          allStructuresUnlocked={allStructuresUnlocked}
        />
      )}

      {/* Cheat Menu */}
      {cheatMode && (
        <div style={{
          position: 'absolute',
          bottom: '10px',
          right: '10px',
          background: 'rgba(0, 0, 0, 0.9)',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 1000,
          border: '2px solid #FFD166'
        }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', textAlign: 'center' }}>
            🎮 CHEAT MENU
          </div>
          <button
            onClick={addMegaResources}
            style={{
              background: '#22c55e',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            💰 Mega Resources
          </button>
          <button
            onClick={unlockAllStructures}
            style={{
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            🏘️ Unlock All Structures
          </button>
          <button
            onClick={skipToEmpire}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            🏰 Skip to Empire Ready
          </button>
          <button
            onClick={triggerVictory}
            style={{
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            🎉 Trigger Victory
          </button>
          <button
            onClick={startResetAnimation}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            💥 Animated Reset
          </button>
        </div>
      )}


      {/* Victory Popup (disappears after 3s) */}
      {gameState === 'victory' && showVictoryPopup && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(40, 44, 52, 1)',
          color: 'white',
          padding: '20px 30px',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          zIndex: 10000,
          textAlign: 'center',
          maxWidth: '90vw'
        }}>
          <h2 style={{
            fontSize: 'clamp(1.5rem, 5vw, 2rem)',
            fontWeight: 'bold',
            margin: '0 0 10px 0',
            fontFamily: 'Alpino Black, Calder LC, sans-serif',
            textTransform: 'uppercase'
          }}>
            EMPIRE ACHIEVED!
          </h2>
          <p style={{
            fontSize: 'clamp(1rem, 3vw, 1.2rem)',
            margin: '0'
          }}>
            You have conquered the hexagonal world!
          </p>
        </div>
      )}

      {/* Watch the Fall Button - replaces tile cards */}
      {gameState === 'victory' && !showVictoryPopup && (
        <div style={{
          position: 'absolute',
          bottom: '50px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 200
        }}>
          <button
            onClick={triggerFallingAnimation}
            style={{
              background: 'rgba(40, 44, 52, 1)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '8px',
              padding: '12px 20px',
              fontSize: 'clamp(14px, 3vw, 18px)',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#ef4444';
              e.target.style.border = '1px solid #ef4444';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(40, 44, 52, 1)';
              e.target.style.border = '1px solid rgba(255, 255, 255, 0.3)';
            }}
          >
            <span>Watch the Fall of the Empire</span>
          </button>
        </div>
      )}

      {/* End Screen */}
      {gameState === 'ended' && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50000,
          overflow: 'auto',
          padding: '20px',
          boxSizing: 'border-box'
        }}>

          {/* Main Container */}
          <div style={{
            background: 'rgba(40, 44, 52, 0.95)',
            color: 'white',
            borderRadius: '20px',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            padding: '50px 40px',
            maxWidth: '600px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '40px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(10px)'
          }}>
            {/* Empire Icon */}
            <div style={{
              width: '120px',
              height: '120px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              border: '3px solid rgba(255, 255, 255, 0.2)'
            }}>
              <SvgIcon
                src={TILE_ICONS[TILE_TYPES.EMPIRE]}
                alt="Empire"
                size={80}
                isWhite={true}
              />
            </div>

            {/* Title */}
            <div style={{
              textAlign: 'center'
            }}>
              <h1 style={{
                fontSize: 'clamp(2rem, 6vw, 3rem)',
                fontWeight: 'bold',
                margin: '0 0 10px 0',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                fontFamily: 'Alpino Black, Calder LC, sans-serif'
              }}>
                Empire Achieved
              </h1>
              <p style={{
                fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
                margin: '0',
                color: '#aaaaaa',
                fontStyle: 'italic'
              }}>
                You have conquered the hexagonal world
              </p>
            </div>

            {/* Statistics */}
            <div style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              {/* Resources Generated */}
              <div>
                <h3 style={{
                  marginBottom: '12px',
                  fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
                  fontWeight: 'bold',
                  color: '#aaaaaa',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>Resources Generated</h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '10px',
                  fontSize: 'clamp(0.85rem, 2vw, 0.95rem)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.WOOD]} alt="Wood" size={18} isWhite={true} />
                    <span>{gameStats.totalResourcesGenerated[RESOURCE_TYPES.WOOD].toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.STONE]} alt="Stone" size={18} isWhite={true} />
                    <span>{gameStats.totalResourcesGenerated[RESOURCE_TYPES.STONE].toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.METAL]} alt="Metal" size={18} isWhite={true} />
                    <span>{gameStats.totalResourcesGenerated[RESOURCE_TYPES.METAL].toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.GOLD]} alt="Gold" size={18} isWhite={true} />
                    <span>{gameStats.totalResourcesGenerated[RESOURCE_TYPES.GOLD].toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div style={{
                width: '100%',
                height: '1px',
                background: 'rgba(255, 255, 255, 0.1)'
              }} />

              {/* Game Info */}
              <div>
                <h3 style={{
                  marginBottom: '12px',
                  fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
                  fontWeight: 'bold',
                  color: '#aaaaaa',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>Game Statistics</h3>
                <div style={{
                  fontSize: 'clamp(0.85rem, 2vw, 0.95rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#aaaaaa' }}>Total Tiles</span>
                    <span style={{ fontWeight: 'bold' }}>{gameStats.totalTilesPlaced}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#aaaaaa' }}>Duration</span>
                    <span style={{ fontWeight: 'bold' }}>{Math.floor(gameStats.gameDuration / 60000)}m {Math.floor((gameStats.gameDuration % 60000) / 1000)}s</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#aaaaaa' }}>Final Resources</span>
                    <span style={{ fontWeight: 'bold' }}>{(resources[RESOURCE_TYPES.WOOD] + resources[RESOURCE_TYPES.STONE] + resources[RESOURCE_TYPES.METAL] + resources[RESOURCE_TYPES.GOLD]).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Button */}
            <button
              onClick={resetGameState}
              style={{
                background: 'rgba(40, 44, 52, 1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(10px)',
                width: '100%'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(60, 64, 72, 1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(40, 44, 52, 1)';
              }}
            >
              Build New Empire
            </button>
          </div>
        </div>
      )}

      {/* FPS counter */}
      <div style={{
        position: 'fixed',
        top: '25px',
        left: '25px',
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '12px',
        zIndex: 2000
      }}>
        {fps} FPS
      </div>

      {/* Shortcuts text */}
      <div style={{
        position: 'fixed',
        bottom: '25px',
        left: '25px',
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '12px',
        zIndex: 2000
      }}>
        <span
          onClick={() => setShowShortcuts(true)}
          style={{
            textDecoration: 'underline',
            cursor: 'pointer'
          }}
        >Shortcuts</span>
      </div>

      {/* Credits text */}
      <div style={{
        position: 'fixed',
        bottom: '25px',
        right: '25px',
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '12px',
        zIndex: 2000
      }}>
        Made by Killian HERZER - <span
          onClick={() => setShowCredits(true)}
          style={{
            textDecoration: 'underline',
            cursor: 'pointer'
          }}
        >Credits</span>
      </div>

      {/* Credits popup */}
      {showCredits && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 3000
        }}
        onClick={() => setShowCredits(false)}
        >
          <div style={{
            background: 'rgba(40, 44, 52, 1)',
            color: 'white',
            padding: '30px',
            borderRadius: '15px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: '500px',
            textAlign: 'center'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              fontSize: '24px',
              marginBottom: '20px',
              fontFamily: 'Alpino Black, Calder LC, sans-serif',
              textTransform: 'uppercase'
            }}>
              Credits
            </div>
            <div style={{
              fontSize: '16px',
              marginBottom: '25px',
              color: '#cccccc',
              lineHeight: '1.6',
              textAlign: 'left'
            }}>
              <p style={{ marginBottom: '15px' }}>
                <strong>Special thanks to the amazing 3D artists:</strong>
              </p>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li style={{ marginBottom: '10px' }}>
                  <strong>Kay Lousberg</strong> - KayKit - Medieval Hexagon Pack
                </li>
                <li style={{ marginBottom: '10px' }}>
                  <strong>damn2605</strong> - BananaCat
                </li>
              </ul>
            </div>
            <button
              onClick={() => setShowCredits(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Shortcuts popup */}
      {showShortcuts && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 3000
        }}
        onClick={() => setShowShortcuts(false)}
        >
          <div style={{
            background: 'rgba(40, 44, 52, 1)',
            color: 'white',
            padding: '30px',
            borderRadius: '15px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: '500px',
            textAlign: 'center'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              fontSize: '24px',
              marginBottom: '25px',
              fontFamily: 'Alpino Black, Calder LC, sans-serif',
              textTransform: 'uppercase'
            }}>
              Keyboard Shortcuts
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '30px',
              marginBottom: '25px'
            }}>
              {/* Camera Rotation */}
              <div>
                <p style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 'bold', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Rotation
                </p>
                <div style={{ fontSize: '13px', color: '#cccccc', lineHeight: '2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>S</strong></span>
                    <span style={{ opacity: 0.8 }}>Left</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>D</strong></span>
                    <span style={{ opacity: 0.8 }}>Right</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>W</strong></span>
                    <span style={{ opacity: 0.8 }}>Up</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span><strong>X</strong></span>
                    <span style={{ opacity: 0.8 }}>Down</span>
                  </div>
                </div>
              </div>

              {/* Camera Movement */}
              <div>
                <p style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 'bold', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Movement
                </p>
                <div style={{ fontSize: '13px', color: '#cccccc', lineHeight: '2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>↑</strong></span>
                    <span style={{ opacity: 0.8 }}>Forward</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>↓</strong></span>
                    <span style={{ opacity: 0.8 }}>Backward</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>←</strong></span>
                    <span style={{ opacity: 0.8 }}>Left</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span><strong>→</strong></span>
                    <span style={{ opacity: 0.8 }}>Right</span>
                  </div>
                </div>
              </div>

              {/* Camera Zoom */}
              <div>
                <p style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 'bold', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Zoom
                </p>
                <div style={{ fontSize: '13px', color: '#cccccc', lineHeight: '2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span><strong>R</strong></span>
                    <span style={{ opacity: 0.8 }}>In</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span><strong>F</strong></span>
                    <span style={{ opacity: 0.8 }}>Out</span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowShortcuts(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;