export const TILE_TYPES = {
  EMPTY: 'EMPTY',
  WOOD_PRODUCER: 'WOOD_PRODUCER',
  STONE_PRODUCER: 'STONE_PRODUCER',
  METAL_PRODUCER: 'METAL_PRODUCER',
  GOLD_PRODUCER: 'GOLD_PRODUCER',
  PARK: 'PARK',
  QUARRY: 'QUARRY',
  FOUNDRY: 'FOUNDRY',
  HOUSE: 'HOUSE',
  VILLAGE: 'VILLAGE',
  CITY: 'CITY',
  CASTLE: 'CASTLE',
  EMPIRE: 'EMPIRE'
};

export const TILE_COLORS = {
  [TILE_TYPES.EMPTY]: '#F8F9FA',
  [TILE_TYPES.WOOD_PRODUCER]: '#06D6A0',
  [TILE_TYPES.STONE_PRODUCER]: '#7EBAFF',
  [TILE_TYPES.METAL_PRODUCER]: '#C08EFF',
  [TILE_TYPES.GOLD_PRODUCER]: '#FFD166',
  [TILE_TYPES.PARK]: '#2ECC71',
  [TILE_TYPES.QUARRY]: '#3498DB',
  [TILE_TYPES.FOUNDRY]: '#9B59B6',
  [TILE_TYPES.HOUSE]: '#118AB2',
  [TILE_TYPES.VILLAGE]: '#EF476F',
  [TILE_TYPES.CITY]: '#073B4C',
  [TILE_TYPES.CASTLE]: '#6C757D',
  [TILE_TYPES.EMPIRE]: '#F4D35E'
};

export const TILE_NAMES = {
  [TILE_TYPES.EMPTY]: 'Terrain',
  [TILE_TYPES.WOOD_PRODUCER]: 'Producer Wood',
  [TILE_TYPES.STONE_PRODUCER]: 'Producer Stone',
  [TILE_TYPES.METAL_PRODUCER]: 'Producer Metal',
  [TILE_TYPES.GOLD_PRODUCER]: 'Producer Gold',
  [TILE_TYPES.PARK]: 'Sawmill',
  [TILE_TYPES.QUARRY]: 'Quarry',
  [TILE_TYPES.FOUNDRY]: 'Forge',
  [TILE_TYPES.HOUSE]: 'House',
  [TILE_TYPES.VILLAGE]: 'Village',
  [TILE_TYPES.CITY]: 'City',
  [TILE_TYPES.CASTLE]: 'Castle',
  [TILE_TYPES.EMPIRE]: 'Empire'
};

export const TILE_DESCRIPTIONS = {
  [TILE_TYPES.EMPTY]: 'Basic terrain tile',
  [TILE_TYPES.WOOD_PRODUCER]: 'Produces +1 wood every second',
  [TILE_TYPES.STONE_PRODUCER]: 'Produces +1 stone every second',
  [TILE_TYPES.METAL_PRODUCER]: 'Produces +1 metal every second',
  [TILE_TYPES.GOLD_PRODUCER]: 'Produces +1 gold every second',
  [TILE_TYPES.PARK]: '+5% wood production bonus',
  [TILE_TYPES.QUARRY]: '+5% stone production bonus',
  [TILE_TYPES.FOUNDRY]: '+5% metal production bonus',
  [TILE_TYPES.HOUSE]: 'Basic housing structure',
  [TILE_TYPES.VILLAGE]: 'Small settlement',
  [TILE_TYPES.CITY]: 'Large urban area',
  [TILE_TYPES.CASTLE]: 'Fortified structure',
  [TILE_TYPES.EMPIRE]: 'Ultimate achievement - costs nothing!'
};

export const MAX_TILES_PER_TYPE = {
  [TILE_TYPES.EMPTY]: Infinity,
  [TILE_TYPES.WOOD_PRODUCER]: Infinity,
  [TILE_TYPES.STONE_PRODUCER]: Infinity,
  [TILE_TYPES.METAL_PRODUCER]: Infinity,
  [TILE_TYPES.GOLD_PRODUCER]: Infinity,
  [TILE_TYPES.PARK]: Infinity,
  [TILE_TYPES.QUARRY]: Infinity,
  [TILE_TYPES.FOUNDRY]: Infinity,
  [TILE_TYPES.HOUSE]: 50,
  [TILE_TYPES.VILLAGE]: 25,
  [TILE_TYPES.CITY]: 10,
  [TILE_TYPES.CASTLE]: 5,
  [TILE_TYPES.EMPIRE]: 1
};

export const RESOURCE_TYPES = {
  WOOD: 'wood',
  STONE: 'stone',
  METAL: 'metal',
  GOLD: 'gold'
};

export const PRODUCTION_INTERVAL = 1000; // 1 second in milliseconds
export const PRODUCTION_MULTIPLIER = 1; // Resources per tick (was 10x more frequent)