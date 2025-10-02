import { TILE_TYPES, RESOURCE_TYPES } from './gameConstants.js';

export function calculateTileCost(tileType, currentCount) {
  const index = (currentCount || 0) + 1;

  switch (tileType) {
    case TILE_TYPES.EMPTY:
      return {};

    case TILE_TYPES.WOOD_PRODUCER:
      if (index === 1 || index === 2) {
        return {}; // Starter tile and first purchased tile are free
      }
      return {
        [RESOURCE_TYPES.WOOD]: (2 * (index - 3) + 1) * 10 // 10,30,50,70... for index=3,4,5...
      };

    case TILE_TYPES.STONE_PRODUCER:
      const costs = {
        [RESOURCE_TYPES.WOOD]: 30 // 3 * 10
      };
      if (index > 1) {
        costs[RESOURCE_TYPES.STONE] = (2 * (index - 2) + 1) * 10; // 10,30,50,70... for index=2,3,4...
      }
      return costs;

    case TILE_TYPES.METAL_PRODUCER:
      const metalCosts = {
        [RESOURCE_TYPES.WOOD]: 100, // 10 * 10
        [RESOURCE_TYPES.STONE]: 50  // 5 * 10
      };
      if (index > 1) {
        metalCosts[RESOURCE_TYPES.METAL] = (index - 1) * 10; // 10,20,30,40... for index=2,3,4...
      }
      return metalCosts;

    case TILE_TYPES.GOLD_PRODUCER:
      const goldCosts = {
        [RESOURCE_TYPES.WOOD]: 100,  // 10 * 10
        [RESOURCE_TYPES.STONE]: 100, // 10 * 10
        [RESOURCE_TYPES.METAL]: 80   // 8 * 10
      };
      if (index > 1) {
        goldCosts[RESOURCE_TYPES.GOLD] = (index - 1) * 10; // 10,20,30,40... for index=2,3,4...
      }
      return goldCosts;

    case TILE_TYPES.PARK:
      // Cost increases with gold: 5, 8, 13, 21, 34, 54, 86, 137, 219, 350, 560, 896...
      // Reduced multiplier to reach ~1000 at index 12
      const baseCost = 5;
      const multiplier = Math.pow(1.6, index - 1);
      return {
        [RESOURCE_TYPES.GOLD]: Math.floor(baseCost * multiplier)
      };

    case TILE_TYPES.QUARRY:
      // Cost increases with gold: 8, 13, 21, 34, 54, 86, 137, 219, 350, 560, 896, 1433...
      // Reduced multiplier to reach ~1000 at index 12
      const baseCostStone = 8;
      const multiplierStone = Math.pow(1.6, index - 1);
      return {
        [RESOURCE_TYPES.GOLD]: Math.floor(baseCostStone * multiplierStone)
      };

    case TILE_TYPES.FOUNDRY:
      // Cost increases with gold: 12, 19, 30, 48, 77, 123, 197, 315, 504, 806, 1290...
      // Reduced multiplier to reach ~1000 at index 12
      const baseCostMetal = 12;
      const multiplierMetal = Math.pow(1.6, index - 1);
      return {
        [RESOURCE_TYPES.GOLD]: Math.floor(baseCostMetal * multiplierMetal)
      };

    case TILE_TYPES.HOUSE:
      return {
        [RESOURCE_TYPES.WOOD]: 50,  // 5 * 10
        [RESOURCE_TYPES.STONE]: 20  // 2 * 10
      };

    case TILE_TYPES.VILLAGE:
      return {
        [RESOURCE_TYPES.WOOD]: 150,  // 15 * 10
        [RESOURCE_TYPES.STONE]: 100  // 10 * 10
      };

    case TILE_TYPES.CITY:
      return {
        [RESOURCE_TYPES.WOOD]: 500,  // 50 * 10
        [RESOURCE_TYPES.STONE]: 300, // 30 * 10
        [RESOURCE_TYPES.METAL]: 200  // 20 * 10
      };

    case TILE_TYPES.CASTLE:
      return {
        [RESOURCE_TYPES.WOOD]: 800,  // 80 * 10
        [RESOURCE_TYPES.STONE]: 600, // 60 * 10
        [RESOURCE_TYPES.METAL]: 400, // 40 * 10
        [RESOURCE_TYPES.GOLD]: 100   // 10 * 10
      };

    case TILE_TYPES.EMPIRE:
      return {}; // Empire costs nothing

    default:
      return {};
  }
}

export function canAffordTile(tileType, currentCount, resources) {
  const cost = calculateTileCost(tileType, currentCount);

  for (const [resource, amount] of Object.entries(cost)) {
    if (resources[resource] < amount) {
      return false;
    }
  }

  return true;
}

export function deductResources(resources, cost) {
  const newResources = { ...resources };

  for (const [resource, amount] of Object.entries(cost)) {
    newResources[resource] -= amount;
  }

  return newResources;
}