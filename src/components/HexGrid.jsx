import React, { useState, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import HexTile from './HexTile';
import { hexToWorldPosition, worldToHex, getHexNeighbors, hexKey, hexEquals } from '../utils/hexUtils';
import { calculateTileCost, canAffordTile, deductResources } from '../utils/costCalculations';
import { canPlaceTile } from '../utils/unlockConditions';
import { TILE_TYPES, MAX_TILES_PER_TYPE, TILE_NAMES } from '../utils/gameConstants';
import { calculateRoadData } from '../utils/roadUtils';

const HexGrid = ({
  tiles,
  setTiles,
  tileCounts,
  setTileCounts,
  resources,
  setResources,
  selectedTileType,
  hoveredHex,
  setHoveredHex,
  gameState,
  fallingTiles,
  showNotification,
  isResetting,
  allStructuresUnlocked,
  currentTheme
}) => {
  const { camera, raycaster, mouse } = useThree();
  const meshRef = useRef();
  const [roadData, setRoadData] = useState(new Map());
  const [justPlacedTile, setJustPlacedTile] = useState(null); // Track newly placed tile

  // Recalculate road data immediately when tiles change
  useEffect(() => {
    const newRoadData = calculateRoadData(tiles);
    setRoadData(newRoadData);
  }, [tiles]);

  // Generate visible tiles (existing tiles + adjacent empty spaces)
  const getVisibleHexes = () => {
    const visibleHexes = new Set();

    // Add all existing tiles
    tiles.forEach((tile, key) => {
      visibleHexes.add(key);
    });

    // Add empty neighbors of existing tiles
    tiles.forEach(tile => {
      const neighbors = getHexNeighbors(tile.hex);
      neighbors.forEach(neighbor => {
        const neighborKey = hexKey(neighbor);
        if (!tiles.has(neighborKey)) {
          visibleHexes.add(neighborKey);
        }
      });
    });

    // Always show center if no tiles
    if (tiles.size === 0) {
      visibleHexes.add(hexKey({ q: 0, r: 0 }));
    }

    return Array.from(visibleHexes).map(key => {
      const [q, r] = key.split(',').map(Number);
      return { q, r };
    });
  };

  const handleHexClick = (hex) => {
    // Disable interactions during ending animation or reset
    if (gameState === 'ending' || gameState === 'ended' || isResetting) {
      return;
    }

    // Check if a tile type is selected
    if (!selectedTileType) {
      showNotification('Sélectionnez d\'abord un type de tuile');
      return;
    }

    const key = hexKey(hex);
    const existingTile = tiles.get(key);

    // Can't place on occupied tile
    if (existingTile) {
      return;
    }

    // Check if placement is valid (adjacent to existing tile)
    if (tiles.size > 0) {
      const neighbors = getHexNeighbors(hex);
      const hasAdjacentTile = neighbors.some(neighbor =>
        tiles.has(hexKey(neighbor))
      );

      if (!hasAdjacentTile) {
        showNotification('Les tuiles doivent être adjacentes aux tuiles existantes');
        return;
      }
    }

    // Check unlock conditions and quotas
    const currentCount = tileCounts[selectedTileType];
    const placementCheck = canPlaceTile(selectedTileType, currentCount, resources, tileCounts, allStructuresUnlocked);

    if (!placementCheck.canPlace) {
      showNotification(placementCheck.reason);
      return;
    }

    // Check if can afford
    const cost = calculateTileCost(selectedTileType, currentCount);
    if (!canAffordTile(selectedTileType, currentCount, resources)) {
      showNotification('Ressources insuffisantes pour cette tuile');
      return;
    }

    // Place the tile
    const newTiles = new Map(tiles);
    const tileData = {
      type: selectedTileType,
      hex: hex
    };

    // Add random rotation for CASTLE, HOUSE, VILLAGE, CITY, and EMPIRE tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.CASTLE || selectedTileType === TILE_TYPES.HOUSE || selectedTileType === TILE_TYPES.VILLAGE || selectedTileType === TILE_TYPES.CITY || selectedTileType === TILE_TYPES.EMPIRE) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation and variant for WOOD_PRODUCER tiles
    if (selectedTileType === TILE_TYPES.WOOD_PRODUCER) {
      tileData.rotation = Math.random() * Math.PI * 2; // Full random rotation for trees
      const variants = ['large', 'medium', 'small'];
      tileData.variant = variants[Math.floor(Math.random() * 3)]; // Random tree variant
    }

    // Add random rotation for STONE_PRODUCER tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.STONE_PRODUCER) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation for METAL_PRODUCER tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.METAL_PRODUCER) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation for GOLD_PRODUCER tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.GOLD_PRODUCER) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation for PARK tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.PARK) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation for QUARRY tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.QUARRY) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    // Add random rotation for FOUNDRY tiles (aligned to hexagon flat sides)
    if (selectedTileType === TILE_TYPES.FOUNDRY) {
      const side = Math.floor(Math.random() * 6); // Random number 0-5
      tileData.rotation = (side * Math.PI) / 3; // Rotate by 60° increments (aligned to flat sides)
    }

    newTiles.set(key, tileData);

    // Deduct resources
    const newResources = deductResources(resources, cost);

    // Update counts
    const newTileCounts = {
      ...tileCounts,
      [selectedTileType]: currentCount + 1
    };

    setTiles(newTiles);
    setResources(newResources);
    setTileCounts(newTileCounts);

    // Mark as just placed for animation
    setJustPlacedTile(key);
    setTimeout(() => setJustPlacedTile(null), 300);

    // Success notification
    showNotification(`${TILE_NAMES[selectedTileType]} placé avec succès!`, 'success');
  };

  const handleHexHover = (hex, isHovering) => {
    if (isHovering) {
      setHoveredHex(hex);
    } else {
      // Immediate clear to fix hover bug
      setHoveredHex(current => {
        if (current && current.q === hex.q && current.r === hex.r) {
          return null;
        }
        return current;
      });
    }
  };

  const visibleHexes = getVisibleHexes();

  return (
    <group>
      {visibleHexes.map(hex => {
        const key = hexKey(hex);
        const tile = tiles.get(key);
        const isHovered = hoveredHex && hexEquals(hex, hoveredHex);

        // Check if this tile or any of its neighbors are falling (for empty tiles)
        let isTileFalling = fallingTiles.includes(key) || isResetting;

        // If it's an empty tile, check if any neighbor is falling
        if (!tile && (fallingTiles.length > 0 || isResetting)) {
          const neighbors = getHexNeighbors(hex);
          const hasFilledNeighbor = neighbors.some(neighbor => {
            const neighborKey = hexKey(neighbor);
            return tiles.has(neighborKey) && (fallingTiles.includes(neighborKey) || isResetting);
          });

          // If any filled neighbor is falling, this empty tile should fall too
          if (hasFilledNeighbor) {
            isTileFalling = true;
          }
        }

        return (
          <HexTile
            key={key}
            hex={hex}
            tile={tile}
            isHovered={isHovered}
            onClick={() => handleHexClick(hex)}
            onHover={(isHovering) => handleHexHover(hex, isHovering)}
            selectedTileType={selectedTileType}
            canPlace={!tile && (tiles.size === 0 || getHexNeighbors(hex).some(neighbor => tiles.has(hexKey(neighbor))))}
            isFalling={isTileFalling}
            currentTheme={currentTheme}
            roadData={roadData.get(key)}
            isNewlyPlaced={justPlacedTile === key}
          />
        );
      })}
    </group>
  );
};

export default HexGrid;