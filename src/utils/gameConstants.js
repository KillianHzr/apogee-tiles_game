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
  // Terrain - Blanc pur
  [TILE_TYPES.EMPTY]: '#FFFFFF',

  // Productions - Couleurs vives et naturelles
  [TILE_TYPES.WOOD_PRODUCER]: '#32CD32',    // Vert lime (bois/nature)
  [TILE_TYPES.STONE_PRODUCER]: '#DEB887',   // Beige burlywood (pierre)
  [TILE_TYPES.METAL_PRODUCER]: '#87CEEB',   // Bleu ciel (métal brillant)
  [TILE_TYPES.GOLD_PRODUCER]: '#FFD700',    // Or jaune

  // Upgrades - Variations plus vives de leurs ressources
  [TILE_TYPES.PARK]: '#228B22',             // Vert forêt (scierie = bois)
  [TILE_TYPES.QUARRY]: '#CD853F',           // Brun peru (carrière = pierre)
  [TILE_TYPES.FOUNDRY]: '#4682B4',          // Bleu acier (forge = métal)

  // Structures - Dégradé rouge (progression civilisationnelle)
  [TILE_TYPES.HOUSE]: '#FF7B7A',            // Rouge corail
  [TILE_TYPES.VILLAGE]: '#FF5858',          // Rouge moyen
  [TILE_TYPES.CITY]: '#FD3F3F',             // Rouge intense
  [TILE_TYPES.CASTLE]: '#F61818',           // Rouge puissant
  [TILE_TYPES.EMPIRE]: '#E6110B'            // Rouge ultime (prestige)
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