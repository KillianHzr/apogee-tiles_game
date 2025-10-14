import { hexKey, getHexNeighbors, hexEquals } from './hexUtils';
import { TILE_TYPES } from './gameConstants';

// Road model configurations: each letter maps to the faces that have roads
// 0=left, 1=top-left, 2=top-right, 3=right, 4=bottom-right, 5=bottom-left
export const ROAD_CONFIGS = {
  A: [0, 3],
  B: [0, 2],
  C: [0, 1],
  D: [0, 2, 4],
  E: [0, 2, 3],
  F: [0, 3, 4],
  G: [0, 1, 5],
  H: [0, 1, 3, 5],
  I: [1, 2, 4, 5],
  J: [0, 3, 4, 5],
  K: [0, 1, 2, 4, 5],
  L: [0, 1, 2, 3, 4, 5],
  M: [0]
};

// Helper to normalize face directions (0-5)
const normalizeFace = (face) => ((face % 6) + 6) % 6;

// Convert code direction to road model direction
// getHexNeighbors uses: 0=East, 1=NE, 2=NW, 3=West, 4=SW, 5=SE
// Road models use: 0=West, 1=NW, 2=NE, 3=East, 4=SE, 5=SW
const codeToModelDirection = (codeDir) => (9 - codeDir) % 6;

// Check if a tile should have roads (all tiles except EMPTY)
export const shouldHaveRoad = (tileType) => {
  return tileType && tileType !== TILE_TYPES.EMPTY;
};

// Find shortest path between two tiles using BFS through EMPTY tiles
const findShortestPath = (fromKey, toKey, tiles, roadTileKeys) => {
  const queue = [{ key: fromKey, path: [fromKey] }];
  const visited = new Set([fromKey]);

  while (queue.length > 0) {
    const { key: currentKey, path } = queue.shift();

    if (currentKey === toKey) {
      return path;
    }

    const currentTile = tiles.get(currentKey);
    if (!currentTile) continue;

    const neighbors = getHexNeighbors(currentTile.hex);
    neighbors.forEach((neighbor) => {
      const neighborKey = hexKey(neighbor);

      if (visited.has(neighborKey)) return;

      const neighborTile = tiles.get(neighborKey);
      if (!neighborTile) return;

      // Can traverse through EMPTY tiles or reach road tiles
      if (neighborTile.type === TILE_TYPES.EMPTY || roadTileKeys.has(neighborKey)) {
        visited.add(neighborKey);
        queue.push({ key: neighborKey, path: [...path, neighborKey] });
      }
    });
  }

  return null; // No path found
};

