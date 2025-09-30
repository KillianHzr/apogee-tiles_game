import React, { useState, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import HexTile from './HexTile';
import { hexToWorldPosition, worldToHex, getHexNeighbors, hexKey, hexEquals } from '../utils/hexUtils';
import { calculateTileCost, canAffordTile, deductResources } from '../utils/costCalculations';
import { canPlaceTile } from '../utils/unlockConditions';
import { TILE_TYPES, MAX_TILES_PER_TYPE, TILE_NAMES } from '../utils/gameConstants';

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
    newTiles.set(key, {
      type: selectedTileType,
      hex: hex
    });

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
            isFalling={fallingTiles.includes(key) || isResetting}
            currentTheme={currentTheme}
          />
        );
      })}
    </group>
  );
};

export default HexGrid;