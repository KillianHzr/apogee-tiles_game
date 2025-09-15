import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import HexGrid from './HexGrid';
import ResourceDisplay from './ResourceDisplay';
import TileCards from './TileCards';
import { TILE_TYPES, RESOURCE_TYPES, PRODUCTION_INTERVAL, MAX_TILES_PER_TYPE, TILE_COLORS } from '../utils/gameConstants';

// Create a ref to pass the selected tile type to the parent
let selectedTileTypeRef = null;
import { hexKey } from '../utils/hexUtils';

const Game = () => {
  const [resources, setResources] = useState({
    [RESOURCE_TYPES.WOOD]: 0,
    [RESOURCE_TYPES.STONE]: 0,
    [RESOURCE_TYPES.METAL]: 0,
    [RESOURCE_TYPES.GOLD]: 0
  });

  const [tiles, setTiles] = useState(() => {
    // Start with one Wood Producer at center
    const initialTiles = new Map();
    initialTiles.set(hexKey({ q: 0, r: 0 }), {
      type: TILE_TYPES.WOOD_PRODUCER,
      hex: { q: 0, r: 0 }
    });
    return initialTiles;
  });

  const [tileCounts, setTileCounts] = useState(() => {
    const counts = {};
    Object.values(TILE_TYPES).forEach(type => {
      counts[type] = 0;
    });
    counts[TILE_TYPES.WOOD_PRODUCER] = 1; // Starting tile
    return counts;
  });

  const [selectedTileType, setSelectedTileType] = useState(TILE_TYPES.WOOD_PRODUCER);

  // Update CSS variable when selectedTileType changes
  React.useEffect(() => {
    document.documentElement.style.setProperty('--selected-tile-color', TILE_COLORS[selectedTileType]);
  }, [selectedTileType]);
  const [hoveredHex, setHoveredHex] = useState(null);
  const [gameState, setGameState] = useState('playing'); // 'playing', 'victory', 'ending'
  const [fallingTiles, setFallingTiles] = useState([]);
  const [notification, setNotification] = useState(null);
  const resourceDisplayRef = useRef(null);
  const [isResetting, setIsResetting] = useState(false);
  const [cheatMode, setCheatMode] = useState(false);

  const productionTimerRef = useRef();

  // Calculate resources per second
  const resourcesPerSecond = {
    [RESOURCE_TYPES.WOOD]: 0,
    [RESOURCE_TYPES.STONE]: 0,
    [RESOURCE_TYPES.METAL]: 0,
    [RESOURCE_TYPES.GOLD]: 0
  };

  tiles.forEach(tile => {
    switch (tile.type) {
      case TILE_TYPES.WOOD_PRODUCER:
        resourcesPerSecond[RESOURCE_TYPES.WOOD] += 1;
        break;
      case TILE_TYPES.STONE_PRODUCER:
        resourcesPerSecond[RESOURCE_TYPES.STONE] += 1;
        break;
      case TILE_TYPES.METAL_PRODUCER:
        resourcesPerSecond[RESOURCE_TYPES.METAL] += 1;
        break;
      case TILE_TYPES.GOLD_PRODUCER:
        resourcesPerSecond[RESOURCE_TYPES.GOLD] += 1;
        break;
    }
  });

  // Production tick every second
  useEffect(() => {
    const startProduction = () => {
      productionTimerRef.current = setInterval(() => {
        setResources(prevResources => {
          const newResources = { ...prevResources };

          // Count production from each tile type
          tiles.forEach(tile => {
            switch (tile.type) {
              case TILE_TYPES.WOOD_PRODUCER:
                newResources[RESOURCE_TYPES.WOOD] += 1;
                break;
              case TILE_TYPES.STONE_PRODUCER:
                newResources[RESOURCE_TYPES.STONE] += 1;
                break;
              case TILE_TYPES.METAL_PRODUCER:
                newResources[RESOURCE_TYPES.METAL] += 1;
                break;
              case TILE_TYPES.GOLD_PRODUCER:
                newResources[RESOURCE_TYPES.GOLD] += 1;
                break;
            }
          });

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
  }, [tiles]);

  // Check for victory condition when Empire is placed
  useEffect(() => {
    if (tileCounts[TILE_TYPES.EMPIRE] > 0 && gameState === 'playing') {
      setGameState('victory');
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

  const startFallingAnimation = () => {
    const tileEntries = Array.from(tiles.entries());
    const shuffledTiles = [...tileEntries].sort(() => Math.random() - 0.5);

    let delay = 0;
    shuffledTiles.forEach(([key, tile], index) => {
      setTimeout(() => {
        setFallingTiles(prev => [...prev, key]);
      }, delay);
      delay += Math.max(50, 500 - index * 10); // Faster and faster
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
      background: TILE_COLORS[selectedTileType],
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
          style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
        >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={50}
          maxPolarAngle={Math.PI / 2.1}
          minPolarAngle={0.1}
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
        />
        </Canvas>
      </div>

      <ResourceDisplay
        ref={resourceDisplayRef}
        resources={resources}
        resourcesPerSecond={resourcesPerSecond}
        onReset={handleReset}
      />

      {gameState !== 'ending' && gameState !== 'ended' && !isResetting && (
        <TileCards
          selectedTileType={selectedTileType}
          setSelectedTileType={setSelectedTileType}
          tileCounts={tileCounts}
          resources={resources}
        />
      )}

      {/* Cheat Menu */}
      {cheatMode && (
        <div style={{
          position: 'absolute',
          top: '10px',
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
          position: 'absolute',
          top: '0',
          left: '0',
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          zIndex: 10000
        }}>
          <div style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            🏆 VICTORY! 🏆
          </div>
          <div style={{
            fontSize: '24px',
            marginBottom: '40px',
            textAlign: 'center'
          }}>
            Your empire has risen and fallen into legend
          </div>
          <button
            onClick={resetGameState}
            style={{
              fontSize: '20px',
              padding: '15px 30px',
              background: '#F4D35E',
              color: '#333',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Build Another Empire
          </button>
        </div>
      )}
    </div>
  );
};

export default Game;