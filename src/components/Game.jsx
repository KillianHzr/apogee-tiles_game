import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef as useThreeRef } from 'react';
import HexGrid from './HexGrid';
import ResourceDisplay from './ResourceDisplay';
import TileCards from './TileCards';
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
    name: 'Jour',
    center: '#4a6fa5',
    edges: '#59a8bf'
  },
  nuit: {
    name: 'Nuit',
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
const CameraController = () => {
  const controlsRef = useThreeRef();

  useFrame(() => {
    if (controlsRef.current) {
      // Ensure camera Y position is never below 0 (ground level)
      if (controlsRef.current.object.position.y < 0.5) {
        controlsRef.current.object.position.y = 0.5;
      }

      // Ensure target Y position is never below 0
      if (controlsRef.current.target.y < 0) {
        controlsRef.current.target.y = 0;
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
    return TILE_TYPES.WOOD_PRODUCER;
  });

  // Update CSS variable when selectedTileType changes
  React.useEffect(() => {
    document.documentElement.style.setProperty('--selected-tile-color', selectedTileType ? TILE_COLORS[selectedTileType] : '#282c34');
  }, [selectedTileType]);
  const [hoveredHex, setHoveredHex] = useState(null);
  const [gameState, setGameState] = useState('playing'); // 'playing', 'victory', 'ending'
  const [fallingTiles, setFallingTiles] = useState([]);
  const [notification, setNotification] = useState(null);
  const resourceDisplayRef = useRef(null);
  const [isResetting, setIsResetting] = useState(false);
  const [cheatMode, setCheatMode] = useState(false);
  const [allStructuresUnlocked, setAllStructuresUnlocked] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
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

  // Check for victory condition when Empire is placed
  useEffect(() => {
    if (tileCounts[TILE_TYPES.EMPIRE] > 0 && gameState === 'playing') {
      setGameState('victory');

      // Update final stats - count actual tiles placed on terrain, not purchased tiles
      setGameStats(prevStats => ({
        ...prevStats,
        gameDuration: Date.now() - prevStats.gameStartTime,
        totalTilesPlaced: tiles.size // Count actual tiles on the terrain
      }));

      // Clear saved game state when victory is achieved
      clearGameState();
      // Start falling animation after a short delay
      setTimeout(() => {
        setGameState('ending');
        startFallingAnimation();
      }, 2000);
    }
  }, [tileCounts, gameState]);

  // Check for cheat mode
  useEffect(() => {
    const hasCheatHash = window.location.hash === '#obemortel';
    setCheatMode(hasCheatHash);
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

    setSelectedTileType(TILE_TYPES.WOOD_PRODUCER);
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
        >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <CameraController />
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
          title={currentTheme === 'jour' ? 'Passer en mode nuit' : 'Passer en mode jour'}
        >
          <img
            src={currentTheme === 'jour' ? dayIcon : nightIcon}
            alt={currentTheme === 'jour' ? 'Jour' : 'Nuit'}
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
              marginBottom: '15px'
            }}>
              Confirmer
            </div>
            <div style={{
              fontSize: '16px',
              marginBottom: '25px',
              color: '#cccccc',
              lineHeight: '1.4'
            }}>
              Êtes-vous sûr de vouloir recommencer ? Toutes vos tuiles et ressources seront perdues.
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
                Annuler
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
                Confirmer Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {gameState !== 'ending' && gameState !== 'ended' && !isResetting && (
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


      {/* Victory Message */}
      {gameState === 'victory' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(244, 211, 94, 0.95)',
          color: '#333',
          padding: '40px',
          borderRadius: '20px',
          fontSize: '32px',
          fontWeight: 'bold',
          textAlign: 'center',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          zIndex: 10000
        }}>
          🎉 EMPIRE ACHIEVED! 🎉
          <div style={{ fontSize: '18px', marginTop: '10px', fontWeight: 'normal' }}>
            You have conquered the hexagonal world!
          </div>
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
          background: 'linear-gradient(135deg, #1a1a2e 0%, #3282b8 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          zIndex: 50000,
          overflow: 'auto',
          padding: '20px',
          boxSizing: 'border-box'
        }}>

          {/* Empire Icon */}
          <SvgIcon
            src={TILE_ICONS[TILE_TYPES.EMPIRE]}
            alt="Empire"
            size={80}
            isWhite={true}
            style={{
              marginBottom: '20px',
              filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8)) brightness(1.3)'
            }}
          />

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(2rem, 6vw, 3.5rem)',
            fontWeight: 'bold',
            color: '#FFD700',
            textAlign: 'center',
            margin: '0 0 10px 0',
            textShadow: '0 0 20px rgba(255, 215, 0, 0.5)'
          }}>
            EMPIRE ACHIEVED!
          </h1>

          <p style={{
            fontSize: 'clamp(1rem, 3vw, 1.2rem)',
            color: '#bbe1fa',
            textAlign: 'center',
            margin: '0 0 30px 0',
            opacity: 0.9
          }}>
            Your hexagonal empire stands eternal
          </p>

          {/* Game Statistics */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '15px',
            padding: '30px',
            margin: '0 0 30px 0',
            maxWidth: '600px',
            width: '100%'
          }}>
            <div style={{
              fontSize: 'clamp(1.5rem, 4vw, 2rem)',
              fontWeight: 'bold',
              marginBottom: '20px',
              textAlign: 'center',
              color: '#FFD700'
            }}>
              📊 Game Statistics
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px'
            }}>
              {/* Resources Generated */}
              <div>
                <h3 style={{ marginBottom: '10px', color: '#FFD166', fontSize: 'clamp(1rem, 3vw, 1.2rem)' }}>Resources Generated:</h3>
                <div style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1rem)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.WOOD]} alt="Wood" size={16} isWhite={true} />
                    Wood: {gameStats.totalResourcesGenerated[RESOURCE_TYPES.WOOD].toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.STONE]} alt="Stone" size={16} isWhite={true} />
                    Stone: {gameStats.totalResourcesGenerated[RESOURCE_TYPES.STONE].toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.METAL]} alt="Metal" size={16} isWhite={true} />
                    Metal: {gameStats.totalResourcesGenerated[RESOURCE_TYPES.METAL].toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <SvgIcon src={RESOURCE_ICONS[RESOURCE_TYPES.GOLD]} alt="Gold" size={16} isWhite={true} />
                    Gold: {gameStats.totalResourcesGenerated[RESOURCE_TYPES.GOLD].toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Game Info */}
              <div>
                <h3 style={{ marginBottom: '10px', color: '#FFD166', fontSize: 'clamp(1rem, 3vw, 1.2rem)' }}>Game Info:</h3>
                <div style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1rem)' }}>
                  <div>🏗️ Total Tiles: {gameStats.totalTilesPlaced}</div>
                  <div>⏱️ Duration: {Math.floor(gameStats.gameDuration / 60000)}m {Math.floor((gameStats.gameDuration % 60000) / 1000)}s</div>
                  <div>🏆 Final Resources: {(resources[RESOURCE_TYPES.WOOD] + resources[RESOURCE_TYPES.STONE] + resources[RESOURCE_TYPES.METAL] + resources[RESOURCE_TYPES.GOLD]).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Button */}
          <button
            onClick={resetGameState}
            style={{
              fontSize: 'clamp(1rem, 3vw, 1.2rem)',
              fontWeight: 'bold',
              padding: '15px 30px',
              background: 'linear-gradient(45deg, #FFD700, #FFA500)',
              color: '#1a1a2e',
              border: 'none',
              borderRadius: '30px',
              cursor: 'pointer',
              boxShadow: '0 10px 25px rgba(255, 215, 0, 0.3)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 15px 35px rgba(255, 215, 0, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 10px 25px rgba(255, 215, 0, 0.3)';
            }}
          >
            Build New Empire
          </button>
        </div>
      )}
    </div>
  );
};

export default Game;