// Calculate the minimum spanning tree for road network
// Uses Prim's algorithm to find the optimal road network
export const calculateRoadNetwork = (tiles) => {
  const roadTiles = new Map(); // Map of hexKey -> set of connected neighbor directions

  // Get all tiles that should have roads
  const tilesWithRoads = Array.from(tiles.entries())
    .filter(([_, tile]) => shouldHaveRoad(tile.type))
    .map(([key, tile]) => ({ key, tile }));

  if (tilesWithRoads.length === 0) {
    return roadTiles;
  }

  // If only one tile, no roads (it's not connected to anything)
  if (tilesWithRoads.length === 1) {
    return roadTiles; // Return empty map, so it will display hexgrass instead
  }

  // Initialize all road tiles with empty sets
  const roadTileKeys = new Set();
  tilesWithRoads.forEach(({ key }) => {
    roadTiles.set(key, new Set());
    roadTileKeys.add(key);
  });

  // Build adjacency graph using BFS to find shortest paths through EMPTY tiles
  const graph = new Map();
  tilesWithRoads.forEach(({ key: fromKey }) => {
    graph.set(fromKey, []);

    // Find shortest paths to all other road tiles
    tilesWithRoads.forEach(({ key: toKey }) => {
      if (fromKey === toKey) return;

      const path = findShortestPath(fromKey, toKey, tiles, roadTileKeys);
      if (path && path.length > 0) {
        graph.get(fromKey).push({
          toKey,
          path,
          distance: path.length - 1
        });
      }
    });
  });

  // Prim's algorithm for MST
  const visited = new Set();
  const edges = [];

  // Start from the first tile
  const startKey = tilesWithRoads[0].key;
  visited.add(startKey);

  // Add all edges from start node
  const startEdges = graph.get(startKey) || [];
  startEdges.forEach(edge => {
    edges.push({ from: startKey, ...edge });
  });

  // Build MST
  const mstPaths = [];
  while (visited.size < tilesWithRoads.length && edges.length > 0) {
    // Sort edges by distance
    edges.sort((a, b) => a.distance - b.distance);

    // Find the minimum edge that connects to an unvisited node
    let minEdgeIndex = -1;
    for (let i = 0; i < edges.length; i++) {
      if (!visited.has(edges[i].toKey)) {
        minEdgeIndex = i;
        break;
      }
    }

    if (minEdgeIndex === -1) break;

    const minEdge = edges.splice(minEdgeIndex, 1)[0];
    visited.add(minEdge.toKey);
    mstPaths.push(minEdge);

    // Add edges from newly visited node
    const newEdges = graph.get(minEdge.toKey) || [];
    newEdges.forEach(edge => {
      if (!visited.has(edge.toKey)) {
        edges.push({ from: minEdge.toKey, ...edge });
      }
    });
  }

  // Convert MST paths to road connections
  mstPaths.forEach(({ path }) => {
    // Process each segment of the path
    for (let i = 0; i < path.length - 1; i++) {
      const currentKey = path[i];
      const nextKey = path[i + 1];

      const currentTile = tiles.get(currentKey);
      const nextTile = tiles.get(nextKey);

      if (!currentTile || !nextTile) continue;

      // Find direction from current to next
      const currentNeighbors = getHexNeighbors(currentTile.hex);
      const directionToNext = currentNeighbors.findIndex(n => hexKey(n) === nextKey);

      if (directionToNext !== -1) {
        // Add road connection on current tile
        if (!roadTiles.has(currentKey)) roadTiles.set(currentKey, new Set());
        roadTiles.get(currentKey).add(codeToModelDirection(directionToNext));

        // Find direction from next to current
        const nextNeighbors = getHexNeighbors(nextTile.hex);
        const directionToCurrent = nextNeighbors.findIndex(n => hexKey(n) === currentKey);

        if (directionToCurrent !== -1) {
          // Add road connection on next tile
          if (!roadTiles.has(nextKey)) roadTiles.set(nextKey, new Set());
          roadTiles.get(nextKey).add(codeToModelDirection(directionToCurrent));
        }
      }
    }
  });

  // Add connections between structures and adjacent LAND tiles that have roads
  tilesWithRoads.forEach(({ key, tile }) => {
    if (!roadTiles.has(key)) return; // Skip if this tile doesn't have roads yet

    const neighbors = getHexNeighbors(tile.hex);
    neighbors.forEach((neighbor, direction) => {
      const neighborKey = hexKey(neighbor);
      const neighborTile = tiles.get(neighborKey);

      // Only connect if neighbor has roads AND is a LAND tile (EMPTY)
      if (roadTiles.has(neighborKey) && neighborTile && neighborTile.type === TILE_TYPES.EMPTY) {
        roadTiles.get(key).add(codeToModelDirection(direction));

        // Add reverse connection
        const neighborNeighbors = getHexNeighbors(neighborTile.hex);
        const reverseDirection = neighborNeighbors.findIndex(n => hexKey(n) === key);
        if (reverseDirection !== -1) {
          roadTiles.get(neighborKey).add(codeToModelDirection(reverseDirection));
        }
      }
    });
  });

  return roadTiles;
};

// Find the best matching road model and rotation for a given set of directions
export const findRoadModelAndRotation = (directions) => {
  if (!directions || directions.size === 0) {
    return { model: 'M', rotation: 0 };
  }

  const dirArray = Array.from(directions).sort((a, b) => a - b);

  // Try each road configuration
  for (const [modelName, modelDirs] of Object.entries(ROAD_CONFIGS)) {
    // Try all 6 possible rotations
    for (let rotation = 0; rotation < 6; rotation++) {
      const rotatedDirs = modelDirs.map(dir => normalizeFace(dir + rotation)).sort((a, b) => a - b);

      // Check if rotated configuration matches
      if (rotatedDirs.length === dirArray.length &&
          rotatedDirs.every((dir, i) => dir === dirArray[i])) {
        // Rotation needs to be negated because 3D model rotates counter-clockwise
        return {
          model: modelName,
          rotation: -(rotation * Math.PI) / 3 // Negative for counter-clockwise
        };
      }
    }
  }

  // Fallback: use M (single direction) with rotation towards first direction
  if (dirArray.length > 0) {
    return {
      model: 'M',
      rotation: -(dirArray[0] * Math.PI) / 3
    };
  }

  return { model: 'M', rotation: 0 };
};

// Calculate road data for all tiles
export const calculateRoadData = (tiles) => {
  const roadNetwork = calculateRoadNetwork(tiles);
  const roadData = new Map();

  roadNetwork.forEach((directions, key) => {
    const { model, rotation } = findRoadModelAndRotation(directions);
    roadData.set(key, { model, rotation });
  });

  return roadData;
};
