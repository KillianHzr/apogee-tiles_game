import { TILE_TYPES, MAX_TILES_PER_TYPE } from './gameConstants.js';

// Calculate progressive requirement for structures
// First building of each type requires 20% of max of previous type
// At 50% of max, it requires 100% of max of previous type
export function calculateStructureRequirement(tileType, currentCount) {
  const maxCount = MAX_TILES_PER_TYPE[tileType];
  const halfPoint = Math.floor(maxCount / 2);

  let requiredType, previousMaxCount, minRequirement, maxRequirement;

  switch (tileType) {
    case TILE_TYPES.VILLAGE:
      requiredType = TILE_TYPES.HOUSE;
      previousMaxCount = MAX_TILES_PER_TYPE[TILE_TYPES.HOUSE];
      minRequirement = Math.floor(previousMaxCount * 0.2); // 20% of 50 = 10
      maxRequirement = previousMaxCount; // 100% of 50 = 50
      break;

    case TILE_TYPES.CITY:
      requiredType = TILE_TYPES.VILLAGE;
      previousMaxCount = MAX_TILES_PER_TYPE[TILE_TYPES.VILLAGE];
      minRequirement = Math.floor(previousMaxCount * 0.2); // 20% of 25 = 5
      maxRequirement = previousMaxCount; // 100% of 25 = 25
      break;

    case TILE_TYPES.CASTLE:
      requiredType = TILE_TYPES.CITY;
      previousMaxCount = MAX_TILES_PER_TYPE[TILE_TYPES.CITY];
      minRequirement = Math.floor(previousMaxCount * 0.2); // 20% of 10 = 2
      maxRequirement = previousMaxCount; // 100% of 10 = 10
      break;

    default:
      return null;
  }

  // Progressive interpolation from min to max
  const progress = Math.min(currentCount / halfPoint, 1);
  const required = Math.floor(minRequirement + (maxRequirement - minRequirement) * progress);

  return { type: requiredType, count: required };
}

export function isUnlocked(tileType, resources, tileCounts, allStructuresUnlocked = false) {
  // If all structures are unlocked via cheat, bypass structure requirements
  if (allStructuresUnlocked && [TILE_TYPES.HOUSE, TILE_TYPES.VILLAGE, TILE_TYPES.CITY, TILE_TYPES.CASTLE, TILE_TYPES.EMPIRE].includes(tileType)) {
    return true;
  }
  switch (tileType) {
    case TILE_TYPES.EMPTY:
    case TILE_TYPES.WOOD_PRODUCER:
      return true;

    case TILE_TYPES.STONE_PRODUCER:
      return true; // Always unlocked once wood is available

    case TILE_TYPES.METAL_PRODUCER:
      return resources.wood >= 200; // 20 * 10

    case TILE_TYPES.GOLD_PRODUCER:
      return resources.metal >= 100 && resources.stone >= 200; // 10 * 10 and 20 * 10

    case TILE_TYPES.PARK:
      return resources.gold >= 5; // Requires at least 5 gold to unlock parcs

    case TILE_TYPES.QUARRY:
      return resources.gold >= 8; // Requires at least 8 gold to unlock quarry

    case TILE_TYPES.FOUNDRY:
      return resources.gold >= 12; // Requires at least 12 gold to unlock foundry

    case TILE_TYPES.HOUSE:
      return resources.wood >= 50; // 5 * 10

    case TILE_TYPES.VILLAGE:
      const villageReq = calculateStructureRequirement(TILE_TYPES.VILLAGE, tileCounts[TILE_TYPES.VILLAGE] || 0);
      return tileCounts[TILE_TYPES.HOUSE] >= villageReq.count;

    case TILE_TYPES.CITY:
      const cityReq = calculateStructureRequirement(TILE_TYPES.CITY, tileCounts[TILE_TYPES.CITY] || 0);
      return tileCounts[TILE_TYPES.VILLAGE] >= cityReq.count;

    case TILE_TYPES.CASTLE:
      const castleReq = calculateStructureRequirement(TILE_TYPES.CASTLE, tileCounts[TILE_TYPES.CASTLE] || 0);
      return tileCounts[TILE_TYPES.CITY] >= castleReq.count;

    case TILE_TYPES.EMPIRE:
      // Empire is unlocked when all other types are at their max
      const structureTypes = [TILE_TYPES.HOUSE, TILE_TYPES.VILLAGE, TILE_TYPES.CITY, TILE_TYPES.CASTLE];
      return structureTypes.every(structureType => {
        return tileCounts[structureType] >= MAX_TILES_PER_TYPE[structureType];
      });

    default:
      return false;
  }
}

export function canPlaceTile(tileType, currentCount, resources, tileCounts, allStructuresUnlocked = false) {
  // Check if type is unlocked
  if (!isUnlocked(tileType, resources, tileCounts, allStructuresUnlocked)) {
    return { canPlace: false, reason: 'Not unlocked yet' };
  }

  // Check quota
  if (currentCount >= MAX_TILES_PER_TYPE[tileType]) {
    return { canPlace: false, reason: 'Maximum tiles reached' };
  }

  return { canPlace: true };
}